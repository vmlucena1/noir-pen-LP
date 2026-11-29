import * as React from "react"
import { ArrowDownIcon } from "lucide-react"
import { mountHeroField } from "@/engine/hero-field"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import { Separator } from "@/components/ui/separator"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { HERO_DATA, HERO_SPECS, PRICE } from "@/content"
import { useReserve } from "./reserve-context"

const GRID_X = [240, 480, 720, 960, 1120]

export function Hero() {
  const heroRef = React.useRef<HTMLElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [fieldReady, setFieldReady] = React.useState(false)
  const { setOpen } = useReserve()

  React.useEffect(() => {
    const cleanup = mountHeroField(heroRef.current!, canvasRef.current!)
    setFieldReady(true)
    return cleanup
  }, [])

  return (
    <section
      id="top"
      ref={heroRef}
      data-dust="0.75"
      aria-label="NOIR PEN — O essencial é extraordinário"
      className="relative flex min-h-svh flex-col overflow-hidden pt-[calc(var(--nav-h)+2rem)] md:block md:h-svh md:pt-0"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full transition-opacity duration-[1200ms] data-[ready=false]:opacity-0"
        data-ready={fieldReady}
      />

      {/* Swiss grid: five column lines on the 1440 canvas */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-nav bottom-20 hidden md:block">
        {GRID_X.map((x) => (
          <div key={x} data-gline className="absolute inset-y-0 w-px origin-top bg-white/[0.03]" style={{ left: x }} />
        ))}
      </div>

      {/* type block */}
      <div className="relative z-10 order-2 px-gutter pt-4 md:absolute md:bottom-[100px] md:left-gutter md:p-0">
        <div data-hero-tagline className="mb-6 flex items-center gap-5 md:mb-10">
          <span className="h-px w-8 bg-white/40" />
          <span className="text-[11px] font-light uppercase tracking-[0.5em] text-muted-foreground">O essencial é extraordinário</span>
        </div>
        <h1 data-hero-type className="leading-[0.88] tracking-[-0.04em]">
          <span data-hero-noir className="block text-[clamp(80px,16.67vw,240px)] font-thin">
            NOIR
          </span>
          <span
            data-hero-pen
            aria-hidden="true"
            className="-mt-[0.06em] block select-none text-[clamp(80px,16.67vw,240px)] font-thin"
          >
            PEN
          </span>
          <span className="sr-only">Pen</span>
        </h1>
      </div>

      {/* spec panel */}
      <aside
        data-hero-panel
        aria-label="Especificações"
        className="relative z-10 order-3 mt-10 flex flex-col justify-center border-t border-rule px-gutter py-10 md:absolute md:top-nav md:right-0 md:bottom-20 md:mt-0 md:w-[320px] bg-black/85 backdrop-blur-sm md:border-t-0 md:border-l md:px-12 md:py-0 lg:w-[340px]"
      >
        <div className="mb-7 flex items-center justify-between gap-3">
          <span className="eyebrow">NP-001</span>
        </div>

        <dl>
          {HERO_SPECS.map((s, i) => (
            <React.Fragment key={s.k}>
              {i === 0 && <Separator />}
              <div data-hero-row className="flex items-baseline justify-between py-[11px]">
                <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{s.k}</dt>
                <dd className="datum text-[12px] text-ink-80">
                  {s.tip ? (
                    <Tooltip>
                      <TooltipTrigger className="cursor-help underline decoration-white/25 decoration-dotted underline-offset-4">
                        {s.v}
                      </TooltipTrigger>
                      <TooltipContent side="left" className="max-w-56 rounded-none text-[12px] font-light leading-snug">
                        {s.tip}
                      </TooltipContent>
                    </Tooltip>
                  ) : (
                    s.v
                  )}
                </dd>
              </div>
              <Separator />
            </React.Fragment>
          ))}
        </dl>

        <div data-hero-cta className="mt-8">
          <span className="eyebrow block">Adquirir</span>
          <span className="mt-1 block text-[40px] font-thin leading-tight tracking-[-0.02em]">{PRICE}</span>
          <div className="mt-6 flex flex-col gap-2">
            <Button
              className="h-11 text-[11px] font-normal uppercase tracking-[0.4em]"
              onClick={() => setOpen(true)}
            >
              Reservar NP-001
            </Button>
            <Button
              asChild
              variant="ghost"
              className="h-10 justify-between px-0 text-[11px] font-normal uppercase tracking-[0.3em] text-muted-foreground hover:bg-transparent hover:text-foreground"
            >
              <a href="#specifications">
                Especificação completa
                <ArrowDownIcon />
              </a>
            </Button>
          </div>
        </div>
      </aside>

      {/* foot strip */}
      <footer
        data-hero-foot
        aria-hidden="true"
        className="relative z-10 order-4 flex flex-wrap items-center gap-x-10 gap-y-3 border-t border-white/5 px-gutter py-6 md:absolute md:inset-x-0 md:bottom-0 md:h-20 md:py-0"
      >
        {HERO_DATA.map((d) => (
          <span key={d} className="text-[11px] font-light uppercase tracking-[0.22em] text-muted-foreground">
            {d}
          </span>
        ))}
        <span className="ml-auto hidden items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-muted-foreground lg:flex">
          <Kbd className="rounded-none">↓</Kbd> Role
        </span>
      </footer>
    </section>
  )
}
