import * as React from "react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { mountAmbientDust } from "@/engine/ambient-dust"
import { prefersReducedMotion } from "@/engine/math"
import { Acquire } from "@/components/site/acquire"
import { Faq } from "@/components/site/faq"
import { Hero } from "@/components/site/hero"
import { Material } from "@/components/site/material"
import { Mechanism } from "@/components/site/mechanism"
import { Precision } from "@/components/site/precision"
import { ReserveProvider } from "@/components/site/reserve-context"
import { ReserveDialog } from "@/components/site/reserve-dialog"
import { SiteFooter } from "@/components/site/site-footer"
import { SiteNav } from "@/components/site/site-nav"
import { Voices } from "@/components/site/voices"

gsap.registerPlugin(ScrollTrigger)

function useEntranceMotion(root: React.RefObject<HTMLElement | null>) {
  React.useLayoutEffect(() => {
    if (prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      /* hero: grid draws, NOIR sweeps in with tracking decompressing */
      gsap.timeline({ delay: 0.15 })
        .from("[data-gline]", { scaleY: 0, duration: 1.4, stagger: { amount: 0.5, from: "random" }, ease: "expo.inOut" })
        .from("[data-site-nav]", { opacity: 0, y: -16, duration: 0.5, ease: "expo.out" }, 0.1)
        .from("[data-hero-noir]", { opacity: 0, y: 60, letterSpacing: "0.08em", duration: 1, ease: "expo.out" }, 0.3)
        .from("[data-hero-pen]", { opacity: 0, duration: 0.8, ease: "power2.out" }, 0.95)
        .from("[data-hero-tagline]", { opacity: 0, x: -20, duration: 0.6, ease: "expo.out" }, 0.65)
        .from("[data-hero-panel]", { opacity: 0, x: 24, duration: 0.8, ease: "expo.out" }, 0.5)
        .from("[data-hero-row]", { opacity: 0, y: 8, duration: 0.5, stagger: 0.06, ease: "expo.out" }, 1.0)
        .from("[data-hero-cta]", { opacity: 0, y: 8, duration: 0.4, ease: "expo.out" }, 1.45)
        .from("[data-hero-foot]", { opacity: 0, duration: 0.5, ease: "power2.out" }, 1.1)

      /* hero scroll parallax */
      gsap.to("[data-hero-type]", {
        yPercent: -20, ease: "none",
        scrollTrigger: { trigger: "#top", start: "top top", end: "bottom top", scrub: 1.5 },
      })
      gsap.to("[data-hero-tagline]", {
        opacity: 0, ease: "none",
        scrollTrigger: { trigger: "#top", start: "30% top", end: "70% top", scrub: 1 },
      })

      /* ── section reveals ──
         Every reveal is scrubbed to the scroll position, so it plays forward
         as a section comes up from below and folds back the same way when
         scrolling up. The vocabulary stays Swiss/noir: hairlines draw from
         the left, labels slide in behind them, headings rise out of the dark
         while their tracking settles, blocks follow in a soft stagger. */
      const scrub = 1.2

      gsap.utils.toArray<HTMLElement>("[data-reveal-head]").forEach((el) => {
        gsap.timeline({ scrollTrigger: { trigger: el, start: "top 96%", end: "top 62%", scrub } })
          .fromTo(el.querySelector("[data-rh-line]"), { scaleX: 0 }, { scaleX: 1, ease: "power2.inOut", duration: 1 }, 0)
          .fromTo(el.querySelector("[data-rh-num]"), { opacity: 0, x: -14 }, { opacity: 1, x: 0, ease: "power2.out", duration: 0.55 }, 0.15)
          .fromTo(el.querySelector("[data-rh-label]"), { opacity: 0, x: -22 }, { opacity: 1, x: 0, ease: "power2.out", duration: 0.6 }, 0.28)
      })

      gsap.utils.toArray<HTMLElement>("[data-reveal-heading]").forEach((el) => {
        gsap.fromTo(el,
          { opacity: 0, y: 70, letterSpacing: "0.03em" },
          {
            opacity: 1, y: 0, letterSpacing: "-0.02em", ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 98%", end: "top 55%", scrub },
          })
      })

      gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
        gsap.fromTo(el,
          { opacity: 0, y: 48 },
          {
            opacity: 1, y: 0, ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 96%", end: "top 66%", scrub },
          })
      })

      gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
        const items = group.querySelectorAll<HTMLElement>("[data-reveal-item]")
        if (!items.length) return
        gsap.timeline({ scrollTrigger: { trigger: group, start: "top 94%", end: "top 45%", scrub } })
          .fromTo(items,
            { opacity: 0, y: 64 },
            { opacity: 1, y: 0, ease: "power2.out", duration: 1, stagger: 0.22 })
      })

      gsap.utils.toArray<HTMLElement>("[data-reveal-row]").forEach((el) => {
        gsap.fromTo(el,
          { opacity: 0, x: -16 },
          {
            opacity: 1, x: 0, ease: "power2.out",
            scrollTrigger: { trigger: el, start: "top 99%", end: "top 84%", scrub: 0.8 },
          })
      })
    }, root)
    /* the pinned spec track sets its height after the model loads */
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener("load", refresh)
    document.fonts?.ready.then(refresh)
    return () => {
      window.removeEventListener("load", refresh)
      ctx.revert()
    }
  }, [root])
}

/* page-wide floating motes, fixed behind every section */
function AmbientDust() {
  const ref = React.useRef<HTMLCanvasElement>(null)
  React.useEffect(() => mountAmbientDust(ref.current!), [])
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 block size-full" />
}

export default function App() {
  const rootRef = React.useRef<HTMLDivElement>(null)
  useEntranceMotion(rootRef)

  return (
    <ReserveProvider>
      <TooltipProvider delayDuration={200}>
        <AmbientDust />
        <div ref={rootRef} className="relative z-[1]">
          <SiteNav />
          <main>
            <Hero />
            <Mechanism />
            <Material />
            <Precision />
            <Voices />
            <Faq />
            <Acquire />
          </main>
          <SiteFooter />
        </div>
        <ReserveDialog />
        <Toaster position="bottom-center" toastOptions={{ classNames: { toast: "!rounded-none !border-white/10 !bg-neutral-950" } }} />
      </TooltipProvider>
    </ReserveProvider>
  )
}
