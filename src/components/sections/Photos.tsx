import { useEffect, useRef, useState, type PointerEvent, type WheelEvent, type CSSProperties } from "react"
import { PHOTOS } from "@/data/photos"
import { GRADES } from "@/data/grading"
import { albumUrl } from "@/pages"
import { Arrow, Label, number } from "@/components/ui/shared"

type View = { type: "photo" | "grade", index: number }
const selection = [18, 15, 2, ...PHOTOS.map((_, i)=>i).filter(i=>![18,15,2].includes(i))]

function PhotoButton({ index, eager, open }: { index: number, eager: boolean, open: (view: View) => void }) {
  const photo = PHOTOS[index]
  const button = useRef<HTMLButtonElement>(null)
  const [near, setNear] = useState(eager)
  useEffect(() => {
    if (near || !button.current) return
    if (!("IntersectionObserver" in window)) {
      setNear(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) setNear(true)
    }, { rootMargin: "480px 0px" })
    observer.observe(button.current)
    return () => observer.disconnect()
  }, [near])
  // Batas lazy bawaan browser bisa mencapai beberapa layar di depan.
  const image = <img src={photo.small} alt={photo.alt} loading={eager ? "eager" : "lazy"} decoding="async" />
  return <button ref={button} className="photo" type="button"
    aria-label={`Buka foto ${photo.title}`} onClick={() => open({ type: "photo", index })}>
    <span className="crop">{near ? image : <noscript>{image}</noscript>}<span className="zoom" aria-hidden="true">+</span></span>
    <span className="caption">{photo.title}<span className="mono">N° {number(index+1)}</span></span>
  </button>
}

export function Photos({ album = false }: { album?: boolean }) {
  const [viewer, setViewer] = useState<View | null>(null)
  const [offset, setOffset] = useState(0)
  const [reel, setReel] = useState(false)
  const grid = useRef<HTMLDivElement>(null)
  const startX = useRef<number | null>(null)
  const dragged = useRef(false)
  const step = (delta: number) => setOffset(i=>(i+delta+selection.length)%selection.length)
  function roll(by: number) {
    const strip = grid.current
    if (!strip) return
    const frames = strip.querySelectorAll<HTMLButtonElement>(".photo")
    const gap = frames[1].offsetLeft - frames[0].offsetLeft
    const end = strip.scrollWidth - strip.clientWidth
    const left = strip.scrollLeft
    if (by > 0 && left >= end - 1) strip.scrollTo({ left: 0 })
    else if (by < 0 && left < 1) strip.scrollTo({ left: end })
    else strip.scrollBy({ left: by * gap })
  }
  const indices = album ? PHOTOS.map((_,i)=>i) : [0,1,2].map(i=>selection[(i+offset)%selection.length])
  const compare = () => setViewer({ type: "grade", index: 0 })
  const Heading = album ? "h1" : "h2"
  return <section className={"wrap photos" + (album ? " album" : "")} id="foto" aria-labelledby="photo-heading">
    {!album && <Label>Fotografi</Label>}
    <div className="photo-head">
      <div>
        <Heading id="photo-heading" className="display">{album ? "Fotografi" : "Di luar kode"}</Heading>
        <p>{album ? `${PHOTOS.length} foto pilihan. Diolah dengan Lightroom dan Photoshop.` : "Catatan visual dari jalan, perjalanan, dan cahaya yang saya temui."}</p>
      </div>
      <div className="actions">
        <button className="action-key action-mail" type="button" onClick={compare}>Bandingkan warna</button>
        {!album && <a className="action-key action-light" href={albumUrl}>Lihat {PHOTOS.length} foto</a>}
      </div>
    </div>
    {album && <div className="gallery-options">
      <div className="choices" role="group" aria-label="Tampilan album">
        <button type="button" aria-pressed={!reel} onClick={()=>setReel(false)}>Kisi</button>
        <button type="button" aria-pressed={reel} onClick={()=>setReel(true)}>Pita film</button>
      </div>
      {reel && <div className="roll-nav">
        <button type="button" className="round" aria-label="Geser pita mundur" onClick={()=>roll(-1)}><Arrow dir="left"/></button>
        <button type="button" className="round" aria-label="Geser pita maju" onClick={()=>roll(1)}><Arrow dir="right"/></button>
      </div>}
    </div>}
    <div className={"photo-grid"+(reel?" reel":"")} key={offset} ref={grid}
      onPointerDown={e=>{
        if (album || !e.isPrimary || e.button !== 0) return
        startX.current = e.clientX
        dragged.current = false
      }}
      onPointerCancel={()=>{ startX.current = null }}
      onPointerUp={e=>{
        if (startX.current === null || !e.isPrimary) return
        const distance = e.clientX - startX.current
        startX.current = null
        if (Math.abs(distance) < 42) return
        dragged.current = true
        step(distance < 0 ? 1 : -1)
      }}
      onClickCapture={e=>{ if (dragged.current && e.detail) e.stopPropagation() }}>
      {indices.map(i => <PhotoButton key={i} index={i} eager={album ? i < 4 : offset > 0} open={setViewer} />)}
      {album && <button type="button" className="paper grade-tile" onClick={compare}>
        <Arrow /><span className="display">Bandingkan warna</span>
      </button>}
    </div>
    {!album && <div className="roll-nav">
      <span className="mono" aria-live="polite">{number(offset+1)} / {number(selection.length)}</span>
      <div className="roll-meter" aria-hidden="true"><span style={{width: (offset+1)/selection.length*100+"%"}}/></div>
      <button className="round" type="button" aria-label="Geser koleksi mundur" onClick={()=>step(-1)}><Arrow dir="left"/></button>
      <button className="round" type="button" aria-label="Geser koleksi maju" onClick={()=>step(1)}><Arrow dir="right"/></button>
    </div>}
    {viewer && <Viewer initial={viewer} close={() => setViewer(null)} />}
  </section>
}

