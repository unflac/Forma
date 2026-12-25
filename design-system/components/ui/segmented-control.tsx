import * as React from "react"
import { cn } from "../lib/utils"

/* Forma segmented control — shared selection UI for equal-weight options.
   Manages design (secondary track, paper indicator), animation (200ms slide),
   active display, and selection (radio-group semantics + arrow-key roving).
   Content stays with the consumer; plain Tabs / Select / DropdownMenu are
   different roles and keep their own components. */

export type SegmentedItem<T extends string> = {
  value: T
  label: React.ReactNode
}

type Props<T extends string> = {
  items: SegmentedItem<T>[]
  value: T
  onValueChange: (v: T) => void
  ariaLabel?: string
  className?: string
}

function SegmentedControl<T extends string>({
  items,
  value,
  onValueChange,
  ariaLabel,
  className,
}: Props<T>) {
  const refs = React.useRef<(HTMLButtonElement | null)[]>([])
  const idx = Math.max(
    0,
    items.findIndex((i) => i.value === value),
  )

  const move = (next: number) => {
    const v = items[next]?.value
    if (v !== undefined) {
      onValueChange(v)
      refs.current[next]?.focus()
    }
  }

  return (
    <div
      role="radiogroup"
      aria-label={ariaLabel}
      className={cn("relative grid h-9 w-fit rounded-lg bg-secondary p-1", className)}
      style={{
        gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))`,
      }}
    >
      <span
        aria-hidden
        className="pointer-events-none absolute bottom-1 left-1 top-1 rounded-md bg-background transition-transform duration-200 ease-out"
        style={{
          width: `calc((100% - 0.5rem) / ${items.length})`,
          transform: `translateX(${idx * 100}%)`,
        }}
      />
      {items.map((item, i) => (
        <button
          key={item.value}
          ref={(el) => {
            refs.current[i] = el
          }}
          type="button"
          role="radio"
          aria-checked={i === idx}
          tabIndex={i === idx ? 0 : -1}
          onClick={() => onValueChange(item.value)}
          onKeyDown={(e) => {
            if (e.key === "ArrowRight" || e.key === "ArrowDown")
              move(Math.min(items.length - 1, i + 1))
            else if (e.key === "ArrowLeft" || e.key === "ArrowUp")
              move(Math.max(0, i - 1))
            else if (e.key === "Home") move(0)
            else if (e.key === "End") move(items.length - 1)
            else return
            e.preventDefault()
          }}
          className={cn(
            "relative z-10 inline-flex h-7 items-center justify-center gap-1.5 rounded-md px-3.5 u-label transition-colors",
            "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-secondary",
            i === idx
              ? "text-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  )
}

export { SegmentedControl }