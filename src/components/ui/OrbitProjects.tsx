import { useEffect, useRef, useState, type PointerEvent } from "react"
import { PROJECTS, type Project } from "@/data/projects"
import { STORIES } from "@/data/stories"
import { base, projectUrl } from "@/pages"
import { Arrow, number, OrbitMark } from "./shared"

const surfaces: Record<Project["preview"], string> = {
  nanomoney: "bands", slang: "stone", promptgen: "storm", verifier: "lattice", dishub: "ice",
}
const total = PROJECTS.length
const stepAngle = 360 / total

function Belt({ front = false }: { front?: boolean }) {
  return <svg viewBox="0 0 600 180" className={"belt " + (front ? "belt-front" : "belt-back")} fill="none">
    <g transform="translate(300 90) scale(1 .246)" stroke="currentColor">
      <circle r="244" strokeWidth="36" strokeOpacity=".16"/>
      <circle r="230" strokeWidth="7" strokeOpacity=".5"/>
      <circle r="250" strokeWidth="16" strokeOpacity=".36"/>
      <circle r="273" strokeWidth="8" strokeOpacity=".21"/>
      {[202,211,220,226,237,240,246,252,258,263,268,279,282,291].map((r,i)=>
        <circle key={r} r={r} strokeWidth={i%3 === 0 ? 2 : 1} strokeOpacity={i%2 ? .85 : .55}/>)}
    </g>
  </svg>
}

function Planet({ project }: { project: Project }) {
  const surface = surfaces[project.preview]
  return <div className="world" data-surface={surface} aria-hidden="true">
    <Belt/>
    <div className="globe">
      <img width="512" height="512" draggable={false} alt="" src={base+"assets/orbit/"+surface+".png"}/>
    </div>
    <Belt front/>
  </div>
}

export function OrbitProjects({ close }: { close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const drag = useRef<{ x: number, y: number } | null>(null)
  const swiped = useRef(false)
  const [turn, setTurn] = useState(0)
  const index = ((turn % total) + total) % total
  const project = PROJECTS[index]
  const step = (by: number) => setTurn(i => i + by)
  function select(i: number) {
    const by = (i - index + total) % total
    step(by > total / 2 ? by - total : by)
  }

  useEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [])

  function begin(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return
    drag.current = { x:e.clientX, y:e.clientY }
    swiped.current = false
    if (!(e.target instanceof Element && e.target.closest("button"))) {
      e.currentTarget.setPointerCapture(e.pointerId)
    }
  }
  function move(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !e.isPrimary) return
    const shift = Math.max(-1, Math.min(1, (e.clientX - drag.current.x) / 160))
    e.currentTarget.style.setProperty("--shift", String(shift))
  }
  function end(e: PointerEvent<HTMLDivElement>) {
    if (!drag.current || !e.isPrimary) return
    e.currentTarget.style.removeProperty("--shift")
    const dx = e.clientX - drag.current.x
    const dy = e.clientY - drag.current.y
    drag.current = null
    if (e.type === "pointerup" && Math.abs(dx) > 34 && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true
      step(dx < 0 ? 1 : -1)
    }
  }

  return <dialog ref={ref} className="orbit-dialog" aria-labelledby="orbit-title"
    onCancel={e => { e.preventDefault(); close() }}
    onKeyDown={e => {
      if (e.altKey || e.metaKey || e.ctrlKey || e.shiftKey) return
      switch(e.key) {
        case "ArrowLeft": step(-1); break
        case "ArrowRight": step(1); break
        case "Home": select(0); break
        case "End": select(total-1); break
        default: return
      }
      e.preventDefault()
    }}>
    <div className="orbit-shell">
      <div className="orbit-top">
        <h2 id="orbit-title"><OrbitMark/> Orbit Karya</h2>
        <button autoFocus type="button" className="orbit-close" aria-label="Tutup Orbit Karya" onClick={close}>
          <span>Tutup</span>
          <svg viewBox="0 0 24 24" height="22" width="22" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M5 5l14 14M5 19 19 5"/>
          </svg>
        </button>
      </div>
      <div className="orbit-stage">
        <div className="system" role="group" aria-label="Pilih nomor proyek, geser atau gunakan tombol panah"
          onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={end}
          onLostPointerCapture={end}>
          <div className="star-chart">
            <div className="orbit-track" aria-hidden="true"><i key={project.id}/></div>
            <Planet project={project} key={project.id}/>
            <div className="satellites">
              {PROJECTS.map((p,i) => {
                const rotation = (i-turn)*stepAngle + 124
                return <div key={p.id} className="spoke" style={{transform: `rotate(${rotation}deg)`}}>
                  <div style={{transform:`rotate(${-rotation}deg)`}}>
                    <button type="button" className="waypoint" aria-pressed={i===index}
                      aria-label={number(i+1) + " " + p.name}
                      onClick={e=>{ if (!swiped.current || !e.detail) select(i) }}>
                      <span>{number(i+1)}</span>
                    </button>
                  </div>
                </div>
              })}
            </div>
          </div>
        </div>
        <div className="orbit-info">
          <div className="orbit-pages" aria-live="polite" aria-atomic="true">
            {PROJECTS.map((p,i)=><div className="orbit-copy" key={p.id} aria-hidden={i!==index}>
              <p className="mono orbit-counter">
                <strong>{number(i+1)}</strong> / {number(total)} <span/>{STORIES[p.preview].type}
              </p>
              <h3 className="display">{p.name}</h3>
              <p className="orbit-caption">{p.tagline}</p>
            </div>)}
          </div>
          <div className="orbit-actions">
            <button className="round previous" type="button" aria-label="Karya sebelumnya" onClick={()=>step(-1)}><Arrow dir="left"/></button>
            <a href={projectUrl(project)} className="action-key action-light">Baca studi kasus <Arrow/></a>
            <button className="round following" type="button" aria-label="Karya berikutnya" onClick={()=>step(1)}><Arrow dir="right"/></button>
          </div>
        </div>
      </div>
      <div className="orbit-list" role="group" aria-label="Indeks proyek">
        {PROJECTS.map((p,i)=><button type="button" key={p.id} aria-pressed={i===index} onClick={()=>select(i)}>
          <span className="mono">{number(i+1)}</span>{p.name}
        </button>)}
      </div>
    </div>
  </dialog>
}
