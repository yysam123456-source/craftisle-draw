import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"

/**
 * Cloudflare Workers 运行时无法加载 Prisma 默认的原生查询引擎（library engine），
 * 也无法直连 Postgres TCP；因此改用 driverAdapters + Neon serverless 驱动。
 *
 * ⚠️ 2026-12-23 修复：之前用 `new Pool()` + `PrismaNeon(pool)`，虽然开了
 * `poolQueryViaFetch`，但 Pool 取连接 / 事务路径仍走 WebSocket。Workers 的全局
 * WebSocket 与 Neon 期望的 ws 接口不完全等价，连接建立后可能永不回包，Promise
 * 悬挂 → runtime 判定 "Worker's code had hung" → 500（白板保存失败率约 27%）。
 *
 * 现改为 **HTTP 模式**：`new PrismaNeon({ connectionString })`，每次查询都是一次
 * HTTPS 请求，不建立 WebSocket 长连接，从根上消除该挂起。本项目无交互式事务
 * （全仓 0 处 $transaction），HTTP 模式完全够用。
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

  const adapter = new PrismaNeon({ connectionString })
  return new PrismaClient({ adapter, log: ["error"] })
}

// 每个 isolate 只建一次。原先只在非 production 缓存，导致生产环境每次请求都重建
// client + 连接池，并发保存时互相争抢，放大了上面的挂起问题。
export const prisma = globalForPrisma.prisma ?? createPrismaClient()
globalForPrisma.prisma = prisma