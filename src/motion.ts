import { useEffect } from "react"

// Everything is already laid out and readable before the observer runs.
export function useMotion() {
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)")
    let observer: IntersectionObserver | undefined
    const sync = () => {
      observer?.disconnect()
      if (media.matches || !("IntersectionObserver" in window)) return
      observer = new IntersectionObserver(entries => {
        for (const {target,isIntersecting} of entries) {
          if (!isIntersecting) continue
          target.classList.add("is-in")
          observer?.unobserve(target)
        }
      }, { rootMargin:"0px 0px -5% 0px" })
      document.querySelectorAll(".section-bar, .featured, .nano, .project-entry, .profile, .photo-head, .photo, .contact, .case section, .next")
        .forEach(node=>observer!.observe(node))
    }
    sync()
    media.addEventListener("change",sync)
    return ()=>{
      media.removeEventListener("change",sync)
      observer?.disconnect()
    }
  }, [])
}
