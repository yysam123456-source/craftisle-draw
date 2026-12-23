import { PrismaClient } from "@prisma/client"
import { PrismaNeon } from "@prisma/adapter-neon"
import { Pool, neonConfig } from "@neondatabase/serverless"

/**
 * Cloudflare Workers 运行时无法加载 Prisma 默认的原生查询引擎（library engine），
 * 也无法直连 Postgres TCP；因此改用 driverAdapters + Neon serverless 驱动：
 *   - 普通查询走 HTTPS（poolQueryViaFetch）
 *   - 事务 / 连接场景走 WebSocket（Workers 与 Node 18+ 都提供全局 WebSocket）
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

  if (typeof WebSocket !== "undefined") {
    neonConfig.webSocketConstructor = WebSocket as unknown as typeof neonConfig.webSocketConstructor
  }
  neonConfig.poolQueryViaFetch = true

  const pool = new Pool({ connectionString })
  const adapter = new PrismaNeon(pool)
  return new PrismaClient({ adapter, log: ["error"] })
}

export const prisma = globalForPrisma.prisma ?? createPrismaClient()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma