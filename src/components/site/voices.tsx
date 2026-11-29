import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"
import { QUOTES } from "@/content"
import { SectionHeader } from "./section-header"

export function Voices() {
  return (
    <section id="voices" aria-labelledby="voice-head" className="border-t border-rule px-gutter py-30">
      <SectionHeader num="05" label="Depoimentos" />
      <Carousel opts={{ align: "start", loop: true }} className="w-full">
        <div data-reveal className="mb-12 flex items-end justify-between gap-6">
          <h2 id="voice-head" className="display-sm text-ink-60">
            Quem escreve em preto.
          </h2>
          <div className="flex shrink-0 gap-2">
            <CarouselPrevious className="static size-10 translate-y-0 rounded-none border-white/20 bg-transparent" />
            <CarouselNext className="static size-10 translate-y-0 rounded-none border-white/20 bg-transparent" />
          </div>
        </div>
        <div data-reveal-group>
        <CarouselContent className="-ml-px">
          {QUOTES.map((q) => (
            <CarouselItem key={q.where} className="pl-px md:basis-1/2 lg:basis-1/3">
              <Card data-reveal-item className="h-full justify-between gap-10 rounded-none border-0 bg-card py-10 shadow-none ring-1 ring-rule">
                <CardContent className="px-10">
                  <blockquote className="text-xl leading-[1.4] font-thin tracking-[-0.01em] text-ink-80">
                    “{q.q}”
                  </blockquote>
                </CardContent>
                <CardFooter className="gap-4 border-0 bg-transparent px-10">
                  <Avatar className="size-10 rounded-none after:rounded-none">
                    <AvatarFallback className="datum rounded-none bg-white/[0.06] text-[11px] tracking-[0.1em] text-ink-80">
                      {q.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex flex-col">
                    <span className="text-[13px] text-ink-80">{q.who}</span>
                    <span className="text-[11px] uppercase tracking-[0.3em] text-muted-foreground">{q.where}</span>
                  </div>
                </CardFooter>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        </div>
      </Carousel>
    </section>
  )
}
