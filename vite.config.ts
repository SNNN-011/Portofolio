import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import { wgslVitePlugin } from "vgpu/client"

export default defineConfig(({ isPreview }) => ({
  appType: isPreview ? "mpa" : "spa",
  // GitHub Pages menyajikan situs di sub-path (/Portofolio/). Nilainya datang
  // dari env supaya build lokal dan deploy ke root domain tetap pakai "/".
  base: process.env.PAGES_BASE || "/",
  // wgslVitePlugin milik vgpu: tiap impor .wgsl jadi ShaderSource ter-resolve
  // (import graph ikut diselesaikan) — bentuk yang memang diminta effect()/draw().
  plugins: [wgslVitePlugin({ minify: false }), react(), tailwindcss(), {
    name: "preview-github-pages",
    // Vite sudah menangani aset dan index.html pada tahap ini.
    configurePreviewServer(server) {
      const dist = join(server.config.root, server.config.build.outDir)
      return () => server.middlewares.use((req, res, next) => {
        if (!req.url || !req.headers.accept?.includes("text/html")) return next()
        const path = new URL(req.url, "http://localhost").pathname
        if (path.endsWith(".html") && existsSync(join(dist, path))) return next()
        if (existsSync(join(dist, path, "index.html"))) {
          req.url = path + "/index.html"
          return next()
        }
        res.writeHead(404, { "Content-Type": "text/html; charset=utf-8" })
        res.end(readFileSync(join(dist, "404.html")))
      })
    },
  }],
  resolve: { alias: { "@": "/src" } },
}))
