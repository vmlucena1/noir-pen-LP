import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { MATERIAL_TABS } from "@/content"
import { SectionHeader } from "./section-header"

export function Material() {
  return (
    <section id="material" aria-labelledby="mat-head" className="border-t border-rule px-gutter py-30">
      <SectionHeader num="03" label="Material" />
      <div className="grid items-start gap-12 md:grid-cols-2 md:gap-20">
        <h2 id="mat-head" data-reveal-heading className="display">
          Escrita em
          <br />
          Al 6061-
          <Tooltip>
            <TooltipTrigger className="cursor-help underline decoration-white/20 decoration-1 underline-offset-[0.18em]">
              T6
            </TooltipTrigger>
            <TooltipContent className="max-w-64 rounded-none text-[12px] font-light leading-snug">
              Têmpera T6: solubilizado e, depois, envelhecido artificialmente até a dureza máxima.
            </TooltipContent>
          </Tooltip>
          .
        </h2>

        <Tabs defaultValue="alloy" data-reveal className="gap-0">
          <TabsList variant="line" className="h-auto w-full justify-start gap-8 border-b border-rule p-0">
            {MATERIAL_TABS.map((t) => (
              <TabsTrigger
                key={t.id}
                value={t.id}
                className="flex-none rounded-none px-0 pb-4 text-[11px] font-normal uppercase tracking-[0.3em] after:bottom-[-1px] after:h-px"
              >
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
          {MATERIAL_TABS.map((t) => (
            <TabsContent key={t.id} value={t.id} className="pt-8 data-[state=active]:animate-in data-[state=active]:fade-in-0">
              <p className="datum mb-5 text-[12px] uppercase tracking-[0.08em] text-ink-80">{t.datum}</p>
              <p className="text-[15px] leading-[1.72] text-ink-60">{t.body}</p>
            </TabsContent>
          ))}
        </Tabs>
      </div>
    </section>
  )
}
