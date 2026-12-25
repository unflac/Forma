import {
  Blocks,
  LayoutDashboard,
  LogOut,
  MoreHorizontal,
  PanelLeftClose,
  PanelLeftOpen,
  Settings2,
  SunMoon,
  User,
  type LucideIcon,
} from "lucide-react"
import { toast } from "sonner"
import { cn } from "@/lib/utils"
import { useT, type TKey } from "@/i18n"
import { Button } from "./ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"

export type Route = "dashboard" | "components" | "settings" | "theme"

const ITEMS: {
  route: Route
  icon: LucideIcon
  label: TKey
  group: TKey
}[] = [
  { route: "dashboard", icon: LayoutDashboard, label: "nav.dashboard", group: "group.main" },
  { route: "components", icon: Blocks, label: "nav.components", group: "group.main" },
  { route: "settings", icon: Settings2, label: "nav.settings", group: "group.system" },
  { route: "theme", icon: SunMoon, label: "nav.theme", group: "group.system" },
]

type Props = {
  route: Route
  onRoute: (r: Route) => void
  collapsed: boolean
  onToggleCollapsed: () => void
  drawer: boolean
  onCloseDrawer: () => void
}

/* Forma sidebar: 256 expanded / 64 rail · active = secondary pill ·
   full-height divider via after edge · drawer under lg */
export function Sidebar({
  route,
  onRoute,
  collapsed,
  onToggleCollapsed,
  drawer,
  onCloseDrawer,
}: Props) {
  const { t } = useT()
  const compact = !drawer && collapsed
  let prevGroup = ""

  return (
    <>
      {drawer && (
        <div
          className="u-backdrop fixed inset-0 z-40 bg-black/45 dark:bg-black/65 lg:hidden"
          onClick={onCloseDrawer}
        />
      )}
      <aside
        className={cn(
          "relative fixed inset-y-0 left-0 z-50 flex h-full flex-col bg-background",
          "lg:h-auto lg:self-stretch",
          "after:pointer-events-none after:absolute after:inset-y-0 after:-right-px after:w-px after:bg-border",
          "transition-[width,transform] duration-200 lg:static lg:z-auto",
          compact ? "w-16" : "w-64",
          drawer ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        <div className="relative flex h-16 shrink-0 items-center overflow-hidden border-b px-3.5">
          {/* title parks absolutely at its final spot (left 14 · vertically
              centered): opacity-only reveal, no vertical move, and the width
              transition never reflows it */}
          <div
            className={cn(
              "pointer-events-none absolute left-3.5 top-1/2 flex -translate-y-1/2 items-baseline gap-2 whitespace-nowrap transition-opacity duration-200",
              compact ? "opacity-0" : "opacity-100",
            )}
          >
            <span className="u-h3 tracking-[-0.3px]">Forma</span>
            <span className="u-caption text-muted-foreground">
              design system
            </span>
          </div>
          <Button
            variant="ghost"
            size="icon-sm"
            className={cn("relative", compact ? "mx-auto size-9" : "ml-auto")}
            onClick={onToggleCollapsed}
            aria-label={compact ? t("topbar.expand") : t("topbar.collapse")}
          >
            {compact ? <PanelLeftOpen /> : <PanelLeftClose />}
          </Button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
          {ITEMS.map((item) => {
            const Icon = item.icon
            const active = route === item.route
            const groupStart = item.group !== prevGroup
            prevGroup = item.group
            const control = (
              <button
                type="button"
                onClick={() => {
                  onRoute(item.route)
                  onCloseDrawer()
                }}
                className={cn(
                  "flex h-9 items-center u-label transition-colors",
                  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
                  compact
                    ? "mx-auto w-9 justify-center px-0 rounded-full"
                    : "w-full gap-3 px-3 rounded-lg",
                  active
                    ? "bg-secondary text-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-foreground",
                )}
                aria-current={active ? "page" : undefined}
              >
                <Icon className="size-4 shrink-0" />
                {!compact && <span className="truncate">{t(item.label)}</span>}
              </button>
            )
            return (
              <div key={item.route}>
                {groupStart &&
                  (compact ? (
                    <span className="mx-auto my-1.5 h-px w-5 bg-border" />
                  ) : (
                    <span className="block px-3 pb-1.5 pt-3 u-caption text-muted-foreground">
                      {t(item.group)}
                    </span>
                  ))}
                {compact ? (
                  <Tooltip>
                    <TooltipTrigger asChild>{control}</TooltipTrigger>
                    <TooltipContent side="right">
                      {t(item.label)}
                    </TooltipContent>
                  </Tooltip>
                ) : (
                  control
                )}
              </div>
            )
          })}
        </nav>

        <div className="border-t p-3">
          <div
            className={cn(
              "flex items-center gap-2.5",
              compact && "justify-center",
            )}
          >
            {!compact && (
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary u-label">
                {t("user.name")[0]}
              </span>
            )}
            {!compact && (
              <div className="min-w-0 flex-1">
                <div className="u-label truncate">{t("user.name")}</div>
                <div className="u-caption text-muted-foreground">
                  {t("user.role")}
                </div>
              </div>
            )}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  className={cn(!compact && "ml-auto", compact && "size-9")}
                  aria-label={t("topbar.menu")}
                >
                  <MoreHorizontal />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent side="top" align="end" className="w-44">
                <DropdownMenuItem
                  onSelect={() => {
                    onRoute("settings")
                    onCloseDrawer()
                  }}
                >
                  <User />
                  {t("menu.profile")}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  onSelect={() =>
                    toast.info(t("menu.logout"), {
                      description: t("menu.logout.d"),
                    })
                  }
                >
                  <LogOut />
                  {t("menu.logout")}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </aside>
    </>
  )
}