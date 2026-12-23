import { defineCloudflareConfig } from "@opennextjs/cloudflare";

/**
 * OpenNext（Cloudflare Workers）配置
 *
 * craftisle-draw 所有页面都是动态渲染（layout 标记 force-dynamic，依赖登录态），
 * 没有 ISR / 预渲染缓存需求，因此不需要 R2 / KV 之类的增量缓存组件。
 */
export default defineCloudflareConfig({});