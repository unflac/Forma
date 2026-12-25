import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"

/* Forma chart: monochrome ramp — ink bars, hairline grid, one highlighted bar */
const SERIES = {
  week: [62, 71, 68, 80, 74, 88, 97],
  month: Array.from({ length: 30 }, (_, i) => 36 + ((i * 29) % 52)),
  year: [52, 61, 58, 70, 66, 79, 74, 86, 81, 93, 88, 97],
} as const

export type RangeKey = keyof typeof SERIES

export function TrafficChart({ range, unit }: { range: RangeKey; unit: string }) {
  const values = SERIES[range]
  const n = values.length
  const w = 560
  const h = 168
  const pad = 4
  const gap = n > 12 ? 6 : 16
  const barW = (w - pad * 2 - gap * (n - 1)) / n
  const base = h - 20
  const top = 12
  const max = 100

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full" role="img" aria-label={unit}>
      {[0.25, 0.5, 0.75, 1].map((g) => (
        <line
          key={g}
          x1={pad}
          x2={w - pad}
          y1={base - (base - top) * g}
          y2={base - (base - top) * g}
          stroke="var(--border)"
          strokeWidth={1}
          strokeDasharray={g === 1 ? undefined : "2 4"}
        />
      ))}
      <line x1={pad} x2={w - pad} y1={base} y2={base} stroke="var(--border)" />
      {values.map((v, i) => {
        const bh = (v / max) * (base - top)
        const x = pad + i * (barW + gap)
        const last = i === n - 1
        return (
          <Tooltip key={i}>
            <TooltipTrigger asChild>
              <rect
                x={x}
                y={base - bh}
                width={barW}
                height={bh}
                rx={Math.min(8, barW / 2)}
                aria-label={`${i + 1} · ${v} ${unit}`}
                className={last ? "fill-foreground" : "fill-foreground/15"}
              />
            </TooltipTrigger>
            <TooltipContent side="top">
              {`${i + 1} · ${v} ${unit}`}
            </TooltipContent>
            {last && (
              <text
                x={x + barW / 2}
                y={base - bh - 6}
                textAnchor="middle"
                className="u-caption fill-foreground"
              >
                {v}
              </text>
            )}
          </Tooltip>
        )
      })}
    </svg>
  )
}