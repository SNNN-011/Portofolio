import { useEffect, useState } from "react"
import { OrbitProjects } from "@/components/ui/OrbitProjects"
import { Home } from "@/components/sections/Home"
import { ProjectDetail } from "@/components/sections/Projects"
import { Album } from "@/components/sections/Photos"
import { Arrow, Header } from "@/components/ui/shared"
import { PROJECTS } from "@/data/projects"
import { base, projectPath } from "./pages"
import { useMotion } from "./motion"

export default function App({ path }: { path: string }) {
  useMotion()
  const [orbit, setOrbit] = useState(false)
  const project = PROJECTS.find(p => projectPath(p) === path)
  const missing = path === "404.html"
  useEffect(() => {
    // Anchor yang dibuka langsung pada server dev dirender setelah HTML pertama.
    if (location.hash && window.scrollY === 0) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: "instant" })
    }
  }, [])

  return <>
    <a className="skip" href="#utama">Lewati ke konten</a>
    {!missing && <Header variant={project ? "case" : path ? "album" : "home"} explore={() => setOrbit(true)} />}
    <main tabIndex={-1} id="utama">
      {!path ? <Home orbit={orbit} /> : project ? <ProjectDetail project={project} /> : path === "foto/" ? <Album /> :
        <section className="missing">
          <div className="wrap">
            <img src={base + "icon-180.png"} alt="Yasin Anr" width="52" height="52"/>
            <p className="mono">Kesalahan &nbsp; / &nbsp; 404</p>
            <h1>Halaman tidak<br/>ditemukan.</h1>
            <p>Periksa kembali alamat yang kamu buka.</p>
            <a className="pill primary" href={base}>Kembali ke beranda <Arrow dir="right"/></a>
          </div>
        </section>}
    </main>
    {orbit && <OrbitProjects close={() => setOrbit(false)}/>}
  </>
}
