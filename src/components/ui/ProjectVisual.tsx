import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from "react"
import type { Project } from "@/data/projects"
import { PHOTOS } from "@/data/photos"
import { base } from "@/pages"
import { Arrow, number } from "./shared"

const examples = [
  { message: "kopi 25rb kemarin", amount: -25000, category: "Makan & Minum", date: "Kemarin" },
  { message: "beli kuota 100k", amount: -100000, category: "Pulsa & Internet" },
  { message: "gajian bulanan 5jt", amount: 5000000, category: "Pemasukan" },
]
const rupiah = (n: number) => "Rp" + Math.round(Math.abs(n)).toLocaleString("id-ID")

function Balance({ value }: {value:number}) {
  const label = useRef<HTMLSpanElement>(null)
  const previous = useRef(value)
  useEffect(() => {
    const node = label.current
    const from = previous.current
    previous.current = value
    if (!node || value === from || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    let frame = 0
    const start = performance.now()
    const tick = (now:number) => {
      const progress = Math.min(1, (now - start) / 580)
      node.textContent = rupiah(from + (value - from) * (1 - (1-progress) ** 3))
      if (progress < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [value])
  return <strong><span className="sr-only">{rupiah(value)}</span><span aria-hidden="true" ref={label}>{rupiah(value)}</span></strong>
}

function tilt(e: PointerEvent<HTMLElement>) {
  if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return
  const card = e.currentTarget
  const rect = card.getBoundingClientRect()
  const x = (e.clientX - rect.left) / rect.width
  const y = (e.clientY - rect.top) / rect.height
  card.style.setProperty("--x", x.toFixed(3))
  card.style.setProperty("--y", y.toFixed(3))
}
function untilt(e: PointerEvent<HTMLElement>) {
  e.currentTarget.style.removeProperty("--x")
  e.currentTarget.style.removeProperty("--y")
}

export function NanoDemo({ full = false }: { full?: boolean }) {
  const [selected, choose] = useState(0)
  const item = examples[selected]
  const next = () => choose(i => (i + 1) % examples.length)
  return <div className={full ? "visual nano" : "nano"}>
    {full && <div className="sample-choice">
      <p className="mono">Coba contoh pesan</p>
      <p className="display">Apa yang kamu catat hari ini?</p>
      <div role="group" aria-label="Contoh pesan transaksi">
        {examples.map(({ message }, i) => <button key={message} type="button"
          aria-pressed={selected === i} onClick={() => choose(i)}>{message}</button>)}
      </div>
    </div>}
    <div className="demo-art" onPointerMove={tilt} onPointerLeave={untilt}>
      <div className="rings" aria-hidden="true">{Array.from({length:13}, (_,i)=><span key={i} style={{"--i":i} as CSSProperties}/>)}</div>
      <div className="device">
        <div className="device-title">Nano-Money <span aria-hidden="true">•••</span></div>
        <div aria-live="polite" aria-atomic="true">
          <div className="mono">Saldo</div>
          <Balance value={1250000 + item.amount}/>
          <div className="transaction" key={item.message}>
            <div className="bubble">{item.message}</div>
            <div className="receipt">
              <div className="mono">{item.amount > 0 ? "Pemasukan" : "Pengeluaran"} <span aria-hidden="true">✓</span></div>
              <strong>{rupiah(item.amount)}</strong>
              <div>{item.category} <span className="mono">{item.date}</span></div>
            </div>
          </div>
        </div>
      </div>
      <span className="mono sample-index">{number(selected + 1)} / 03</span>
      <button className="try-nano" type="button" aria-label="Ganti pesan, contoh transaksi berikutnya" onClick={next}>
        <span>Ganti pesan</span>
      </button>
    </div>
  </div>
}

function Wave({ message = "" }: { message?: string }) {
  const phase = message.length * .1
  return <svg viewBox="0 0 320 108" aria-hidden="true" fill="none" className="wave" stroke="currentColor" strokeWidth="1.65">
    {Array.from({ length: 61 }, (_, i) => {
      const key = message ? message.charCodeAt(i % message.length) / 35 : 0
      const amplitude = 2 + 49 * Math.abs(Math.sin(i * .151 + phase) * Math.cos(i * 1.76 + key)) * Math.sin((i + 9) / 79 * Math.PI)
      return <path key={i} style={{animationDelay: -i*.045+"s"}} d={`M${i*5.25+2} ${(54-amplitude).toFixed(2)}v${(amplitude*2).toFixed(2)}`}/>
    })}
  </svg>
}

function Layers() {
  return <svg viewBox="0 0 320 260" className="layers" aria-hidden="true" fill="#141416aa" stroke="currentColor">
    {[0,1,2,3,4].map(i => <path key={i} style={{animationDelay:i*.12+"s"}} transform={`translate(0 ${i*28})`} d="M10 74 160 8 310 74 160 140Z"/>)}
    <path d="m145 181 11 12 22-22" fill="none" strokeWidth="2"/>
  </svg>
}

const images = [
  {src:base+"assets/photos/promptgen-preview.webp",alt:"Pengendara berhelm putih dengan latar pepohonan hijau", label:"Potret",
    caption:"Pengendara berhelm putih di bawah pepohonan hijau pada siang hari.",
    prompt:"Potret dekat pengendara, helm putih mengilap, latar dedaunan hijau, cahaya siang yang lembut, fokus pada visor."},
  {src:PHOTOS[18].small, alt:PHOTOS[18].alt, label:"Kabut",
    caption:"Sepeda motor di tepi sawah berselimut kabut pagi.",
    prompt:"Sepeda motor hitam di jalan sempit di antara sawah, lapisan kabut tipis, cahaya pagi dari belakang, komposisi vertikal."},
  {src:PHOTOS[2].small, alt:PHOTOS[2].alt, label:"Senja",
    caption:"Garis pepohonan membingkai langit jingga di atas ladang.",
    prompt:"Lanskap senja dengan awan jingga berlapis, siluet ladang dan pepohonan, cakrawala rendah, langit memenuhi bingkai."},
]
function VisionPhoto({index=0}:{index?:number}) {
  const item = images[index]
  return <div className="scan" key={item.src}>
    <img src={item.src} loading="lazy" draggable={false} alt={item.alt} width="384" height="513"/>
    <i aria-hidden="true"/>
  </div>
}

export function Thumbnail({ project }: { project: Project }) {
  return <div className={"thumb " + project.preview} aria-hidden="true">
    {project.preview === "slang" ? <Wave/> : project.preview === "promptgen" ? <VisionPhoto/> :
      project.preview === "verifier" ? <Layers/> : project.preview === "nanomoney" ? "Rp" : <span className="document"/>}
  </div>
}

// Local, deterministic examples. No portfolio visitor's text leaves the page.
function SlangDemo() {
  const [text, setText] = useState(examples[0].message)
  const match = text.toLowerCase().match(/(\d+(?:\.\d{3})*)(?:,(\d{1,2}))?\s*(ribu|rb|k|juta|jt)?\b/)
  const unit = match?.[3] ?? ""
  const amount = match ? Number(match[1].replaceAll(".", "")+"."+(match[2]??"0")) *
    (/^j/.test(unit) ? 1e6 : unit ? 1e3 : 1) : 0
  const valid = amount > 0 && amount < 1e12
  const category = /gaji|bonus|masuk/i.test(text) ? "Pemasukan" :
    /kuota|pulsa|internet/i.test(text) ? "Pulsa & Internet" :
    /kopi|makan|roti|nasi|minum|teh|bakso/i.test(text) ? "Makan & Minum" : "Lainnya"
  return <div className="visual slang">
    <div>
      <div className="signal"><Wave message={text}/></div>
      <label className="message-editor" htmlFor="message-slang">
        <span>Ketik pesan transaksi</span>
        <span className="message-field">
          <svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.7"
            strokeLinejoin="round" fill="none" aria-hidden="true">
            <path d="M4 16 17 3a2 2 0 0 1 3 3L7 19l-4 1zM14 6l4 4M12 21h9"/>
          </svg>
          <input id="message-slang" type="text" autoComplete="off" maxLength={52}
            placeholder="Contoh, kopi 25rb" value={text} onChange={e=>setText(e.target.value)}/>
        </span>
      </label>
      <div className="choices" role="group" aria-label="Isi contoh pesan">
        {examples.map((v,i)=><button type="button" key={v.message} aria-pressed={text===v.message}
          onClick={()=>setText(v.message)}>{["Kopi","Kuota","Gaji"][i]}</button>)}
      </div>
    </div>
    <div className="paper"><p className="mono">Hasil ekstraksi</p>
      <dl aria-live="polite" aria-atomic="true">
        <div><dt>Nominal</dt><dd key={amount}>{valid?rupiah(amount):"—"}</dd></div>
        <div><dt>Kategori</dt><dd>{valid?category:"—"}</dd></div>
      </dl>
      <p className="fine">{valid?"Simulasi dengan aturan sederhana. Pesan tetap di browser.":"Masukkan nominal seperti 25rb, 100k, atau 5jt."}</p>
    </div>
  </div>
}

function PromptDemo() {
  const [selected, setPhoto] = useState(0)
  const [prompt, setPrompt] = useState(false)
  const item = images[selected]
  return <div className="visual promptgen">
    <div className="vision">
      <VisionPhoto index={selected}/>
      <div className="choices" role="group" aria-label="Pilih foto">
        {images.map((photo,i)=><button type="button" key={photo.label} aria-pressed={selected===i}
          onClick={()=>setPhoto(i)}>{photo.label}</button>)}
      </div>
    </div>
    <div className="prompt-copy">
      <div className="choices" role="group" aria-label="Format hasil">
        <button type="button" aria-pressed={!prompt} onClick={()=>setPrompt(false)}>Deskripsi</button>
        <button type="button" aria-pressed={prompt} onClick={()=>setPrompt(true)}>Prompt</button>
      </div>
      <div aria-live="polite"><p className="display" key={selected+String(prompt)}>“{prompt?item.prompt:item.caption}”</p></div>
      <span className="fine">Contoh lokal dari tiga foto pilihan.</span>
    </div>
  </div>
}

function VerifierDemo() {
  const [stage, setStage] = useState(0)
  const busy = stage > 0 && stage < 3
  useEffect(() => {
    if (!busy) return
    const timer = window.setTimeout(()=>setStage(stage+1), 830)
    return ()=>clearTimeout(timer)
  },[stage,busy])
  return <div className="visual verifier" data-busy={busy}>
    <div className="probe"><Layers/><span aria-hidden="true"/></div>
    <div className="report">
      <p className="mono">Simulasi laporan</p>
      {["Infrastruktur","Kemampuan model"].map((name,i)=>
        <div key={name} className="check-line"><span>{number(i+1)} · {name}</span>
          <span>{stage>i+1?"✓":stage===i+1?"•••":"—"}</span></div>)}
      <div className="audit-output" role="status">{["Siap untuk simulasi","Meninjau infrastruktur…","Membandingkan respons…","Contoh hasil · Konsisten"][stage]}</div>
      <button type="button" aria-disabled={busy} onClick={()=>{ if (!busy) setStage(matchMedia("(prefers-reduced-motion: reduce)").matches?3:1) }}
        className="pill primary">{busy?"Berjalan…":stage===3?"Ulangi simulasi":"Jalankan simulasi"} <Arrow dir="right"/></button>
    </div>
  </div>
}

const stages = [
  ["Diajukan", "Tanggal dan rencana cuti", "Pemohon menentukan tanggal dan mengirim permohonan."],
  ["Diverifikasi", "Status persetujuan", "Tanggal dan jumlah hari kerja diperiksa sebelum permohonan disetujui."],
  ["Surat siap", "Dokumen DOCX", "Data yang sudah disetujui dipindahkan ke format surat cuti."],
]
function LeaveDemo() {
  const [index, setIndex] = useState(0)
  return <div className="visual paper leave">
    <div className="stationery" aria-hidden="true">
      <div className="sheet" key={index}>
        <b className="mono">Permohonan cuti</b><hr/><i/><i/><i/><i/>
        <span className={"seal seal-"+index}>{stages[index][0]}</span>
      </div>
    </div>
    <div className="leave-track">
      <p className="mono">Ikuti alur pengajuan</p>
      {stages.map(([name,info,explain],i)=>
        <button key={name} type="button" aria-pressed={index===i} onClick={()=>setIndex(i)}>
          <span className="mono">{number(i+1)}</span><span><span className="display">{name}</span>
            <span className="fine">{index===i?explain:info}</span></span><Arrow dir="right"/>
        </button>)}
    </div>
  </div>
}

export function ProjectVisual({ project }: { project: Project }) {
  switch (project.preview) {
    case "nanomoney": return <NanoDemo full />
    case "slang": return <SlangDemo/>
    case "promptgen": return <PromptDemo/>
    case "verifier": return <VerifierDemo/>
    case "dishub": return <LeaveDemo/>
  }
}
