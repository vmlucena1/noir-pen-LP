import * as React from "react"
import { CheckIcon, ChevronsUpDownIcon, MailIcon } from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useIsMobile } from "@/hooks/use-mobile"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Drawer, DrawerContent, DrawerDescription, DrawerFooter, DrawerHeader, DrawerTitle } from "@/components/ui/drawer"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldLegend,
  FieldSeparator,
  FieldSet,
  FieldTitle,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { COUNTRIES, PRICE } from "@/content"
import { useReserve } from "./reserve-context"

type FormState = {
  name: string
  email: string
  country: string
  fill: "cartridge" | "converter"
  note: string
  notify: boolean
  consent: boolean
}
type Errors = Partial<Record<keyof FormState, string>>

const EMPTY: FormState = { name: "", email: "", country: "", fill: "cartridge", note: "", notify: true, consent: false }

function validate(f: FormState): Errors {
  const e: Errors = {}
  if (!f.name.trim()) e.name = "Informe o nome para a reserva."
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Informe um e-mail válido."
  if (!f.country) e.country = "Escolha para onde enviar."
  if (!f.consent) e.consent = "Necessário para confirmarmos a reserva."
  return e
}

const square = "rounded-none"

function CountryCombobox({
  value,
  onChange,
  invalid,
}: {
  value: string
  onChange: (v: string) => void
  invalid: boolean
}) {
  const [open, setOpen] = React.useState(false)
  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <Button
          id="reserve-country"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          aria-invalid={invalid || undefined}
          className={cn(square, "h-10 w-full justify-between bg-transparent font-light", !value && "text-muted-foreground")}
        >
          {value || "Selecione um país"}
          <ChevronsUpDownIcon className="opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className={cn(square, "w-(--radix-popover-trigger-width) p-0")} align="start">
        <Command className={square}>
          <CommandInput placeholder="Buscar país…" />
          <CommandList>
            <CommandEmpty>Nenhum país encontrado.</CommandEmpty>
            <CommandGroup>
              {COUNTRIES.map((c) => (
                <CommandItem
                  key={c}
                  value={c}
                  className={square}
                  onSelect={() => {
                    onChange(c)
                    setOpen(false)
                  }}
                >
                  {c}
                  <CheckIcon className={cn("ml-auto", value === c ? "opacity-100" : "opacity-0")} />
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

function ReserveForm({ id, onDone }: { id: string; onDone: () => void }) {
  const [f, setF] = React.useState<FormState>(EMPTY)
  const [errors, setErrors] = React.useState<Errors>({})
  const set = <K extends keyof FormState>(k: K, v: FormState[K]) => {
    setF((p) => ({ ...p, [k]: v }))
    if (errors[k]) setErrors((p) => ({ ...p, [k]: undefined }))
  }

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const errs = validate(f)
    setErrors(errs)
    if (Object.keys(errs).length) return
    toast.success("Reserva recebida", {
      description: `NP-001 para ${f.name.trim()}, com envio para ${f.country}. A confirmação vai para ${f.email.trim()}.`,
    })
    setF(EMPTY)
    onDone()
  }

  return (
    <form id={id} noValidate onSubmit={submit}>
      <FieldGroup>
        {/* order summary */}
        <div className="flex items-center justify-between border border-rule px-4 py-3">
          <div className="flex flex-col">
            <span className="text-sm">NOIR PEN NP-001</span>
            <span className="datum text-[11px] text-muted-foreground">Preto fosco · Ir 0,5 · Al 6061-T6</span>
          </div>
          <div className="flex flex-col items-end gap-1">
            <span className="text-xl font-thin">{PRICE}</span>
            <Badge variant="outline" className={cn(square, "border-white/20 text-[10px] font-normal uppercase tracking-[0.2em]")}>
              Frete grátis
            </Badge>
          </div>
        </div>

        <FieldSet>
          <FieldLegend variant="label" className="eyebrow !text-[11px] !font-normal">Contato</FieldLegend>
          <FieldGroup className="gap-4">
            <Field data-invalid={!!errors.name}>
              <FieldLabel htmlFor="reserve-name">Nome completo</FieldLabel>
              <Input
                id="reserve-name"
                autoComplete="name"
                value={f.name}
                aria-invalid={!!errors.name || undefined}
                onChange={(e) => set("name", e.target.value)}
                className={cn(square, "h-10 bg-transparent")}
              />
              <FieldError>{errors.name}</FieldError>
            </Field>
            <Field data-invalid={!!errors.email}>
              <FieldLabel htmlFor="reserve-email">E-mail</FieldLabel>
              <InputGroup className={cn(square, "h-10")}>
                <InputGroupInput
                  id="reserve-email"
                  type="email"
                  autoComplete="email"
                  placeholder="voce@estudio.com"
                  value={f.email}
                  aria-invalid={!!errors.email || undefined}
                  onChange={(e) => set("email", e.target.value)}
                />
                <InputGroupAddon>
                  <MailIcon />
                </InputGroupAddon>
              </InputGroup>
              <FieldError>{errors.email}</FieldError>
            </Field>
            <Field data-invalid={!!errors.country}>
              <FieldLabel htmlFor="reserve-country">Enviar para</FieldLabel>
              <CountryCombobox value={f.country} onChange={(v) => set("country", v)} invalid={!!errors.country} />
              <FieldDescription>Grátis para todo o mundo, enviada em até 48 horas.</FieldDescription>
              <FieldError>{errors.country}</FieldError>
            </Field>
          </FieldGroup>
        </FieldSet>

        <FieldSeparator />

        <FieldSet>
          <FieldLegend variant="label" className="eyebrow !text-[11px] !font-normal">Sistema de abastecimento</FieldLegend>
          <FieldDescription>Os dois usam peças no padrão internacional. A tinta é apenas preta.</FieldDescription>
          <RadioGroup value={f.fill} onValueChange={(v) => set("fill", v as FormState["fill"])} className="grid gap-2 sm:grid-cols-2">
            {[
              { v: "cartridge", t: "Cartuchos", d: "Lacrados, limpos, trocados em segundos." },
              { v: "converter", t: "Conversor", d: "Abastece a partir de um frasco de tinta preta." },
            ].map((o) => (
              <FieldLabel key={o.v} htmlFor={`fill-${o.v}`} className={cn(square, "has-[>[data-slot=field]]:rounded-none")}>
                <Field orientation="horizontal">
                  <FieldContent>
                    <FieldTitle>{o.t}</FieldTitle>
                    <FieldDescription>{o.d}</FieldDescription>
                  </FieldContent>
                  <RadioGroupItem value={o.v} id={`fill-${o.v}`} />
                </Field>
              </FieldLabel>
            ))}
          </RadioGroup>
        </FieldSet>

        <Field>
          <FieldLabel htmlFor="reserve-note">Observação (opcional)</FieldLabel>
          <Textarea
            id="reserve-note"
            rows={3}
            placeholder="Algo que devemos saber sobre a entrega."
            value={f.note}
            onChange={(e) => set("note", e.target.value)}
            className={cn(square, "bg-transparent")}
          />
        </Field>

        <FieldSeparator />

        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel htmlFor="reserve-notify">Atualizações de envio</FieldLabel>
            <FieldDescription>Avise-me por e-mail quando a NP-001 sair da oficina.</FieldDescription>
          </FieldContent>
          <Switch id="reserve-notify" checked={f.notify} onCheckedChange={(v) => set("notify", v)} />
        </Field>

        <Field orientation="horizontal" data-invalid={!!errors.consent}>
          <Checkbox
            id="reserve-consent"
            checked={f.consent}
            aria-invalid={!!errors.consent || undefined}
            onCheckedChange={(v) => set("consent", v === true)}
            className={square}
          />
          <FieldContent>
            <FieldLabel htmlFor="reserve-consent" className="font-light">
              Concordo em ser contatado por e-mail sobre esta reserva.
            </FieldLabel>
            <FieldError>{errors.consent}</FieldError>
          </FieldContent>
        </Field>
      </FieldGroup>
    </form>
  )
}

const FORM_ID = "reserve-form"

export function ReserveDialog() {
  const { open, setOpen } = useReserve()
  const isMobile = useIsMobile()
  const close = () => setOpen(false)

  const submitBtn = (
    <Button type="submit" form={FORM_ID} className={cn(square, "h-12 text-[11px] font-normal uppercase tracking-[0.4em]")}>
      Reservar NP-001 · {PRICE}
    </Button>
  )

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={setOpen}>
        <DrawerContent className="max-h-[92svh] rounded-none border-rule bg-black">
          <DrawerHeader className="text-left">
            <DrawerTitle className="text-2xl font-thin">Reservar NP-001</DrawerTitle>
            <DrawerDescription>Garantia mecânica de dez anos. Frete grátis para todo o mundo.</DrawerDescription>
          </DrawerHeader>
          <div className="overflow-y-auto px-4 pb-2">
            <ReserveForm id={FORM_ID} onDone={close} />
          </div>
          <DrawerFooter>{submitBtn}</DrawerFooter>
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="gap-0 rounded-none border-rule bg-black p-0 sm:max-w-xl">
        <DialogHeader className="border-b border-rule p-6">
          <DialogTitle className="text-3xl font-thin tracking-[-0.02em]">Reservar NP-001</DialogTitle>
          <DialogDescription>Garantia mecânica de dez anos. Frete grátis para todo o mundo.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[min(62svh,640px)]">
          <div className="p-6">
            <ReserveForm id={FORM_ID} onDone={close} />
          </div>
        </ScrollArea>
        <DialogFooter className="m-0 rounded-none border-t border-rule bg-transparent p-6">{submitBtn}</DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
