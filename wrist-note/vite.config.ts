import { readFileSync } from 'node:fs'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

const DATA_PATH = new URL('./data/watches.json', import.meta.url)

/** 데이터 실수를 배포 전에 잡고, siteUrl 이 있으면 OG 주소를 절대 경로로 채운다 */
function watchData(): Plugin {
  const load = () => JSON.parse(readFileSync(DATA_PATH, 'utf8'))
  return {
    name: 'watch-data',
    buildStart() {
      const text = readFileSync(DATA_PATH, 'utf8')
      const data = load()
      const errors: string[] = []
      // 단정 표현과 품번 노출 차단 (링크 문자열은 제외)
      const banned = text.replace(/"url":.*/g, '').match(/정품\s*(보장|좌표)|SNKL?\w*\d+|SNKL|F-?91W|MDV-?\d+|2784/i)
      if (banned) errors.push(`금지 표현 "${banned[0]}" 이 들어 있음`)
      const ranges = data.priceRanges.map((r: { label: string }) => r.label)
      const seen = new Set<number>()
      for (const e of data.episodes) {
        const at = `EP ${e.ep}`
        if (!Number.isInteger(e.ep)) errors.push(`${at}: ep 는 숫자여야 함`)
        if (seen.has(e.ep)) errors.push(`${at}: 번호가 중복됨`)
        seen.add(e.ep)
        if (!ranges.includes(e.priceRange)) errors.push(`${at}: priceRange "${e.priceRange}" 가 priceRanges 에 없음`)
        if (e.url && !/^https:\/\//.test(e.url)) errors.push(`${at}: url 은 https:// 로 시작해야 함`)
        if (!['published', 'draft'].includes(e.status)) errors.push(`${at}: status 는 published 또는 draft 만 가능`)
        if (e.status === 'published' && !e.url) errors.push(`${at}: published 인데 url 이 비어 있음`)
      }
      if (errors.length) this.error(`data/watches.json 확인 필요\n- ${errors.join('\n- ')}`)
    },
    transformIndexHtml(html) {
      const base = String(load().siteUrl ?? '').replace(/\/+$/, '')
      if (!base) return html
      return html
        .replace('content="./og.png"', `content="${base}/og.png"`)
        .replace('</title>', `</title>\n    <meta property="og:url" content="${base}/" />\n    <link rel="canonical" href="${base}/" />`)
    },
  }
}

export default defineConfig({
  // 상대 경로라 Cloudflare Pages(루트)와 GitHub Pages(하위 경로) 모두 그대로 동작
  base: './',
  plugins: [watchData(), react(), tailwindcss()],
  // 3D 모형(three)은 필요할 때만 따로 내려받는 조각이라 500kB 를 조금 넘음
  build: { assetsInlineLimit: 0, chunkSizeWarningLimit: 700 },
})
