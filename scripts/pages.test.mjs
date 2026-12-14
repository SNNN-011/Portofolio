import assert from "node:assert/strict"
import { existsSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"
import test from "node:test"

const production = "https://snnn-011.github.io/Portofolio/"
const repos = ["Nano-Money", "slang-ledger", "promptGenWeb", "model-authenticity-verifier", "sistem-cuti-dishub"]
const cases = repos.map(repo => "karya/" + repo.toLowerCase() + "/")
const read = file => readFileSync(join("dist", file), "utf8")
const site = new Map(["", ...cases, "foto/", "404.html"].map(path =>
  [path, read(path.endsWith("/") || !path ? path + "index.html" : path)]))
const home = site.get("")
const base = home.match(/href="([^"]*\/)icon-32.png"/)?.[1]
const values = (html, regex) => Array.from(html.matchAll(regex), match => match[1])

test("HTML, judul, deskripsi, canonical dan sitemap", () => {
  const map = values(read("sitemap.xml"), /<loc>([^<]+)<\/loc>/g)
  const titles = new Set()
  for (const [path, html] of site) {
    assert.equal(values(html, /<h1\b/g).length, 1, path)
    assert.match(html, /<html lang="id">/)
    assert.match(html, /<meta name="description" content="[^"]+"/)
    const title = html.match(/<title>([^<]+)<\/title>/)?.[1]
    assert.ok(title?.includes("Yasin Anr"), path)
    titles.add(title)
    if (path === "404.html") {
      assert.match(html, /name="robots" content="noindex"/)
      assert.ok(!map.includes(production + path))
    } else {
      assert.ok(html.includes('rel="canonical" href="' + production + path + '"'), path)
      assert.ok(map.includes(production + path), path)
    }
  }
  assert.equal(titles.size, site.size)
  assert.equal(map.length, site.size - 1)
})

test("URL lokal, semua anchor lama, ikon, font dan aset", () => {
  assert.ok(base?.startsWith("/"))
  for (const id of ["atas", "karya", "nano-money-card", "profil", "foto", "kontak"]) {
    assert.ok(home.includes('id="' + id + '"'), id)
  }
  for (const [path, html] of site) {
    const ids = values(html, /\bid="([^"]+)"/g)
    assert.equal(new Set(ids).size, ids.length, path)
    for (const ref of values(html, /\b(?:href|src)="([^"]+)"/g)) {
      if (/^(https:|mailto:)/.test(ref)) continue
      assert.ok(ref.startsWith(base) || ref.startsWith("#"), path + " -> " + ref)
      const [url, hash] = ref.split("#")
      const target = url ? url.slice(base.length) : path
      if (hash) assert.ok(site.get(target)?.includes('id="' + hash + '"'), path + " -> " + ref)
      else assert.ok(site.has(target) || (target && !target.endsWith("/") && existsSync(join("dist", target))), ref)
    }
    for (const tag of values(html, /(<img [^>]*>)/g)) assert.match(tag, / alt="/)
    for (const tag of values(html, /(<a [^>]*target="_blank"[^>]*>)/g)) assert.match(tag, /rel="[^"]*noopener/)
  }
})

test("Urutan lima studi kasus, repo, kontak dan album", () => {
  cases.forEach((path, i) => {
    assert.ok(home.includes('href="' + base + path + '"'), path)
    const html = site.get(path)
    if (i === 0) {
      for (const page of [home, html]) {
        assert.ok(page.includes('href="mailto:myasinaldinar@gmail.com?subject=Tentang%20Nano-Money"'))
        assert.ok(!page.includes("github.com/SNNN-011/Nano-Money"))
      }
    } else assert.ok(html.includes('href="https://github.com/SNNN-011/' + repos[i] + '"'))
    assert.ok(html.includes('href="' + base + cases[(i + 1) % cases.length] + '"'))
    assert.ok(html.includes('href="' + base + '#karya"'))
  })
  for (const href of ["https://github.com/SNNN-011", "https://instagram.com/yasin.anr", "https://x.com/SNNN_011", base + "foto/"]) {
    assert.ok(home.includes('href="' + href + '"'), href)
  }
  for (const [path, html] of site) {
    if (path !== "404.html") assert.ok(html.includes('href="mailto:myasinaldinar@gmail.com"'), path)
  }
})

