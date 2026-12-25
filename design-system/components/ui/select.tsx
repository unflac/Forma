import * as React from "react"
import { Check, ChevronDown } from "lucide-react"
import { cn } from "../lib/utils"

/* Forma select: single connected window.
   Closed = pill trigger · open = one bordered sheet that expands
   downward in flow (grid-rows) while the list fades in behind the push;
   closing collapses the sheet as the list fades out and stays visible
   until the end. Closes on outside click / ESC / select / Tab. */

type SelectCtx = {
  value: string | null
  label: string | null
  open: boolean
  setOpen: (o: boolean) => void
  toggle: () => void
  select: (v: string) => void
  register: (v: string, l: string) => void
  items: string[]
  active: number
  setActive: (i: number) => void
  triggerRef: React.RefObject<HTMLButtonElement | null>
}

const Ctx = React.createContext<SelectCtx | null>(null)

function useSelect() {
  const ctx = React.useContext(Ctx)
  if (!ctx) throw new Error("Select parts must be used inside <Select>")
  return ctx
}

function Select({
  defaultValue,
  onValueChange,
  className,
  children,
}: {
  defaultValue?: string
  value?: string
  onValueChange?: (v: string) => void
  className?: string
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  const [value, setValue] = React.useState<string | null>(defaultValue ?? null)
  const [labels, setLabels] = React.useState<Record<string, string>>({})
  const [items, setItems] = React.useState<string[]>([])
  const [active, setActive] = React.useState(0)
  const rootRef = React.useRef<HTMLDivElement>(null)
  const triggerRef = React.useRef<HTMLButtonElement>(null)

  const label = value ? (labels[value] ?? null) : null

  const register = React.useCallback((v: string, l: string) => {
    setLabels((m) => (m[v] === l ? m : { ...m, [v]: l }))
    setItems((arr) => (arr.includes(v) ? arr : [...arr, v]))
  }, [])

  const select = React.useCallback(
    (v: string) => {
      setValue(v)
      setOpen(false)
      onValueChange?.(v)
      triggerRef.current?.focus()
    },
    [onValueChange],
  )

  const toggle = React.useCallback(() => {
    const next = !open
    if (next) {
      const i = items.indexOf(value ?? "")
      setActive(i >= 0 ? i : 0)
    }
    setOpen(next)
  }, [open, items, value])

  /* close on outside click */
  React.useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener("pointerdown", onDown)
    return () => document.removeEventListener("pointerdown", onDown)
  }, [open])

  const onKeyDown = (e: React.KeyboardEvent) => {
    const onTrigger = e.target === triggerRef.current
    if (e.key === "Escape") {
      if (open) {
        setOpen(false)
        triggerRef.current?.focus()
      }
      return
    }
    if (!open) {
      if (onTrigger && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        setOpen(true)
        setActive(Math.max(0, items.indexOf(value ?? "")))
        e.preventDefault()
      }
      return
    }
    if (e.key === "ArrowDown") {
      setActive((a) => (a + 1) % items.length)
      e.preventDefault()
    } else if (e.key === "ArrowUp") {
      setActive((a) => (a - 1 + items.length) % items.length)
      e.preventDefault()
    } else if (e.key === "Home") {
      setActive(0)
      e.preventDefault()
    } else if (e.key === "End") {
      setActive(items.length - 1)
      e.preventDefault()
    } else if (onTrigger && (e.key === "Enter" || e.key === " ")) {
      const v = items[active]
      if (v) {
        setValue(v)
        setOpen(false)
        onValueChange?.(v)
        triggerRef.current?.focus()
      }
      e.preventDefault()
    } else if (e.key === "Tab") {
      setOpen(false)
    }
  }

  const ctx: SelectCtx = {
    value,
    label,
    open,
    setOpen,
    toggle,
    select,
    register,
    items,
    active,
    setActive,
    triggerRef,
  }

  return (
    <Ctx.Provider value={ctx}>
      <div
        ref={rootRef}
        onKeyDown={onKeyDown}
        className={cn(
          "w-full rounded-lg border bg-background transition-shadow duration-200",
          /* radius is a single token everywhere; only the lift fades in */
          open
            ? "shadow-[0_4px_6px_rgba(0,0,0,0.02),0_0px_2px_rgba(0,0,0,0.05)]"
            : "shadow-[0_0_0_rgba(0,0,0,0)]",
          className,
        )}
      >
        {children}
      </div>
    </Ctx.Provider>
  )
}