export function Album() {
  return <Photos album />
}

function Viewer({ initial, close }: { initial: View, close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const start = useRef<{ x: number, y: number } | null>(null)
  const wheelTime = useRef(0)
  const [index, setIndex] = useState(initial.index)
  const [split, setSplit] = useState(50)
  const [playing, setPlaying] = useState(false)
  const grading = initial.type === "grade"
  const length = grading ? GRADES.length : PHOTOS.length
  const photo = PHOTOS[index]
  const grade = GRADES[index]
  const title = grading ? grade.title : photo.title

  useEffect(() => {
    const dialog = ref.current!
    const previous = document.activeElement
    dialog.showModal()
    return () => {
      dialog.close()
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [])

  useEffect(() => {
    if (!playing) return
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const stop = () => setPlaying(false)
    motion.addEventListener("change", stop)
    document.addEventListener("visibilitychange", stop)
    const id = window.setInterval(() => setIndex(i => (i + 1) % length), 3600)
    return () => {
      window.clearInterval(id)
      document.removeEventListener("visibilitychange", stop)
      motion.removeEventListener("change", stop)
    }
  }, [playing, length])

  function change(step: number) {
    setPlaying(false)
    setIndex(i => (i + step + length) % length)
  }
  function drag(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || e.button !== 0) return
    start.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  function release(e: PointerEvent<HTMLDivElement>) {
    if (!start.current || !e.isPrimary) return
    const dx = e.clientX - start.current.x
    const dy = e.clientY - start.current.y
    if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy)) change(dx < 0 ? 1 : -1)
    start.current = null
  }
  function wheel(e: WheelEvent) {
    const dx = e.shiftKey ? e.deltaY : e.deltaX
    if (e.ctrlKey || Math.abs(dx) < 12 || (!e.shiftKey && Math.abs(dx) < Math.abs(e.deltaY))) return
    if (performance.now() - wheelTime.current < 380) return
    wheelTime.current = performance.now()
    change(dx > 0 ? 1 : -1)
  }
  return <dialog ref={ref} aria-labelledby="viewer-title" className={"viewer" + (grading ? " grading" : "")}
    onCancel={e => { e.preventDefault(); close() }}
    onKeyDown={e => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.target instanceof HTMLInputElement) return
      const delta: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, Home: -index, End: length - 1 - index }
      if (Object.hasOwn(delta, e.key)) { e.preventDefault(); change(delta[e.key]) }
    }} onWheel={wheel}>
    <div className="viewer-inner">
      <div className="viewer-toolbar">
        {playing && <span className="play-progress" aria-hidden="true" key={index}/>}
        <span className="mono">{grading && "Olah warna   /   "}{number(index+1)} &nbsp; / &nbsp; {number(length)}</span>
        {!grading && <button className="text-link autoplay" type="button" onClick={() => setPlaying(!playing)}>
          {playing ? "Jeda" : "Putar otomatis"}
        </button>}
        <button type="button" aria-label="Tutup" className="round" onClick={close} autoFocus>
          <svg width="18" height="18" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M1 1l16 16M1 17 17 1"/></svg>
        </button>
      </div>
      <h2 id="viewer-title" className="display" aria-live={playing ? "off" : "polite"}>{title}</h2>
      <div className="viewer-stage">
        <button type="button" className="round prev" aria-label="Foto sebelumnya" onClick={() => change(-1)}><Arrow dir="left" /></button>
        <div className="viewer-image" onPointerDown={grading ? undefined : drag} onPointerUp={grading ? undefined : release} onPointerCancel={() => { start.current = null }}>
          {grading ? <div className="comparison" key={grade.id}
            style={{"--ratio":grade.ratio, "--split":split+"%"} as CSSProperties}>
              <img src={grade.after} alt={title + ", sesudah"} draggable={false}/>
              <img className="original" src={grade.before} alt={title + ", sebelum"} draggable={false}/>
              {split > 0 && split < 100 && <div className="divider" aria-hidden="true"><span><Arrow dir="left"/><Arrow dir="right"/></span></div>}
              <input type="range" min="0" max="100" value={split} aria-label="Geser batas sebelum dan sesudah"
                aria-valuetext={split+"% sebelum, "+(100-split)+"% sesudah"}
                onChange={e=>setSplit(e.currentTarget.valueAsNumber)}/>
            </div> :
            <picture key={photo.src}>
              <source media="(max-width: 767px)" srcSet={photo.small} />
              <img src={photo.src} alt={photo.alt} draggable={false} />
            </picture>}
        </div>
        <button type="button" className="round next-photo" aria-label="Foto berikutnya" onClick={() => change(1)}><Arrow dir="right" /></button>
      </div>
      {grading && <>
        <div className="grade-notes"><p>{grade.recipe}</p><p className="mono">{grade.tools}</p></div>
        <div className="grade-options" role="group" aria-label="Versi foto">
          <button type="button" aria-pressed={split === 100} onClick={() => setSplit(100)}>Sebelum</button>
          <button type="button" aria-pressed={split > 0 && split < 100} onClick={() => setSplit(50)}>Bagi dua</button>
          <button type="button" aria-pressed={split === 0} onClick={() => setSplit(0)}>Sesudah</button>
        </div>
      </>}
    </div>
  </dialog>
}
