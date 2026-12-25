import { ArrowUpRight, Moon, Sun, type LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { useT } from "@/i18n"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Switch } from "@/components/ui/switch"

/* Same block in two scopes: light-scope resets tokens, .dark flips them */
function Pane({
  scope,
  label,
  icon: Icon,
}: {
  scope: string
  label: string
  icon: LucideIcon
}) {
  const { t } = useT()
  return (
    <section className={cn("overflow-hidden rounded-lg border", scope)}>
      <div className="flex h-12 items-center justify-between border-b bg-background px-4">
        <span className="u-label">{label}</span>
        <Icon className="size-4 text-muted-foreground" />
      </div>
      <div className="flex flex-col gap-4 bg-background p-5">
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex flex-col gap-1.5">
              <span className="u-caption text-muted-foreground">
                {t("th.pane.stat")}
              </span>
              <span className="u-num text-2xl font-medium tracking-[-0.5px]">
                {t("th.pane.stat.v")}
              </span>
            </div>
            <Badge variant="success">
              <ArrowUpRight className="size-3" />
              8.2%
            </Badge>
          </CardContent>
        </Card>
        <div className="flex items-center gap-2">
          <Button size="sm">{t("btn.primary")}</Button>
          <Button size="sm" variant="secondary">
            {t("btn.secondary")}
          </Button>
          <Switch defaultChecked id="pane-sw" />
        </div>
        <div className="flex items-center justify-between gap-3 rounded-lg border px-4 py-3">
          <span className="u-body truncate">{t("th.pane.row")}</span>
          <Badge variant="secondary">{t("badge.done")}</Badge>
        </div>
      </div>
    </section>
  )
}

export function ThemePage() {
  const { t } = useT()
  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 p-4 lg:p-8">
      <header className="flex flex-col gap-1">
        <h1 className="u-h1">{t("th.title")}</h1>
        <p className="u-body text-muted-foreground">{t("th.sub")}</p>
        <p className="u-caption text-muted-foreground">{t("th.note")}</p>
      </header>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Pane scope="light-scope" label={t("th.light")} icon={Sun} />
        <Pane scope="dark" label={t("th.dark")} icon={Moon} />
      </div>
    </div>
  )
}