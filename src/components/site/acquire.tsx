import { PackageCheckIcon } from "lucide-react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { PRICE } from "@/content"
import { SectionHeader } from "./section-header"
import { useReserve } from "./reserve-context"

const TERMS = [
  ["Frete", "Grátis, para todo o mundo"],
  ["Envio", "Em até 48 horas"],
  ["Garantia", "10 anos, mecânica"],
]

export function Acquire() {
  const { setOpen } = useReserve()
  return (
    <section id="acquire" aria-labelledby="acq-head" className="flex min-h-svh flex-col border-t border-rule px-gutter pt-30 pb-25">
      <SectionHeader num="07" label="Adquirir" className="mb-0" />
      <div data-reveal-group className="grid flex-1 items-end gap-12 pt-20 md:grid-cols-2 md:gap-20">
        <div data-reveal-item>
          <span className="eyebrow mb-6 block">NP-001</span>
          <h2 id="acq-head" className="display mb-8">
            O essencial é extraordinário.
          </h2>
          <dl className="max-w-md">
            {TERMS.map(([k, v]) => (
              <div key={k}>
                <div className="flex items-baseline justify-between py-3">
                  <dt className="text-[11px] uppercase tracking-[0.22em] text-muted-foreground">{k}</dt>
                  <dd className="datum text-[13px] text-ink-80">{v}</dd>
                </div>
                <Separator />
              </div>
            ))}
          </dl>
        </div>

        <div data-reveal-item className="flex flex-col">
          <span aria-label={`Preço: ${PRICE}`} className="mb-10 block text-[clamp(64px,10vw,160px)] leading-[0.88] font-thin tracking-[-0.04em] whitespace-nowrap">
            {PRICE}
          </span>
          <Alert className="mb-6 rounded-none border-rule bg-transparent">
            <PackageCheckIcon />
            <AlertTitle className="font-normal">Reserve sem pagar agora</AlertTitle>
            <AlertDescription>A confirmação e os dados de pagamento chegam depois, por e-mail.</AlertDescription>
          </Alert>
          <Button
            className="h-14 rounded-none text-[11px] font-normal uppercase tracking-[0.5em]"
            onClick={() => setOpen(true)}
            aria-label={`Reservar NOIR PEN NP-001 por ${PRICE}`}
          >
            Reservar NP-001
          </Button>
        </div>
      </div>
    </section>
  )
}
