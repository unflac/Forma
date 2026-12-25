import { toast } from "sonner"
import { useT, type TKey } from "@/i18n"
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

const PREFS: { k: TKey; d: TKey; d0: boolean }[] = [
  { k: "set.pref.notif", d: "set.pref.notif.d", d0: true },
  { k: "set.pref.digest", d: "set.pref.digest.d", d0: false },
  { k: "set.pref.compact", d: "set.pref.compact.d", d0: false },
]

export function Settings() {
  const { t } = useT()

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 p-4 lg:p-8">
      <header className="flex flex-wrap items-end justify-between gap-3 pb-2">
        <div className="flex flex-col gap-1">
          <h1 className="u-h1">{t("set.title")}</h1>
          <p className="u-body text-muted-foreground">{t("set.sub")}</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() =>
              toast.info(t("toast.reset.title"), {
                description: t("toast.reset.desc"),
              })
            }
          >
            {t("set.reset")}
          </Button>
          <Button
            onClick={() =>
              toast.success(t("toast.save.title"), {
                description: t("toast.save.desc"),
              })
            }
          >
            {t("set.save")}
          </Button>
        </div>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>{t("set.profile")}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-5 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="s-name">{t("set.name")}</Label>
            <Input id="s-name" defaultValue={t("user.name")} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="s-mail">{t("set.email")}</Label>
            <Input id="s-mail" type="email" defaultValue="haneul@forma.app" />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="s-role">{t("set.role")}</Label>
            <Select defaultValue="admin">
              <SelectTrigger id="s-role">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="admin">{t("role.admin")}</SelectItem>
                <SelectItem value="editor">{t("role.editor")}</SelectItem>
                <SelectItem value="viewer">{t("role.viewer")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{t("set.prefs")}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {PREFS.map((p) => (
              <li
                key={p.k}
                className="flex items-center justify-between gap-4 py-4"
              >
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor={p.k} className="u-label">
                    {t(p.k)}
                  </Label>
                  <span className="u-caption text-muted-foreground">
                    {t(p.d)}
                  </span>
                </div>
                <Switch defaultChecked={p.d0} id={p.k} />
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="flex flex-wrap items-center justify-between gap-4 p-6">
          <div className="flex flex-col gap-1.5">
            <span className="u-label text-destructive">{t("set.danger.t")}</span>
            <span className="u-caption text-muted-foreground">
              {t("set.danger.d")}
            </span>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="destructive" size="sm">
                {t("set.danger")}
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
                  <Button
                    variant="destructive"
                    onClick={() =>
                      toast.success(t("toast.del.title"), {
                        description: t("toast.del.desc"),
                      })
                    }
                  >
                    {t("dlg.confirm")}
                  </Button>
                </DialogClose>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>
    </div>
  )
}