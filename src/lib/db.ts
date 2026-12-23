import { PrismaClient } from "@prisma/client"
import { PrismaNeonHTTP } from "@prisma/adapter-neon"
import { neon, types as neonTypes } from "@neondatabase/serverless"

/**
 * Cloudflare Workers 运行时无法加载 Prisma 默认的原生查询引擎（library engine），
 * 也无法直连 Postgres TCP；因此改用 driverAdapters + Neon serverless 驱动。
 *
 * ⚠️ 历史：2026-12-23 上午第一版用 `new Pool()` + `new PrismaNeon(pool)`，走
 * NeonWsQueryable（WebSocket）路径。`poolQueryViaFetch` 只让 query 走 HTTPS，
 * 取连接 / 事务仍走 WebSocket；Workers 的全局 WebSocket 与 Neon 期望的 ws
 * 接口不完全等价，连接建立后可能永不回包 → Promise 悬挂 → runtime 判定
 * "Worker's code had hung and would never generate a response" → 500。
 * 实测 PUT /api/boards/[id] 7 天失败 310 次，失败率约 27%。
 * 现改用 `PrismaNeonHTTP` + `neon()`：每次查询都是一次 HTTPS 请求，
 * 完全不建立 WebSocket 长连接，从根上消除该挂起。
 * 本项目全仓无 $transaction（无交互式事务），HTTP 模式无能力缺口。
 *
 * ⚠️ 2026-12-23 下午第二版修复（本文件当前版本）：
 * 第一版直接 `new PrismaNeonHTTP(sql)`，页面和白板列表全部 500：
 *   Invalid `prisma.users.findUnique()` invocation:
 *   Inconsistent column data: Conversion failed:
 *   expected a string in column 'createdAt', found {}
 *
 * 根因：`PrismaNeonHTTP.performIO` 内部调用 `client(sql, values, { arrayMode,
 * fullResults })`，**没有传 `types`**，于是 neon 用 pg 默认解析器把
 * `timestamp` 解析成 JS `Date`。Prisma 引擎把该列声明为 DateTime，期望的是
 * PG 原始文本；拿到 Date 后在 napi 序列化阶段变成 `{}`，反序列化即报上面的错。
 * 对照 `NeonWsQueryable.performIO`：它显式传了 `types.getTypeParser`，对
 * timestamp / timestamptz / date / time / numeric / money 一律原样返回文本
 * （adapter 内部的 customParsers 基本是恒等函数），所以 WebSocket 版本没这个毛病。
 *
 * 修复：包一层 client，只对上述时间/数值类 OID 关闭 pg 默认解析，其余类型
 * （json/jsonb/boolean/int 等）继续走 neon 默认解析，避免破坏别的列。
 *
 * 连接串仍为 DATABASE_URL。2026-12-23 起该库按站点做了 schema 隔离：
 *   · 本应用的表（boards）在 draw schema
 *   · User/Account/Session/VerificationToken 仍在 public（与主站共享账号）
 * 由连接角色 craftisle_draw 的默认 search_path（draw, public）决定解析顺序。
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

/**
 * 这些 OID 需要拿到 PG 原始文本，而不是 pg 解析后的 JS 值。
 * 与 @prisma/adapter-neon 的 NeonWsQueryable 行为保持一致。
 */
const RAW_TEXT_OIDS = new Set<number>([
  1114, // timestamp
  1115, // timestamp[]
  1184, // timestamptz
  1185, // timestamptz[]
  1082, // date
  1182, // date[]
  1083, // time
  1183, // time[]
  1266, // timetz
  1700, // numeric
  1231, // numeric[]
  790, // money
  791, // money[]
])

const identity = (value: string) => value

/** 构造一个保留 PG 原始文本语义的 neon 查询函数，供 PrismaNeonHTTP 使用。 */
function createNeonClient(connectionString: string) {
  // neon() 的返回类型 NeonQueryFunction 未在 d.ts 里暴露 .query，
  // 但运行时带参数查询必须走它（直接函数调用只支持 tagged template）。
  const raw = neon(connectionString) as any

  return (query: string, params: any[], options: any) =>
    raw.query(query, params, {
      ...options,
      types: {
        getTypeParser(oid: number, format?: string) {
          if (format === "text" && RAW_TEXT_OIDS.has(oid)) {
            return identity as any
          }
          return neonTypes.getTypeParser(oid, format as any)
        },
      },
    })
}

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    // 构建期 / 未配置数据库时保持原有行为，不提前抛错
    return new PrismaClient({ log: ["error"] })
  }

  const client = createNeonClient(connectionString)
  const adapter = new PrismaNeonHTTP(client as any)
  return new PrismaClient({ adapter, log: ["error"] })
}

// 每个 isolate 只建一次。原先只在非 production 缓存，导致生产环境每次请求都重建
// client，并发保存时互相争抢，放大了挂起问题。
export const prisma = globalForPrisma.prisma ?? createPrismaClient()
globalForPrisma.prisma = prisma