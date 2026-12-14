import { mkdir, readFile, writeFile } from "node:fs/promises"
import { dirname, join } from "node:path"
import { createServer } from "vite"
import { createElement } from "react"
import { renderToString } from "react-dom/server"

// Ganti isi shell hasil Vite setelah nama aset dan base produksi sudah final.
const dist = "dist"
const template = await readFile(join(dist, "index.html"), "utf8")
const server = await createServer({
  mode: "production",
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
})
const escape = str => str.replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;")
try {
  const { default: App } = await server.ssrLoadModule("/src/App.tsx")
  const { pages } = await server.ssrLoadModule("/src/pages.ts")
  for (const page of pages) {
    const body = renderToString(createElement(App, { path: page.path }))
    const file = join(dist, page.path === "404.html" ? page.path : page.path + "index.html")
    const extra = page.path === "404.html"
      ? '<meta name="robots" content="noindex" />'
      : `<link rel="canonical" href="https://snnn-011.github.io/Portofolio/${page.path}" />`
    const html = template
      .replace(/<title>.*?<\/title>/, `<title>${escape(page.title)}</title>`)
      .replace(/<meta name="description" [^>]*>/, `<meta name="description" content="${escape(page.description)}" />\n    ${extra}`)
      .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
    await mkdir(dirname(file), { recursive: true })
    await writeFile(file, html)
  }
  console.log(`Prerendered ${pages.length} pages`)
} finally {
  await server.close()
}
