import * as React from "react"

type ReserveCtx = { open: boolean; setOpen: (v: boolean) => void }

const Ctx = React.createContext<ReserveCtx | null>(null)

export function ReserveProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false)
  return <Ctx.Provider value={{ open, setOpen }}>{children}</Ctx.Provider>
}

export function useReserve() {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error("useReserve must be used inside <ReserveProvider>")
  return ctx
}
