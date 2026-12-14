import { useEffect, useRef, useState, type PointerEvent } from "react"
import { base } from "@/pages"
import type { createRenderer } from "./black-hole/renderer"
import type { createFlow } from "./black-hole/flow"
import { createFlight } from "./black-hole/flight"

type Player = ReturnType<typeof createRenderer>

export function BlackHoleCanvas({ open = false }: {open?: boolean}) {
  const scene = useRef<HTMLDivElement>(null)
  const space = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const fallback = useRef<HTMLCanvasElement>(null)
  const stars = useRef<HTMLCanvasElement>(null)
  const flight = useRef<ReturnType<typeof createFlight> | null>(null)
  const [mobile, setMobile] = useState<boolean | null>(null)
  const renderer = useRef<Player | null>(null)
  const playback = useRef({ paused: false, sync: () => {} })
  const touch = useRef<{ x: number, y: number, dragging: boolean } | null>(null)
  const [live, setLive] = useState(false)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)")
    const phone = matchMedia("(max-width: 767px)")
    const sync = () => { setReduced(pref.matches); setMobile(phone.matches) }
    sync()
    pref.addEventListener("change", sync)
    phone.addEventListener("change", sync)
    return () => {
      pref.removeEventListener("change", sync)
      phone.removeEventListener("change", sync)
    }
  }, [])

  useEffect(() => {
    const element = canvas.current
    const host = scene.current
    if (!element || !host || !space.current || reduced || mobile === null
      || matchMedia("(prefers-reduced-motion: reduce)").matches
      || !("IntersectionObserver" in window) || !("ResizeObserver" in window)) return
    const spaceNode = space.current
    const device = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
    const limited = !!device.connection?.saveData || (device.deviceMemory ?? 8) <= 4 || (device.hardwareConcurrency || 8) <= 4

    let cancelled = false, loading = false, visible = false, timer = 0
    let player: Player | null = null
    const camera = mobile ? createFlight(host, spaceNode, stars.current!,
      (yaw, boost) => player?.setMotion(yaw * 2.5, boost)) : null
    flight.current = camera
    const layer = fallback.current!
    const poster = spaceNode.querySelector("img")!
    let flow: ReturnType<typeof createFlow>
    let pending = false
    const useFlow = async () => {
      if (mobile || cancelled || pending || inactive()) return
      pending = true
      try {
        const [{createFlow}] = await Promise.all([import("./black-hole/flow"), poster.decode()])
        if (cancelled) return
        flow = createFlow(layer,poster,limited)
        flow?.run(!inactive())
      } catch { /* The original image remains visible. */ }
      if (!flow && !cancelled) spaceNode.classList.add("drift")
    }
    let preferGPU = !!device.gpu && !limited
    const failed = () => {
      if (cancelled) return
      setLive(false)
      preferGPU = false
      void useFlow()
    }
    const state = playback.current
    const inactive = () => state.paused || !visible || document.hidden
    const start = async () => {
      if (cancelled || loading || inactive()) return
      loading = true
      try {
        const { createRenderer } = await import("./black-hole/renderer")
        if (cancelled) return
        player = createRenderer({ canvas: element, onFailure: failed })
        renderer.current = player
        player.setPaused(inactive())
        const ready = await player.ready
        if (!ready) failed()
        else if (!cancelled && preferGPU) setLive(true)
      } catch { failed() }
    }
    function schedule() {
      window.clearTimeout(timer)
      player?.setPaused(inactive())
      flow?.run(!inactive())
      camera?.run(!inactive())
      spaceNode.style.animationPlayState = inactive() ? "paused" : "running"
      if (!preferGPU) void useFlow()
      else if (!loading && !inactive()) timer = window.setTimeout(start, 450)
    }
    state.sync = schedule
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      schedule()
    })
    observer.observe(host)
    document.addEventListener("visibilitychange", schedule)
    return () => {
      cancelled = true
      state.sync = () => {}
      window.clearTimeout(timer)
      document.removeEventListener("visibilitychange", schedule)
      observer.disconnect()
      player?.dispose()
      flow?.dispose()
      camera?.destroy()
      flight.current = null
      touch.current = null
      spaceNode.classList.remove("drift")
      spaceNode.style.removeProperty("animation-play-state")
      renderer.current = null
      spaceNode.style.removeProperty("transform")
      setLive(false)
    }
  }, [reduced, mobile])

  useEffect(() => {
    playback.current.paused = open
    playback.current.sync()
  }, [open])

  function steer(e: PointerEvent<HTMLDivElement>) {
    if (!e.isPrimary || open || reduced) return
    const rect = e.currentTarget.getBoundingClientRect()
    const start = touch.current
    const dx = start ? (e.clientX - start.x) / 100 : undefined
    if (e.pointerType !== "mouse") {
      if (!start) return
      if (!start.dragging) {
        const distance = Math.abs(e.clientX - start.x)
        if (distance < 10 || distance <= Math.abs(e.clientY - start.y)) return
        start.dragging = true
      }
    }
    if (flight.current) return flight.current.aim(e.clientX-rect.left, e.clientY-rect.top, dx)
    const x = Math.max(-1, Math.min(1, dx ?? (e.clientX - rect.left) / rect.width * 2 - 1))
    const y = (e.clientY - rect.top) / rect.height * 2 - 1
    renderer.current?.setMotion(x)
    if (space.current) space.current.style.transform = `translate(${x * 1.5}%, ${y * 1.2}%) scale(1.075)`
  }
  function release() {
    touch.current = null
    if (flight.current) return flight.current.leave()
    renderer.current?.setMotion(0)
    space.current?.style.removeProperty("transform")
  }
  return <div ref={scene} aria-hidden="true" className="scene" data-still={reduced}
    onPointerDown={e => {
      if (!e.isPrimary || e.button !== 0 || open || reduced) return
      if (e.pointerType !== "mouse") {
        touch.current = { x: e.clientX, y: e.clientY, dragging: false }
        return
      }
      steer(e)
      flight.current?.press(true)
    }}
    onPointerMove={steer} onPointerLeave={release} onPointerCancel={release}
    onPointerUp={e => {
      if (!e.isPrimary) return
      if (e.pointerType === "mouse") return flight.current?.press(false)
      const start = touch.current
      if (start && !start.dragging && Math.hypot(e.clientX-start.x, e.clientY-start.y) < 10) {
        const rect = e.currentTarget.getBoundingClientRect()
        flight.current?.aim(e.clientX-rect.left, e.clientY-rect.top)
        flight.current?.press(true)
      }
      release()
    }}>
    <div className="space" ref={space}>
      <img src={base + "assets/black-hole/poster-desktop.webp"} alt="" width="1440" height="900" fetchPriority="high" />
      <canvas ref={canvas} className={live ? "ready" : ""}/>
      <canvas ref={fallback}/>
    </div>
    {mobile && <canvas className="starfield" ref={stars}/>}
  </div>
}
