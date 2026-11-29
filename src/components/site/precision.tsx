import * as React from "react"
import { mountSpecExplode, SPEC_T } from "@/engine/spec-explode"
import { Kbd } from "@/components/ui/kbd"
import { Progress } from "@/components/ui/progress"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableRow } from "@/components/ui/table"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { PARTS, SPEC_TABLE } from "@/content"
import { SectionHeader } from "./section-header"

export function Precision() {
  const scrollerRef = React.useRef<HTMLDivElement>(null)
  const stageRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const headerRef = React.useRef<HTMLDivElement>(null)
  const counterRef = React.useRef<HTMLSpanElement>(null)
  const progressRef = React.useRef<HTMLDivElement>(null)
  const hintRef = React.useRef<HTMLSpanElement>(null)
  const [ready, setReady] = React.useState(false)
  const [units, setUnits] = React.useState<"metric" | "imperial">("metric")

  React.useEffect(() => {
    const progress = progressRef.current!.querySelector<HTMLElement>("[data-slot=progress-indicator]")!
    progress.style.transition = "none"
    return mountSpecExplode({
      scroller: scrollerRef.current!,
      stage: stageRef.current!,
      canvas: canvasRef.current!,
      header: headerRef.current!,
      counter: counterRef.current!,
      progress,
      hint: hintRef.current!,
      onReady: () => setReady(true),
    })
  }, [])

  return (
    <section id="specifications" aria-labelledby="spec-head" className="border-t border-rule">
      {/* exploded view: scroll is held here until every part has been called out */}
      <div ref={scrollerRef} data-dust="0.14" className="relative" style={{ height: `${(SPEC_T.total + 1) * 100}svh` }}>
        <div ref={stageRef} className="sticky top-0 h-svh overflow-hidden">
          <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 block size-full" />

          {/* loading state while the model streams in */}
          <div
            aria-hidden={ready}
            className="pointer-events-none absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 transition-opacity duration-700 data-[ready=true]:opacity-0"
            data-ready={ready}
          >
            <div className="flex w-[min(560px,70vw)] items-center gap-1.5">
              <Skeleton className="h-3 w-[8%] rounded-none" />
              <Skeleton className="h-5 w-[58%] rounded-none" />
              <Skeleton className="h-6 w-[34%] rounded-none" />
            </div>
            <span className="flex items-center gap-3 text-[11px] uppercase tracking-[0.3em] text-muted-foreground">
              <Spinner className="size-3.5" /> Carregando NP-001
            </span>
          </div>

          <div ref={headerRef} className="pointer-events-none absolute inset-x-gutter top-[calc(var(--nav-h)+48px)] z-10 max-md:top-[calc(var(--nav-h)+28px)]">
            <SectionHeader num="04" label="Precisão" className="mb-7 max-md:mb-4" />
            <h2 id="spec-head" className="display-sm text-ink-60">
              Especificação completa.
            </h2>
          </div>

          <div className="pointer-events-none absolute inset-0 z-20">
            {PARTS.map((p, i) => (
              <div key={p.part} className={"callout" + (p.side === "below" ? " is-below" : "")} data-part={p.part} data-side={p.side}>
                <div className="callout-body">
                  <span className="callout-idx">
                    {String(i + 1).padStart(2, "0")} / {String(PARTS.length).padStart(2, "0")}
                  </span>
                  <h3 className="callout-title">{p.title}</h3>
                  <dl>
                    {p.rows.map(([k, v]) => (
                      <div key={k} className="callout-row">
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
                <span className="callout-leader" aria-hidden="true" />
              </div>
            ))}
          </div>

          <div aria-hidden="true" className="pointer-events-none absolute inset-x-gutter bottom-10 z-10 flex items-center gap-6 max-md:bottom-6 max-md:gap-4">
            <span ref={counterRef} className="datum shrink-0 text-[11px] tracking-[0.3em] whitespace-nowrap text-muted-foreground">
              00 / 06
            </span>
            <Progress ref={progressRef} value={0} className="h-px rounded-none bg-white/10 *:bg-white/60" />
            <span ref={hintRef} className="flex items-center gap-3 text-[11px] uppercase tracking-[0.4em] text-muted-foreground opacity-0 max-md:hidden">
              Role para desmontar <Kbd className="rounded-none">↓</Kbd>
            </span>
          </div>
        </div>
      </div>

      {/* full table */}
      <div className="px-gutter pt-10 pb-30">
        <div data-reveal className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <span className="eyebrow">As catorze especificações</span>
          <ToggleGroup
            type="single"
            variant="outline"
            size="sm"
            spacing={0}
            value={units}
            onValueChange={(v) => v && setUnits(v as typeof units)}
            aria-label="Unidades"
          >
            <ToggleGroupItem value="metric" className="rounded-none px-3 text-[11px] uppercase tracking-[0.2em]">
              mm · g
            </ToggleGroupItem>
            <ToggleGroupItem value="imperial" className="rounded-none px-3 text-[11px] uppercase tracking-[0.2em]">
              in · oz
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <Table aria-label="Especificações completas do produto" className="border-t border-rule">
          <TableCaption className="sr-only">Especificações da NOIR PEN NP-001</TableCaption>
          <TableBody>
            {SPEC_TABLE.map((r) => (
              <TableRow key={r.k} data-reveal-row className="border-white/5 hover:bg-white/[0.02]">
                <TableHead scope="row" className="h-auto w-[44%] py-4 pr-10 align-top text-[11px] font-normal uppercase tracking-[0.22em] whitespace-normal text-muted-foreground">
                  {r.k}
                </TableHead>
                <TableCell className="datum py-4 align-top text-[13px] whitespace-normal text-ink-80">
                  {units === "imperial" && r.imperial ? r.imperial : r.v}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  )
}
