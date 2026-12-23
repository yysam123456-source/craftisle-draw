import { PrismaClient } from "@prisma/client"
import { PrismaNeonHTTP } from "@prisma/adapter-neon"
import { neon } from "@neondatabase/serverless"

/**
 * Cloudflare Workers 运行时无法加载 Prisma 默认的原生查询引擎（library engine），
 * 也无法直连 Postgres TCP；因此改用 driverAdapters + Neon serverless 驱动。
 *
 * ⚠️ 2026-12-23 修复：之前用 `new Pool()` + `new PrismaNeon(pool)`，走的是
 * NeonWsQueryable（WebSocket）路径。`poolQueryViaFetch` 只让 query 走 HTTPS，
 * 取连接 / 事务仍走 WebSocket；Workers 的全局 WebSocket 与 Neon 期望的 ws
 * 接口不完全等价，连接建立后可能永不回包 → Promise 悬挂 → runtime 判定
 * "Worker's code had hung and would never generate a response" → 500。
 * 实测 PUT /api/boards/[id] 7 天失败 310 次，失败率约 27%，失败请求
 * wallTime 仅 6–22ms 就被取消。
 *
 * 现改用 `PrismaNeonHTTP` + `neon()`：每次查询都是一次 HTTPS 请求（fetch），
 * 完全不建立 WebSocket 长连接，从根上消除该挂起。
 * 本项目全仓无 $transaction（无交互式事务），HTTP 模式无能力缺口。
 *
 * 连接串仍为 DATABASE_URL（Neon neondb，与主站共享库）。
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    // 构建期 / 未配置数据库时保持原有行为，不提前抛错
    return new PrismaClient({ log: ["error"] })
  }

  const sql = neon(connectionString)
  const adapter = new PrismaNeonHTTP(sql)
  return new PrismaClient({ adapter, log: ["error"] })
}

// 每个 isolate 只建一次。原先只在非 production 缓存，导致生产环境每次请求都重建
// client，并发保存时互相争抢，放大了挂起问题。
export const prisma = globalForPrisma.prisma ?? createPrismaClient()
globalForPrisma.prisma = prisma