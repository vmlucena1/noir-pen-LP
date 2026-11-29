import { Badge } from "@/components/ui/badge"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card"
import { PRINCIPLES } from "@/content"
import { SectionHeader } from "./section-header"

export function Mechanism() {
  return (
    <section id="mechanism" aria-labelledby="mech-head" className="border-t border-rule px-gutter py-30">
      <SectionHeader num="02" label="Mecanismo" />
      <h2 id="mech-head" data-reveal-heading className="display mb-20 max-w-3xl">
        Desaparece
        <br />
        na{" "}
        <HoverCard openDelay={150}>
          <HoverCardTrigger asChild>
            <span className="cursor-help underline decoration-white/20 decoration-1 underline-offset-[0.18em]" tabIndex={0}>
              mão.
            </span>
          </HoverCardTrigger>
          <HoverCardContent align="start" className="w-80 rounded-none border-rule p-5">
            <p className="eyebrow mb-3">Equilíbrio</p>
            <p className="text-sm leading-relaxed text-ink-80">
              28 g com tampa, com um viés de 15 g na ponta da empunhadura. O centro de massa fica três
              milímetros à frente do centro, então a caneta repousa na mão em vez de a mão segurar a caneta.
            </p>
          </HoverCardContent>
        </HoverCard>
      </h2>

      <div data-reveal-group className="grid border-t border-rule md:grid-cols-3">
        {PRINCIPLES.map((p) => (
          <Card
            key={p.n}
            data-reveal-item
            className="gap-0 rounded-none border-0 border-b border-rule bg-transparent py-10 shadow-none ring-0 md:border-b-0 md:border-r md:px-12 md:first:pl-0 md:last:border-r-0 md:last:pr-0"
          >
            <CardHeader className="gap-0 px-0">
              <span className="datum mb-6 text-[11px] tracking-[0.3em] text-muted-foreground" aria-hidden="true">
                {p.n}
              </span>
              <CardTitle className="mb-3 text-2xl font-thin tracking-[-0.01em]">{p.title}</CardTitle>
              <CardDescription>
                <Badge
                  variant="secondary"
                  className="datum rounded-none px-2 py-0.5 text-[11px] font-normal uppercase tracking-[0.08em] text-ink-80"
                >
                  {p.datum}
                </Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="mt-6 px-0 text-sm leading-[1.65] text-muted-foreground">{p.body}</CardContent>
          </Card>
        ))}
      </div>
    </section>
  )
}
