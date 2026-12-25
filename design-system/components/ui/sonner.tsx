import { Toaster as SonnerToaster } from "sonner"
import { useTheme } from "@/theme"

/* Forma toaster: 우측 하단, 테마 추종. duration = 상주 시간(기본 = sonner 4000)
   — 팝업처럼 짧은 셸은 1000을 주입한다. useTheme는 프로젝트의 테마 프로바이더
   (@/theme)에서 온다: 세 앱 모두 { mode, setMode, theme, osTheme } 계약. */
function Toaster({ duration }: { duration?: number }) {
  const { theme } = useTheme()
  return (
    <SonnerToaster
      theme={theme}
      duration={duration}
      position="bottom-right"
      gap={8}
      toastOptions={{
        classNames: {
          toast:
            "u-toast rounded-lg border font-sans shadow-[0_4px_6px_rgba(0,0,0,0.02),0_0px_2px_rgba(0,0,0,0.05)]",
          title: "u-label",
          description: "u-caption",
        },
      }}
    />
  )
}

export { Toaster }