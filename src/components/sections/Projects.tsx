import { useEffect, useRef, useState, type CSSProperties } from "react"
import { PROJECTS, type Project } from "@/data/projects"
import { STORIES } from "@/data/stories"
import { Arrow, email, External, Label, number } from "@/components/ui/shared"
import { NanoDemo, ProjectVisual, Thumbnail } from "@/components/ui/ProjectVisual"
import { projectUrl } from "@/pages"

function ProjectLink({ project, detail = false }: { project: Project, detail?: boolean }) {
  const className = detail ? "pill" : "text-link"
  if (project.repo) return <External href={project.repo} className={className} label={"Lihat GitHub " + project.name}>
    {detail ? "Lihat GitHub" : "GitHub"}
  </External>
  return <a className={className} href={email.href + "?subject=" + encodeURIComponent("Tentang " + project.name)}
    aria-label={"Tanya Yasin tentang " + project.name + " lewat email"}>{detail ? "Tanya Yasin" : "Tanya"} <Arrow /></a>
}

function ProjectName({ project }: { project: Project }) {
  return <span className="project-name" style={{ "--name": "title-" + project.id } as CSSProperties}>
    {project.name}
  </span>
}

function WorkEntry({ project, index }: { project: Project, index: number }) {
  const [open, setOpen] = useState(false)
  const row = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const id = "demo-" + project.id
  useEffect(() => {
    if (!open || !row.current || !panel.current) return
    // Keep the project title and toggle together below the sticky header.
    const header = document.querySelector(".site-header")?.clientHeight ?? 0
    const limit = row.current.getBoundingClientRect().top - header
    const overflow = panel.current.getBoundingClientRect().bottom - window.innerHeight
    if (limit < 0 || overflow > 0) window.scrollBy({ top: Math.min(limit, Math.max(0, overflow)) })
  }, [open])
  return <article className="project-entry">
    <div className="project-row" ref={row}>
      <span className="mono">{number(index)}</span>
      <Thumbnail project={project}/>
      <div className="row-text">
        <h3 className="display"><a href={projectUrl(project)}>
          <ProjectName project={project}/><Arrow/>
        </a></h3>
        <p>{STORIES[project.preview].summary}</p>
      </div>
      <button type="button" className="demo-toggle" aria-expanded={open}
        aria-controls={id} aria-label={(open ? "Tutup demo " : "Coba demo ") + project.name}
        onClick={() => setOpen(!open)}>
        {open ? "Tutup demo" : "Coba demo"} <span aria-hidden="true"/>
      </button>
    </div>
    <div id={id} ref={panel} className="demo-panel" hidden={!open}>
      {open && <>
        <ProjectVisual project={project}/>
        <a className="text-link" href={projectUrl(project)}>Baca studi kasus <Arrow/></a>
      </>}
    </div>
  </article>
}

export function Projects() {
  const [main, ...rest] = PROJECTS
  return <section className="wrap work" id="karya" aria-labelledby="work-title">
    <div className="section-bar">
      <h2 id="work-title"><Label>Karya pilihan</Label></h2>
      <span className="mono work-count">{number(PROJECTS.length)} proyek</span>
    </div>
    <article className="featured" id="nano-money-card">
      <h3 className="display"><a href={projectUrl(main)}><ProjectName project={main}/></a></h3>
      <span className="mono">Android &nbsp; / &nbsp; AI di perangkat</span>
      <p>Catat pengeluaran cukup dengan mengirim pesan. Nano-Money mengenali nominal dan kategori, bahkan saat ponselmu sedang offline.</p>
      <NanoDemo />
      <div className="actions">
        <a className="pill" href={projectUrl(main)}>Baca studi kasus <Arrow /></a>
        <ProjectLink project={main} />
      </div>
    </article>
    {rest.map((p,i) => <WorkEntry project={p} key={p.id} index={i+2}/>)}
  </section>
}

export function ProjectDetail({ project }: { project: Project }) {
  const i = PROJECTS.indexOf(project)
  const next = PROJECTS[(i + 1) % PROJECTS.length]
  const story = STORIES[project.preview]
  return <article className="case">
    <div className="wrap">
      <div className="case-heading">
        <p className="mono">{number(i+1)} &nbsp; / &nbsp; {number(PROJECTS.length)} &nbsp;&nbsp; {story.type}</p>
        <h1 className="display"><ProjectName project={project}/></h1>
        <p className="case-sub">{story.title}</p>
        <ProjectLink project={project} detail />
      </div>
      <figure>
        <ProjectVisual project={project} />
        <figcaption className="mono">Demo interaktif &nbsp; / &nbsp; {project.name}</figcaption>
      </figure>
      <section><h2>Konteks</h2><p>{story.overview}</p></section>
      <section><h2>Cara kerja</h2><p>{story.tech}</p></section>
      <section><h2>Teknologi</h2><p>{project.stack.join("  ·  ")}</p></section>
    </div>
    <a href={projectUrl(next)} className="next paper"><div className="wrap">
      <div className="next-label"><span className="mono">Karya selanjutnya</span>
        <span className="mono">{number(PROJECTS.indexOf(next)+1)} / {number(PROJECTS.length)}</span>
      </div>
      <div className="display"><Thumbnail project={next}/><ProjectName project={next}/><Arrow dir="right" /></div>
    </div></a>
  </article>
}
