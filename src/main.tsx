import { StrictMode } from "react"
import { createRoot } from "react-dom/client"
import "@fontsource-variable/inter"
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css"
import "./index.css"
import { App } from "./App"
import { LocaleProvider } from "./i18n"
import { ThemeProvider } from "./theme"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LocaleProvider>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </LocaleProvider>
  </StrictMode>,
)