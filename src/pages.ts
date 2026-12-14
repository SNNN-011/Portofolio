import { PROJECTS, type Project } from "./data/projects"

export const base = import.meta.env.BASE_URL
export const projectPath = (project: Project) => `karya/${project.id}/`
export const projectUrl = (project: Project) => base + projectPath(project)
export const albumUrl = base + "foto/"

export const pages = [
  { path: "", title: "Yasin Anr — Software Engineer & AI Developer", description: "Yasin Anr — software engineer dan AI developer asal Bogor. Membangun aplikasi web dan mobile, mengolah warna di waktu luang." },
  ...PROJECTS.map(project => ({
    path: projectPath(project),
    title: `${project.name} — Yasin Anr`,
    description: project.tagline,
  })),
  { path: "foto/", title: "Fotografi dan olah warna — Yasin Anr", description: "Koleksi fotografi Yasin Anr dan empat perbandingan olah warna di Lightroom dan Photoshop." },
  { path: "404.html", title: "Halaman tidak ditemukan — Yasin Anr", description: "Kembali ke portofolio Yasin Anr." },
]

export function resolvePage(pathname: string) {
  const local = pathname.startsWith(base) ? pathname.slice(base.length) : pathname
  const path = local.replace(/index\.html$/, "").replace(/\/$/, "")
  return pages.find(p => p.path.replace(/\/$/, "") === path) ?? pages[pages.length - 1]
}
