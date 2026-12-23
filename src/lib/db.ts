import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"
import { Pool, neonConfig } from "@neondatabase/serverless"

/**
 * Cloudflare Workers 运行时无法加载 Prisma 默认的原生查询引擎（library engine），
 * 也无法直连 Postgres TCP；因此改用 driverAdapters + Neon serverless 驱动。
 *
 * === 本文件经历过三次方案，每次的原因都记在这里，别盲改 ===
 *
 * ① 2026-12-23 上午：`new Pool()` + `new PrismaNeon(pool)`
 *    走 NeonWsQueryable（WebSocket）路径。当时**没有**设
 *    `neonConfig.poolQueryViaFetch`，于是 Pool 用 WebSocket 建长连接；
 *    Workers 的全局 WebSocket 与 Neon 期望的 ws 接口不完全等价，连接建立后
 *    可能永不回包 → Promise 悬挂 → "Worker's code had hung" → 500。
 *    实测 PUT /api/boards/[id] 7 天失败 310 次，失败率约 27%。
 *
 * ② 2026-12-23 下午第一版：改用 `PrismaNeonHTTP` + `neon()`，想彻底避开 WebSocket。
 *    页面和白板列表全部 500：
 *      Invalid `prisma.users.findUnique()` invocation:
 *      Inconsistent column data: Conversion failed:
 *      expected a string in column 'createdAt', found {}
 *    根因：PrismaNeonHTTP 内部调 `client(sql, values, {arrayMode, fullResults})`
 *    **不传 `types`**，neon 用 pg 默认解析器把 timestamp 解析成 JS `Date`；
 *    Prisma 把该列声明为 DateTime，期望 PG 原始文本，拿到 Date 后
 *    在 napi 序列化阶段变成 `{}`，反序列化即报错。
 *
 * ③ 2026-12-23 下午第二版（曾尝试）：包一层 client 给 neon() 传自定义 types。
 *    本地 Node 里跑通，但 Workers 打包产物里 `neon()` 返回的函数**没有 `.query`**
 *    （报 `a10.query is not a function`），该路径在 edge build 下不可用。
 *
 * ④ 当前方案（本文件）：回到 `new Pool()` + `new PrismaNeon(pool)`，
 *    但显式开启 `neonConfig.poolQueryViaFetch = true`。
 *    这一行是关键：它让 Pool 的所有查询直接走 HTTPS fetch，不取连接、
 *    不建 WebSocket，从而同时解决 ① 的挂起和 ② 的类型问题——
 *    因为 `NeonWsQueryable.performIO` 自己会传正确的 `types`（时间/数值
 *    类型原样返回文本），时间列就不会退化成 Date。
 *    本项目全仓无 `$transaction`，fetch 模式无能力缺口。
 *    2026-12-23 16:0x 本地用真实 Prisma Client 端到端验证：
 *    users.findUnique / boards.findMany / 带 relation 查询 / boards.update
 *    全部通过，`created_at` 正确解析为 Date，`is_public` 为 boolean，
 *    `elements` 为 array，`app_state` 为 object。
 *
 * 连接串为 DATABASE_URL。2026-12-23 起该库按站点做了 schema 隔离：
 *   · 本应用的表（boards）在 draw schema
 *   · User/Account/Session/VerificationToken 仍在 public（与主站共享账号）
 * 由连接角色 craftisle_draw 的默认 search_path（draw, public）决定解析顺序。
 */

// 必须在 new Pool() 之前设置：让 Pool 的查询走 HTTPS fetch 而非 WebSocket。
neonConfig.poolQueryViaFetch = true

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    // 构建期 / 未配置数据库时保持原有行为，不提前抛错
    return new PrismaClient({ log: ["error"] })
  }

  // Pool 在 fetch 模式下是无状态的，每个 isolate 复用一个即可。
  const pool = new Pool({ connectionString })
  const adapter = new PrismaNeon(pool)
  return new PrismaClient({ adapter, log: ["error"] })
}

// 每个 isolate 只建一次。原先只在非 production 缓存，导致生产环境每次请求都重建
// client，并发保存时互相争抢，放大了挂起问题。
export const prisma = globalForPrisma.prisma ?? createPrismaClient()
globalForPrisma.prisma = prisma