// Cloudflare Worker：反代 traesite 设计稿 + 隐藏 .reviewbar
const DESIGN_URL = 'https://37o4jlgohl7cppmghby.traesite.cn'
const HIDE_STYLE = '<style>.reviewbar{display:none!important}.preview{min-height:100vh!important}</style>'

export default {
  async fetch(request, env) {
    const url = new URL(request.url)

    // 1) 设计稿反代（带 CSS 注入）
    if (url.pathname === '/design-proxy') {
      const resp = await fetch(DESIGN_URL, {
        headers: { 'User-Agent': request.headers.get('User-Agent') || '' },
      })
      const html = await resp.text()
      // 在 </head> 前注入隐藏 .reviewbar 的样式
      const patched = html.replace('</head>', HIDE_STYLE + '</head>')
      return new Response(patched, {
        status: 200,
        headers: {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
          'X-Frame-Options': 'ALLOWALL',
        },
      })
    }

    // 2) SPA：所有其他请求先尝试静态 assets，不行就 fallback 到 index.html
    const assetResp = await env.ASSETS.fetch(request).catch(() => null)
    if (assetResp && assetResp.status !== 404) return assetResp

    // SPA fallback（浏览器直接访问 /tools/xxx 这类前端路由时也要返回 index.html）
    const req2 = new Request(`${url.origin}/index.html`, request)
    return env.ASSETS.fetch(req2)
  },
}
