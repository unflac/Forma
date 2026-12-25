import { useState } from "react"
import {
  ArrowDownRight,
  ArrowUpRight,
  BellOff,
  FileText,
  MousePointerClick,
  Percent,
  Plus,
  Rocket,
  UserPlus,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { useT, type TKey } from "@/i18n"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { SegmentedControl } from "@/components/ui/segmented-control"
import { TrafficChart, type RangeKey } from "@/components/traffic-chart"

const STATS: {
  icon: LucideIcon
  label: TKey
  v: TKey
  delta: string
  up: boolean
}[] = [
  { icon: Users, label: "dash.stat.users", v: "dash.stat.users.v", delta: "+8.2%", up: true },
  { icon: MousePointerClick, label: "dash.stat.sessions", v: "dash.stat.sessions.v", delta: "+3.4%", up: true },
  { icon: Percent, label: "dash.stat.conversion", v: "dash.stat.conversion.v", delta: "-0.6%", up: false },
  { icon: Wallet, label: "dash.stat.revenue", v: "dash.stat.revenue.v", delta: "+12.1%", up: true },
]

const ACTIVITY: { icon: LucideIcon; title: TKey; time: TKey }[] = [
  { icon: FileText, title: "dash.list.a1", time: "dash.list.a1t" },
  { icon: BellOff, title: "dash.list.a2", time: "dash.list.a2t" },
  { icon: UserPlus, title: "dash.list.a3", time: "dash.list.a3t" },
  { icon: Rocket, title: "dash.list.a4", time: "dash.list.a4t" },
]

const ROWS: {
  item: TKey
  user: TKey
  amount: TKey
  time: TKey
  status: "done" | "pending" | "failed"
}[] = [
  { item: "table.r1", user: "table.u1", amount: "table.a1", time: "table.t1", status: "done" },
  { item: "table.r2", user: "table.u2", amount: "table.a2", time: "table.t2", status: "done" },
  { item: "table.r3", user: "table.u3", amount: "table.a3", time: "table.t3", status: "pending" },
  { item: "table.r4", user: "table.u4", amount: "table.a4", time: "table.t4", status: "failed" },
]

const RANGES: RangeKey[] = ["week", "month", "year"]

export function Dashboard() {
  const { t } = useT()
  const [range, setRange] = useState<RangeKey>("week")

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="u-h1">{t("dash.title")}</h1>
          <p className="u-body text-muted-foreground">{t("dash.sub")}</p>
        </div>
        <Button size="lg">
          <Plus />
          {t("dash.cta")}
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex flex-col gap-3 p-5">
              <div className="flex items-center justify-between">
                <span className="u-caption text-muted-foreground">
                  {t(s.label)}
                </span>
                <span className="flex size-8 items-center justify-center rounded-full bg-secondary">
                  <s.icon className="size-4 text-secondary-foreground" />
                </span>
              </div>
              <div className="u-num text-[32px] font-medium leading-9 tracking-[-0.8px]">
                {t(s.v)}
              </div>
              <div>
                <Badge variant={s.up ? "success" : "destructive"}>
                  {s.up ? (
                    <ArrowUpRight className="size-3" />
                  ) : (
                    <ArrowDownRight className="size-3" />
                  )}
                  {s.delta}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
        <Card className="xl:col-span-8">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>{t("dash.chart.title")}</CardTitle>
            <SegmentedControl
              ariaLabel={t("dash.chart.title")}
              items={RANGES.map((r) => ({
                value: r,
                label: t(`dash.range.${r}` as TKey),
              }))}
              value={range}
              onValueChange={setRange}
            />
          </CardHeader>
          <div key={range} className="u-fade-in px-6 pb-6">
            <TrafficChart range={range} unit={t("dash.chart.unit")} />
          </div>
        </Card>

        <Card className="xl:col-span-4">
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle>{t("dash.list.title")}</CardTitle>
            <Button variant="ghost" size="sm">
              {t("dash.list.all")}
            </Button>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-border">
              {ACTIVITY.map((a) => (
                <li
                  key={a.title}
                  className="-mx-2 flex items-center gap-3 rounded-md px-2 py-3 transition-colors hover:bg-accent/40"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary">
                    <a.icon className="size-4 text-secondary-foreground" />
                  </span>
                  <span className="u-label truncate">{t(a.title)}</span>
                  <span className="u-caption ml-auto text-muted-foreground">
                    {t(a.time)}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{t("dash.table.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("col.item")}</TableHead>
                <TableHead>{t("col.user")}</TableHead>
                <TableHead>{t("col.status")}</TableHead>
                <TableHead className="text-right">{t("col.amount")}</TableHead>
                <TableHead className="text-right">{t("col.time")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {ROWS.map((r, i) => (
                <TableRow key={i}>
                  <TableCell className="u-label">{t(r.item)}</TableCell>
                  <TableCell>{t(r.user)}</TableCell>
                  <TableCell>
                    <Badge
                      variant={
                        r.status === "done"
                          ? "success"
                          : r.status === "pending"
                            ? "warning"
                            : "destructive"
                      }
                    >
                      {t(`status.${r.status}` as TKey)}
                    </Badge>
                  </TableCell>
                  <TableCell className="u-num text-right">{t(r.amount)}</TableCell>
                  <TableCell className="u-num text-right text-muted-foreground">
                    {t(r.time)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}