function SelectTrigger({
  className,
  compact = false,
  children,
  ...props
}: React.ComponentProps<"button"> & { compact?: boolean }) {
  const { open, toggle, triggerRef } = useSelect()
  return (
    <button
      ref={triggerRef}
      type="button"
      onClick={toggle}
      aria-haspopup="listbox"
      aria-expanded={open}
      className={cn(
        "flex w-full items-center justify-between gap-2 rounded-lg px-4 u-body text-foreground text-left",
        compact ? "h-8 px-3.5" : "h-10",
        "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
        className,
      )}
      {...props}
    >
      {children}
      <ChevronDown
        className={cn(
          "size-4 shrink-0 text-muted-foreground transition-transform duration-200",
          open && "rotate-180",
        )}
      />
    </button>
  )
}

function SelectContent({
  className,
  children,
}: React.ComponentProps<"div">) {
  const { open } = useSelect()
  return (
    <div
      className={cn(
        "grid transition-[grid-template-rows] duration-200 ease-out",
        open ? "grid-rows-[1fr]" : "grid-rows-[0fr]",
        className,
      )}
    >
      {/* visibility rides the sheet's 200ms: content stays visible while
          the window collapses and flips hidden only at the very end.
          clip = clips like hidden but stays a non-scroll container, so
          item scrollIntoView can't pre-roll the sheet on open; min-h-0
          zeroes the grid-item auto-minimum so 0fr still collapses */}
      <div
        className={cn(
          "overflow-clip min-h-0 transition-[visibility] duration-200",
          !open && "invisible pointer-events-none",
        )}
      >
        {/* the push leads, the list follows: fade+rise in behind it
            (60ms lag, 0.18s ease-out), fade+sink out on close — the
            border-t separator shares the fade, so nothing pops alone */}
        <div
          role="listbox"
          tabIndex={-1}
          className={cn(
            "max-h-64 overflow-y-auto border-t border-border p-1 transition-[opacity,translate]",
            open
              ? "translate-y-0 opacity-100 delay-[60ms] duration-[180ms] ease-out"
              : "translate-y-[3px] opacity-0 duration-[160ms] ease-in",
          )}
        >
          {children}
        </div>
      </div>
    </div>
  )
}

function SelectItem({
  value,
  children,
  className,
}: {
  value: string
  children: React.ReactNode
  className?: string
}) {
  const ctx = useSelect()
  const ref = React.useRef<HTMLButtonElement>(null)
  const text = typeof children === "string" ? children : ""

  React.useLayoutEffect(() => {
    ctx.register(value, text)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const idx = ctx.items.indexOf(value)
  const selected = ctx.value === value
  const active = ctx.open && ctx.active === idx

  React.useEffect(() => {
    if (active) ref.current?.scrollIntoView({ block: "nearest" })
  }, [active])

  return (
    <button
      ref={ref}
      type="button"
      role="option"
      aria-selected={selected}
      onMouseEnter={() => ctx.setActive(idx)}
      onClick={() => ctx.select(value)}
      className={cn(
        "flex h-8 w-full items-center rounded-md px-1 u-label text-foreground transition-colors",
        className,
      )}
    >
      {/* fixed-width highlight wraps text + check slot inside the inner
          region; row 32 − inner 28 keeps the 4px gap (2px each side) */}
      <span
        className={cn(
          "flex h-7 min-w-0 flex-1 items-center gap-2 rounded-md px-2 text-left transition-colors",
          selected
            ? "bg-secondary text-secondary-foreground"
            : active
              ? "bg-accent text-accent-foreground"
              : "text-foreground",
        )}
      >
        <span className="min-w-0 flex-1 truncate text-left">{children}</span>
        <Check
          className={cn(
            "size-4 shrink-0 transition-opacity",
            selected ? "opacity-100" : "opacity-0",
          )}
        />
      </span>
    </button>
  )
}

function SelectValue({ placeholder }: { placeholder?: string }) {
  const { label } = useSelect()
  return (
    <span className="truncate">
      {label ?? placeholder ?? ""}
    </span>
  )
}

export { Select, SelectTrigger, SelectContent, SelectItem, SelectValue }