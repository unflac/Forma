import { useState } from "react"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Toaster } from "@/components/ui/sonner"
import { Sidebar, type Route } from "@/components/sidebar"
import { Topbar } from "@/components/topbar"
import { Dashboard } from "@/pages/dashboard"
import { Gallery } from "@/pages/gallery"
import { Settings } from "@/pages/settings"
import { ThemePage } from "@/pages/theme-page"

export function App() {
  const [route, setRoute] = useState<Route>("dashboard")
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)

  return (
    <TooltipProvider delayDuration={200}>
      <div className="flex min-h-svh bg-background text-foreground">
        <Sidebar
          route={route}
          onRoute={setRoute}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed((c) => !c)}
          drawer={drawer}
          onCloseDrawer={() => setDrawer(false)}
        />
        <div className="flex min-w-0 flex-1 flex-col">
          <Topbar onMenu={() => setDrawer(true)} />
          <main className="flex-1">
            {route === "dashboard" && <Dashboard />}
            {route === "components" && <Gallery />}
            {route === "settings" && <Settings />}
            {route === "theme" && <ThemePage />}
          </main>
        </div>
      </div>
      <Toaster />
    </TooltipProvider>
  )
}