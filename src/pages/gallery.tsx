import { useState } from "react"
import {
  AlertTriangle,
  Bell,
  Copy,
  FilePlus,
  Info,
  PenLine,
  Search,
  Trash2,
} from "lucide-react"
import { toast } from "sonner"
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
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { SegmentedControl } from "@/components/ui/segmented-control"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const SWITCHES: { k: TKey; d: boolean }[] = [
  { k: "sw.notif", d: true },
  { k: "sw.digest", d: false },
  { k: "sw.compact", d: false },
]

export function Gallery() {
  const { t } = useT()
  const [tab, setTab] = useState<"summary" | "detail" | "history">("summary")
  const states: TKey[] = [
    "state.default",
    "state.hover",
    "state.focus",
    "state.disabled",
    "state.error",
  ]

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 p-4 lg:p-8">
      <header className="flex flex-col gap-1 pb-2">
        <h1 className="u-h1">{t("gal.title")}</h1>
        <p className="u-body text-muted-foreground">{t("gal.sub")}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>{t("gal.buttons")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-2">
            <Button>{t("btn.primary")}</Button>
            <Button variant="secondary">{t("btn.secondary")}</Button>
            <Button variant="outline">{t("btn.outline")}</Button>
            <Button variant="ghost">{t("btn.ghost")}</Button>
            <Button variant="destructive">{t("btn.destructive")}</Button>
            <Button variant="outline" size="icon" aria-label={t("btn.icon")}>
              <Search />
            </Button>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button size="sm">{t("btn.primary")}</Button>
            <Button>{t("btn.primary")}</Button>
            <Button size="lg">{t("btn.primary")}</Button>
            <Button variant="outline" size="icon-sm" aria-label={t("btn.icon")}>
              <Search />
            </Button>
            <Button variant="outline" size="icon" aria-label={t("btn.icon")}>
              <Search />
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("gal.inputs")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="g-name">{t("inp.label")}</Label>
            <Input id="g-name" placeholder={t("inp.placeholder")} />
            <span className="u-caption text-muted-foreground">
              {t("inp.helper")}
            </span>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="g-err">{t("inp.label")}</Label>
            <Input id="g-err" aria-invalid="true" defaultValue="forma-core" />
            <span className="u-caption text-destructive">{t("inp.error")}</span>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="g-compact">{t("inp.compact")}</Label>
            <Input
              id="g-compact"
              className="h-8 px-3.5"
              placeholder={t("inp.placeholder")}
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="g-sel">{t("sel.label")}</Label>
            <Select defaultValue="a">
              <SelectTrigger id="g-sel">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a">{t("sel.a")}</SelectItem>
                <SelectItem value="b">{t("sel.b")}</SelectItem>
                <SelectItem value="c">{t("sel.c")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="g-sel-c">{t("sel.label")} · {t("inp.compact")}</Label>
            <Select defaultValue="b">
              <SelectTrigger id="g-sel-c" compact>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="a">{t("sel.a")}</SelectItem>
                <SelectItem value="b">{t("sel.b")}</SelectItem>
                <SelectItem value="c">{t("sel.c")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("gal.controls")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-start gap-8">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm">
                {t("dd.label")}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
              <DropdownMenuItem>
                <FilePlus />
                {t("dd.new")}
              </DropdownMenuItem>
              <DropdownMenuItem>
                <PenLine />
                {t("dd.rename")}
              </DropdownMenuItem>
              <DropdownMenuItem>
                <Copy />
                {t("dd.duplicate")}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive">
                <Trash2 />
                {t("dd.delete")}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <div className="flex flex-col gap-3">
            {SWITCHES.map((s, i) => (
              <div key={s.k} className="flex items-center gap-3">
                <Switch defaultChecked={s.d} id={`g-sw-${i}`} />
                <Label htmlFor={`g-sw-${i}`} className="u-label">
                  {t(s.k)}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("gal.tabs")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          <SegmentedControl
            ariaLabel={t("gal.tabs")}
            className="w-full"
            items={[
              { value: "summary", label: t("tab.summary") },
              { value: "detail", label: t("tab.detail") },
              { value: "history", label: t("tab.history") },
            ]}
            value={tab}
            onValueChange={setTab}
          />
          <div
            key={tab}
            className="u-fade-in u-body text-muted-foreground mt-4"
          >
            {tab === "summary"
              ? t("tab.summary.body")
              : tab === "detail"
                ? t("tab.detail.body")
                : t("tab.history.body")}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>{t("badge.pending")}</Badge>
            <Badge variant="default">{t("badge.done")}</Badge>
            <Badge variant="outline">{t("tab.detail")}</Badge>
            <Badge variant="success">{t("badge.done")}</Badge>
            <Badge variant="warning">{t("badge.pending")}</Badge>
            <Badge variant="destructive">{t("badge.failed")}</Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("gal.overlays")}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <AlertTriangle />
                {t("gal.overlays")}
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogTitle>{t("dlg.title")}</DialogTitle>
              <DialogDescription>{t("dlg.desc")}</DialogDescription>
              <DialogFooter>
                <DialogClose asChild>
                  <Button variant="ghost">{t("dlg.cancel")}</Button>
                </DialogClose>
                <DialogClose asChild>
                  <Button variant="destructive">
                    <Trash2 />
                    {t("dlg.confirm")}
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button
            size="sm"
            onClick={() =>
              toast.success(t("toast.save.title"), {
                description: t("toast.save.desc"),
              })
            }
          >
            <Info />
            {t("toast.save.title")}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              toast.error(t("toast.err.title"), {
                description: t("toast.err.desc"),
              })
            }
          >
            <AlertTriangle />
            {t("toast.err.title")}
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() =>
              toast.info(t("toast.info.title"), {
                description: t("toast.info.desc"),
              })
            }
          >
            <Bell />
            {t("toast.info.title")}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("gal.states")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("matrix.control")}</TableHead>
                {states.map((s) => (
                  <TableHead key={s}>{t(s)}</TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="u-label">{t("gal.buttons")}</TableCell>
                <TableCell>
                  <Button size="sm">{t("btn.primary")}</Button>
                </TableCell>
                <TableCell>
                  <Button size="sm" className="bg-accent text-accent-foreground">
                    {t("btn.primary")}
                  </Button>
                </TableCell>
                <TableCell>
                  <Button
                    size="sm"
                    className="ring-2 ring-ring ring-offset-2 ring-offset-background"
                  >
                    {t("btn.primary")}
                  </Button>
                </TableCell>
                <TableCell>
                  <Button size="sm" disabled>
                    {t("btn.primary")}
                  </Button>
                </TableCell>
                <TableCell>
                  <Button size="sm" variant="destructive">
                    {t("btn.primary")}
                  </Button>
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="u-label">{t("gal.inputs")}</TableCell>
                <TableCell>
                  <Input className="h-8 w-28" />
                </TableCell>
                <TableCell>
                  <Input className="h-8 w-28 bg-accent" />
                </TableCell>
                <TableCell>
                  <Input className="h-8 w-28 ring-2 ring-ring ring-offset-2 ring-offset-background" />
                </TableCell>
                <TableCell>
                  <Input className="h-8 w-28" disabled />
                </TableCell>
                <TableCell>
                  <Input className="h-8 w-28" aria-invalid="true" />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="u-label">{t("sw.notif")}</TableCell>
                <TableCell>
                  <Switch />
                </TableCell>
                <TableCell>
                  <Switch defaultChecked />
                </TableCell>
                <TableCell>
                  <Switch
                    defaultChecked
                    className="ring-2 ring-ring ring-offset-2 ring-offset-background"
                  />
                </TableCell>
                <TableCell>
                  <Switch defaultChecked disabled />
                </TableCell>
                <TableCell>
                  <Switch disabled />
                </TableCell>
              </TableRow>
              <TableRow>
                <TableCell className="u-label">{t("gal.tabs")}</TableCell>
                <TableCell>
                  <Badge>{t("badge.pending")}</Badge>
                </TableCell>
                <TableCell>
                  <Badge className="bg-accent text-accent-foreground">
                    {t("badge.pending")}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className="ring-2 ring-ring ring-offset-2">
                    {t("badge.pending")}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge className="opacity-45">{t("badge.pending")}</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant="destructive">{t("badge.failed")}</Badge>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}