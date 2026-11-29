import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { FAQ } from "@/content"
import { SectionHeader } from "./section-header"

export function Faq() {
  return (
    <section id="faq" aria-labelledby="faq-head" className="border-t border-rule px-gutter py-30">
      <SectionHeader num="06" label="Perguntas" />
      <div className="grid gap-12 md:grid-cols-[1fr_1.4fr] md:gap-20">
        <h2 id="faq-head" data-reveal-heading className="display">
          Perguntas,
          <br />
          respostas.
        </h2>
        <Accordion type="single" collapsible defaultValue="item-0" data-reveal-group className="border-t border-rule">
          {FAQ.map((f, i) => (
            <AccordionItem key={f.q} value={`item-${i}`} data-reveal-item className="border-rule">
              <AccordionTrigger className="rounded-none py-6 text-lg font-light tracking-[-0.01em] hover:no-underline [&[data-state=open]]:text-foreground">
                <span className="flex items-baseline gap-5">
                  <span className="datum text-[11px] tracking-[0.3em] text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  {f.q}
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-6 pl-[calc(11px*2+1.25rem+0.6em)] text-[15px] leading-[1.7] text-ink-60">
                {f.a}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  )
}
