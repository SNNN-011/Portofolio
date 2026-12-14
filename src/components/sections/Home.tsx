import { useRef, useState, type CSSProperties } from "react"
import { BlackHoleCanvas } from "@/components/ui/black-hole-canvas"
import { Arrow, email, External, Label } from "@/components/ui/shared"
import { LINKS } from "@/data/projects"
import { PHOTOS } from "@/data/photos"
import { Projects } from "./Projects"
import { Photos } from "./Photos"

export function Home({ orbit }: { orbit: boolean }) {
  return <>
    <section className="hero" id="atas" aria-labelledby="nama">
      <BlackHoleCanvas open={orbit}/>
      <div className="wrap intro">
        <p className="mono role">Software Engineer <span>/</span> AI Developer</p>
        <h1 id="nama" aria-label="Yasin Anr">{[..."Yasin Anr"].map((char,i) =>
          <span key={i} aria-hidden="true" className="glyph" style={{animationDelay: i * 47 + "ms"}}>{char === " " ? "\u00a0" : char}</span>)}</h1>
        <p className="lead">Saya membuat aplikasi web dan mobile dengan AI yang memahami percakapan.</p>
        <div className="hero-actions">
          <a className="action-key action-light" href="#karya">Lihat karya <Arrow dir="down"/></a>
          <a className="action-key action-mail" href={email.href}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinejoin="round">
              <rect x="2" y="4.5" width="20" height="15" rx="3"/><path d="m3 6.5 7.7 6a2.1 2.1 0 0 0 2.6 0l7.7-6"/>
            </svg>
            Kirim email
          </a>
        </div>
      </div>
    </section>
    <Projects/>
    <Profile/>
    <Photos />
    <Contact />
  </>
}

function Profile() {
  const [photo, setPhoto] = useState(false)
  const quote = photo
    ? "Kalau di layar saya memperhatikan jarak antarhuruf, di foto saya mencari cahaya yang pas."
    : "Saya suka membangun produk dari logika di balik layar sampai ke detail antarmuka."
  return <section className="profile paper" id="profil" aria-labelledby="profil-title">
    <div className="wrap profile-grid" data-camera={photo}>
      <div className="profile-side">
        <h2 id="profil-title"><Label>Profil</Label></h2>
        <button className="iris" type="button" onClick={()=>setPhoto(!photo)}
          aria-label={photo ? "Lihat sisi pemrograman" : "Lihat sisi fotografi"}>
          <svg viewBox="0 0 240 240" fill="none" stroke="currentColor" strokeWidth=".9" aria-hidden="true">
            {Array.from({length:26},(_,i)=>
              <ellipse key={i} cx="120" cy="120" rx="104" ry="42" style={{"--i":i} as CSSProperties}/>)}
          </svg>
          {photo ? <img src={PHOTOS[2].small} alt=""/> : <span aria-hidden="true">{"</>"}</span>}
        </button>
      </div>
      <div className="profile-copy">
        <div className="facets" role="group" aria-label="Sisi lain Yasin">
          <button type="button" aria-pressed={!photo} onClick={()=>setPhoto(false)}>Kode</button>
          <button type="button" aria-pressed={photo} onClick={()=>setPhoto(true)}>Fotografi</button>
        </div>
        <div aria-live="polite"><p className="display" key={quote}>{quote}</p></div>
        <div className="prose">
          <p>Saya Yasin, mahasiswa Ilmu Komputer di Universitas Djuanda Bogor. Saya bekerja dengan aplikasi web, Android, dan model bahasa yang bisa berjalan di ponsel.</p>
          <div><p>Di luar kode, saya memotret dan mengolah warna dengan Lightroom dan Photoshop.</p>
            <a className="text-link" href={photo ? "#foto" : "#karya"}>{photo ? "Jelajahi foto" : "Jelajahi proyek"} <Arrow dir={photo ? "down" : "up"}/></a></div>
        </div>
      </div>
      <span className="mono">Bogor, Indonesia</span>
    </div>
  </section>
}

function Contact() {
  const [result, setResult] = useState<"ok" | "manual" | null>(null)
  const clear = useRef<number | undefined>(undefined)
  const address = useRef<HTMLAnchorElement>(null)
  async function copyAddress() {
    window.clearTimeout(clear.current)
    try {
      await navigator.clipboard.writeText(email.handle)
      setResult("ok")
    } catch {
      if (address.current) {
        const range = document.createRange()
        range.selectNodeContents(address.current)
        const selection = window.getSelection()
        selection?.removeAllRanges()
        selection?.addRange(range)
      }
      setResult("manual")
    }
    clear.current = window.setTimeout(() => setResult(null), 3600)
  }
  return <footer id="kontak" className="wrap contact" aria-labelledby="contact-title"
    onPointerMove={e=>{
      if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return
      const rect = e.currentTarget.getBoundingClientRect()
      e.currentTarget.style.setProperty("--cursor", String((e.clientX-rect.left)/rect.width))
    }}>
    <div className="echo" aria-hidden="true">
      {Array.from({length:14},(_,i)=><i key={i} style={{"--i":i} as CSSProperties}/>)}
    </div>
    <Label>Kontak</Label>
    <h2 className="display" id="contact-title"><a href={email.href}>Mari bekerja sama.</a></h2>
    <div className="address">
      <a ref={address} href={email.href}>{email.handle} <Arrow /></a>
      <button type="button" className="round" onClick={copyAddress} aria-label="Salin alamat email" title="Salin alamat email">
        {result === "ok" && <span className="spark" aria-hidden="true"/>}
        <svg width="22" height="22" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5" fill="none" aria-hidden="true">
          {result === "ok" ? <path d="m4 12 5 5 11-11"/> : <><rect x="8" y="3" width="13" height="15" rx="2"/><path d="M6 7H5a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2"/></>}
        </svg>
      </button>
      <span role="status" className="status">{result === "ok" ? "Alamat email disalin" : result === "manual" ? "Pilih dan salin alamat email secara manual." : ""}</span>
    </div>
    <div className="social">
      {LINKS.filter(l => l !== email).map(l => <External key={l.label} href={l.href} label={l.label + " " + l.handle}>{l.label}</External>)}
      <a href="#atas" className="text-link top">Ke atas <Arrow dir="up"/></a>
    </div>
    <div className="colophon mono"><span>Yasin Anr<span className="place"> &nbsp; / &nbsp; Bogor, Indonesia</span></span><span>2026</span></div>
  </footer>
}
