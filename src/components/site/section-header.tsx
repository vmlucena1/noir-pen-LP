import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"

/* Swiss section marker: mono index · tracked label · hairline.
   On scroll the hairline draws from the left and the label slides in
   behind it (see the reveal block in App.tsx). */
export function SectionHeader({
  num,
  label,
  className,
}: {
  num: string
  label: string
  className?: string
}) {
  return (
    <header data-reveal-head className={cn("mb-16", className)}>
      <div className="flex items-center gap-5 pb-6">
        <span data-rh-num className="datum text-[11px] tracking-[0.3em] text-muted-foreground" aria-hidden="true">
          {num}
        </span>
        <span data-rh-label className="eyebrow">
          {label}
        </span>
      </div>
      <Separator data-rh-line className="origin-left" />
    </header>
  )
}
