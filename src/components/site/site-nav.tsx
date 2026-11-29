import { MenuIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Separator } from "@/components/ui/separator"
import { NAV_SECTIONS, PRICE } from "@/content"
import { useReserve } from "./reserve-context"

const capsLink =
  "h-9 rounded-none bg-transparent px-4 text-[11px] font-normal uppercase tracking-[0.22em] text-muted-foreground hover:bg-transparent hover:text-foreground focus:bg-transparent data-open:bg-transparent data-open:text-foreground"

export function SiteNav() {
  const { setOpen } = useReserve()

  return (
    <nav
      data-site-nav
      aria-label="Principal"
      className="fixed inset-x-0 top-0 z-50 flex h-nav items-center justify-between border-b border-rule bg-black/85 px-gutter backdrop-blur-md"
    >
      <a href="#top" className="text-[11px] font-normal uppercase tracking-[0.45em]">
        Noir Pen
      </a>

      {/* desktop */}
      <div className="hidden items-center gap-6 md:flex">
        <NavigationMenu>
          <NavigationMenuList>
            <NavigationMenuItem>
              <NavigationMenuTrigger className={capsLink}>A caneta</NavigationMenuTrigger>
              <NavigationMenuContent>
                <ul className="grid w-[420px] gap-px p-1">
                  {NAV_SECTIONS.map((s, i) => (
                    <li key={s.href}>
                      <NavigationMenuLink asChild>
                        <a href={s.href} className="flex-col items-start gap-1 rounded-none p-4">
                          <span className="flex w-full items-baseline gap-3">
                            <span className="datum text-[11px] text-muted-foreground">0{i + 2}</span>
                            <span className="text-sm font-normal">{s.title}</span>
                          </span>
                          <span className="pl-7 text-[13px] leading-snug text-muted-foreground">{s.desc}</span>
                        </a>
                      </NavigationMenuLink>
                    </li>
                  ))}
                </ul>
              </NavigationMenuContent>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink asChild className={capsLink}>
                <a href="#voices">Depoimentos</a>
              </NavigationMenuLink>
            </NavigationMenuItem>
            <NavigationMenuItem>
              <NavigationMenuLink asChild className={capsLink}>
                <a href="#faq">Perguntas</a>
              </NavigationMenuLink>
            </NavigationMenuItem>
          </NavigationMenuList>
        </NavigationMenu>

        <Button
          variant="outline"
          className="h-9 border-white/30 bg-transparent px-4 text-[11px] font-normal uppercase tracking-[0.3em] hover:border-white/70 hover:bg-white/5"
          onClick={() => setOpen(true)}
        >
          Reservar · {PRICE}
        </Button>
      </div>

      {/* mobile */}
      <Sheet>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menu">
            <MenuIcon />
          </Button>
        </SheetTrigger>
        <SheetContent side="right" className="w-full border-rule bg-black sm:max-w-sm">
          <SheetHeader className="px-6 pt-6">
            <SheetTitle className="text-[11px] font-normal uppercase tracking-[0.45em]">Noir Pen</SheetTitle>
            <SheetDescription>NP-001 · Caneta-tinteiro</SheetDescription>
          </SheetHeader>
          <Separator />
          <ul className="flex flex-col px-6">
            {[...NAV_SECTIONS, { href: "#voices", title: "Depoimentos" }, { href: "#faq", title: "Perguntas" }].map((s, i) => (
              <li key={s.href} className="border-b border-rule">
                <SheetClose asChild>
                  <a href={s.href} className="flex items-baseline gap-4 py-5">
                    <span className="datum text-[11px] text-muted-foreground">{String(i + 2).padStart(2, "0")}</span>
                    <span className="text-2xl font-thin tracking-tight">{s.title}</span>
                  </a>
                </SheetClose>
              </li>
            ))}
          </ul>
          <SheetFooter className="px-6 pb-8">
            <SheetClose asChild>
              <Button
                className="h-12 text-[11px] font-normal uppercase tracking-[0.4em]"
                onClick={() => setOpen(true)}
              >
                Reservar NP-001 · {PRICE}
              </Button>
            </SheetClose>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </nav>
  )
}
