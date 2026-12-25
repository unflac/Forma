import { useState } from "react"
import { Bell, Check, Globe, Menu, Moon, Search, Sun } from "lucide-react"
import { useT } from "@/i18n"
import { useTheme } from "@/theme"
import { Button } from "./ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu"
import { Input } from "./ui/input"
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip"

/* Forma topbar: 64 · pill search on secondary · icon circles ·
   theme icon button (applied theme) · language globe dropdown (tooltip) */
export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { t, locale, setLocale } = useT()
  const { mode, setMode, theme } = useTheme()
  const [langMenuOpen, setLangMenuOpen] = useState(false)

  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b bg-background px-3 lg:px-6">
      <Button
        variant="ghost"
        size="icon-sm"
        className="lg:hidden"
        onClick={onMenu}
        aria-label={t("topbar.menu")}
      >
        <Menu />
      </Button>

      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          className="h-8 w-44 border-transparent bg-secondary pl-9 md:w-64"
          placeholder={t("topbar.search")}
        />
      </div>

      <div className="flex-1" />

      <Button
        variant="ghost"
        size="icon-sm"
        className="relative"
        aria-label={t("topbar.notifications")}
      >
        <Bell />
        <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-destructive" />
      </Button>

      {/* theme = one icon button: icon shows the applied theme,
          click toggles the System/Opposite mode (applied theme flips) */}
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => setMode(mode === "system" ? "opposite" : "system")}
            aria-label={`${t("theme.mode")}: ${
              mode === "system" ? t("theme.system") : t("theme.opposite")
            }`}
          >
            {theme === "dark" ? <Moon /> : <Sun />}
          </Button>
        </TooltipTrigger>
        <TooltipContent side="bottom">
          {/* applied theme only — System/Opposite mode stays internal */}
          {theme === "dark" ? t("theme.dark") : t("theme.light")}
        </TooltipContent>
      </Tooltip>

      {/* language = one globe trigger, supported list below;
          tooltip = language label, current language carried in
          aria-label + menu check (tooltip yields while menu is open) */}
      <DropdownMenu onOpenChange={setLangMenuOpen}>
        <Tooltip open={langMenuOpen ? false : undefined}>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`${t("locale")}: ${
                  locale === "en" ? "English" : "한국어"
                }`}
              >
                <Globe />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {t("locale")}
          </TooltipContent>
        </Tooltip>
        <DropdownMenuContent side="bottom" align="end" className="w-36">
          <DropdownMenuItem onSelect={() => setLocale("en")}>
            English
            {locale === "en" && <Check className="ml-auto size-4" />}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => setLocale("ko")}>
            한국어
            {locale === "ko" && <Check className="ml-auto size-4" />}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  )
}