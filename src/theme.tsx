import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react"

export type ThemeMode = "system" | "opposite"

type Theme = "light" | "dark"

/** OS preference; null when the OS theme is not detectable */
type OSTheme = Theme | null

type ThemeCtx = {
  mode: ThemeMode
  setMode: (m: ThemeMode) => void
  /** resolved theme actually applied right now */
  theme: Theme
  osTheme: OSTheme
}

const Ctx = createContext<ThemeCtx | null>(null)

const STORAGE_KEY = "forma-theme-mode"

function readStoredMode(): ThemeMode {
  const stored = localStorage.getItem(STORAGE_KEY)
  return stored === "opposite" ? "opposite" : "system"
}

function detectOSTheme(): OSTheme {
  const mq = window.matchMedia?.("(prefers-color-scheme: dark)")
  return mq && "matches" in mq ? (mq.matches ? "dark" : "light") : null
}

/* System = follow OS · Opposite = invert OS ·
   undetectable OS: System falls back to Light, Opposite to Dark */
function resolveTheme(mode: ThemeMode, os: OSTheme): Theme {
  if (os === null) return mode === "system" ? "light" : "dark"
  const osLight = os === "light"
  if (mode === "system") return osLight ? "light" : "dark"
  return osLight ? "dark" : "light"
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>(readStoredMode)
  const [osTheme, setOsTheme] = useState<OSTheme>(detectOSTheme)

  /* OS changes re-resolve both modes live */
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)")
    if (!mq || !("addEventListener" in mq)) return
    const onChange = (e: MediaQueryListEvent) =>
      setOsTheme(e.matches ? "dark" : "light")
    mq.addEventListener("change", onChange)
    return () => mq.removeEventListener("change", onChange)
  }, [])

  const theme = resolveTheme(mode, osTheme)

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark")
    document.documentElement.style.colorScheme = theme
    localStorage.setItem(STORAGE_KEY, mode)
  }, [theme, mode])

  const setMode = useCallback((m: ThemeMode) => setModeState(m), [])

  return (
    <Ctx.Provider value={{ mode, setMode, theme, osTheme }}>
      {children}
    </Ctx.Provider>
  )
}

export function useTheme() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider")
  return ctx
}