test("Satu akses Orbit Karya di navbar, navigasi seluler, dan dua aksi utama", () => {
  const nav = home.match(/<nav\b.*?<\/nav>/s)?.[0] ?? ""
  const hero = home.match(/<section class="hero".*?<\/section>/s)?.[0] ?? ""
  assert.match(nav, /aria-haspopup="dialog"[^>]*>.*?Orbit Karya<\/button>/s)
  assert.equal(values(home, /aria-haspopup="dialog"/g).length, 1)
  assert.match(nav, /aria-expanded="false" aria-controls="bagian"/)
  assert.match(nav, /id="bagian"/)
  for (const id of ["karya", "profil", "foto", "kontak"]) assert.ok(nav.includes('href="#' + id + '"'))
  assert.match(hero, /href="#karya">Lihat karya/)
  assert.match(hero, /href="mailto:myasinaldinar@gmail.com">.*?Kirim email/s)
  assert.doesNotMatch(hero, /<button|Pacu orbit|Jeda gerakan|Orbit Karya/i)
  assert.doesNotMatch(home, /<img [^>]*assets\/orbit\//)
  for (const name of ["bands", "stone", "storm", "lattice", "ice", "stars"]) {
    const bytes = statSync("dist/assets/orbit/" + name + ".png").size
    assert.ok(bytes > 0 && bytes < 128 * 1024, name)
  }
})

test("Kontrol demo, studi kasus, profil dan mode album tersedia sejak render awal", () => {
  const controls = values(home, /aria-controls="(demo-[^"]+)"/g)
  assert.deepEqual(controls, repos.slice(1).map(repo => "demo-" + repo.toLowerCase()))
  for (const id of controls) {
    assert.match(home, new RegExp('<div id="' + id + '"[^>]*hidden'))
  }
  assert.equal(values(home, /<button [^>]*aria-expanded="false"[^>]*aria-controls="demo-[^"]+"/g).length, controls.length)
  assert.match(home, /aria-label="Sisi lain Yasin"/)
  const actions = ["Ganti pesan, contoh transaksi berikutnya", "Ketik pesan transaksi", "Pilih foto", "Jalankan simulasi", "Ikuti alur pengajuan"]
  for (const [i, path] of cases.entries()) {
    const html = site.get(path)
    assert.ok(html.includes(actions[i]), path)
    assert.match(html, /<figcaption[^>]*>Demo interaktif/)
  }
  const album = site.get("foto/")
  assert.match(album, /aria-pressed="true">Kisi/)
  assert.match(album, /aria-pressed="false">Pita film/)
  for (const page of [home, album]) assert.match(page, /Bandingkan warna/)
})

test("Poster prioritas tinggi, foto lazy, 23 foto dan empat perbandingan", () => {
  assert.match(home, /<img [^>]*poster-desktop\.webp[^>]*fetchPriority="high"/i)
  const photos = html => values(html, /(<img [^>]*\/forweb\/small\/[^>]*>)/g)
  assert.equal(photos(home).length, 3)
  assert.equal(photos(site.get("foto/")).length, 23)
  for (const tag of [...photos(home), ...photos(site.get("foto/")).slice(4)]) assert.match(tag, /loading="lazy"/)
  assert.equal(photos(home.replaceAll(/<noscript>.*?<\/noscript>/g, "")).length, 0)
  assert.equal(photos(site.get("foto/")).filter(tag => tag.includes('loading="eager"')).length, 4)
  for (let i = 1; i <= 23; i++) {
    const id = String(i).padStart(2, "0")
    for (const prefix of ["", "small/"]) assert.ok(existsSync("dist/assets/photos/forweb/" + prefix + id + ".webp"))
    if (i <= 4) for (const phase of ["before", "after"]) assert.ok(existsSync("dist/assets/grading/" + id + "-" + phase + ".webp"))
  }
})
