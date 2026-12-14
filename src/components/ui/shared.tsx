import { useEffect, useRef, useState, type ReactNode } from "react"
import { LINKS } from "@/data/projects"
import { base } from "@/pages"

export const email = LINKS.find(link => link.href.startsWith("mailto:"))!
export const number = (n: number) => String(n).padStart(2, "0")

export function Arrow({ dir = "ne" }: { dir?: "up" | "down" | "left" | "right" | "ne" }) {
  return <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.65" className={`arrow arrow-${dir}`} aria-hidden="true">
    <path d={dir === "ne" ? "M3 17 17 3M3 3h14v14" : "M1 10h17M10 2l8 8-8 8"}/>
  </svg>
}

export function Orbit() {
  return <svg viewBox="0 0 36 36" className="orbit" aria-hidden="true" stroke="currentColor" strokeWidth="1.3" fill="none">
    <circle cx="18" cy="18" r="12.5"/><ellipse cx="18" cy="18" rx="18" ry="5.6" transform="rotate(28 18 18)"/>
    <circle cx="28" cy="8" r="2" fill="currentColor" stroke="none"/>
  </svg>
}

export function Label({ children }: { children: ReactNode }) {
  return <span className="eyebrow"><Orbit />{children}</span>
}

export function MailLink() {
  return <a href={email.href} className="text-link">Kirim email <Arrow /></a>
}

export function External({ href, children, className = "text-link", label }: {
  href: string, children: ReactNode, className?: string, label?: string
}) {
  return <a className={className} href={href} target="_blank" rel="noreferrer noopener" aria-label={label}>{children}<Arrow /></a>
}

const items = ["Karya", "Profil", "Foto", "Kontak"]

export function OrbitMark() {
  return <svg aria-hidden="true" className="orbit-mark" viewBox="0 0 44 44" width="36" height="36" fill="none" stroke="currentColor">
    <g transform="rotate(-28 22 22)">
      <circle cx="22" cy="22" r="11.8" strokeWidth="1.6"/>
      <path d="M10.5 24a12 12 0 0 1 23 0c-6 3-17 3-23 0Z" fill="currentColor" stroke="none"/>
      <path d="M12 17.1C-6 20.7 2 28 22 28s28-7.3 10-10.9" strokeWidth="1.5"/>
    </g>
    <path d="m33 2 1.1 4 3.9 1-3.9 1.2L33 12l-1.1-3.8L28 7l3.9-1Z" fill="currentColor" stroke="none"/>
  </svg>
}

export function Header({ variant, explore }: { variant: "home" | "case" | "album"; explore: () => void }) {
  const header = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState("")
  const [raised, setRaised] = useState(false)
  const home = variant === "home"
  useEffect(() => {
    if (!menu) return
    const wide = matchMedia("(min-width: 768px)")
    const dismiss = () => setMenu(false)
    const outside = (e: Event) => {
      if (e.target instanceof Node && !header.current?.contains(e.target)) dismiss()
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        dismiss()
        toggle.current?.focus({ preventScroll: true })
      }
    }
    wide.addEventListener("change", dismiss)
    document.addEventListener("keydown", escape)
    document.addEventListener("pointerdown", outside)
    document.addEventListener("focusin", outside)
    return () => {
      wide.removeEventListener("change", dismiss)
      document.removeEventListener("keydown", escape)
      document.removeEventListener("pointerdown", outside)
      document.removeEventListener("focusin", outside)
    }
  }, [menu])
  useEffect(() => {
    if (!home) return
    const sections = items.map(label => document.getElementById(label.toLowerCase())!)
    function update() {
      setRaised(window.scrollY > 24)
      const offset = (header.current?.offsetHeight ?? 0) + innerHeight * 0.2
      const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 3
      const current = sections.filter(section => section.getBoundingClientRect().top <= offset).pop()
      setActive(atEnd ? "kontak" : current?.id ?? "")
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [home])

  const logo = <a className="brand" href={home ? "#atas" : base} aria-label="Yasin Anr, beranda" onClick={()=>setMenu(false)}>
    <img src={base + "icon-180.png"} alt="" width="48" height="48" />
    {home && <span>Yasin Anr</span>}
  </a>

  return <header ref={header} className={home ? "site-header" + (raised ? " raised" : "") : "sub-header"}>
    <div className="scroll-line" aria-hidden="true"/>
    <nav className={home ? "wrap dock" : "wrap nav"} aria-label="Navigasi utama" data-open={menu}>
      {home ? <>
        {logo}
        <button type="button" className="menu-key" ref={toggle} aria-label={menu ? "Tutup menu" : "Buka menu"}
          aria-expanded={menu} aria-controls="bagian" onClick={()=>setMenu(!menu)}>
          <span/><span/>
        </button>
        <div id="bagian" className="dock-links">
          {items.map((label, index) => {
            const id = label.toLowerCase()
            return <a key={id} className="nav-link" href={"#" + id} onClick={()=>setMenu(false)}
              aria-current={active === id ? "location" : undefined}>
              <span aria-hidden="true" className="mono">{number(index+1)}</span>{label}<Arrow/>
            </a>
          })}
        </div>
        <button type="button" className="orbit-open" aria-haspopup="dialog"
          onClick={e=>{ e.currentTarget.focus({preventScroll:true}); setMenu(false); explore() }}>
          <OrbitMark/> Orbit Karya
        </button>
      </> : <>
        <a className="text-link" href={base + (variant === "case" ? "#karya" : "#foto")}>
          <Arrow dir="left" />{variant === "case" ? "Semua karya" : "Beranda"}
        </a>
        {logo}
        <MailLink />
      </>}
    </nav>
  </header>
}
