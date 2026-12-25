import * as React from "react"
import * as TooltipPrimitive from "@radix-ui/react-tooltip"
import { cn } from "../lib/utils"

/* Forma tooltip: ink surface in both themes, radius 6 */
const TooltipProvider = TooltipPrimitive.Provider
const Tooltip = TooltipPrimitive.Root
const TooltipTrigger = TooltipPrimitive.Trigger

/* Forma tooltip: ink surface · radius lg · hairline border · subtle lift ·
   in/out fade · shared by every trigger (icon buttons, rails, chart bars) */
function TooltipContent({
  className,
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content>) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        className={cn(
          "z-50 select-none rounded-lg border border-border bg-primary px-2.5 py-1.5 u-caption text-primary-foreground",
          "shadow-[0_4px_6px_rgba(0,0,0,0.02),0_0px_2px_rgba(0,0,0,0.05)]",
          "data-[state=delayed-open]:u-tip-in data-[state=closed]:u-tip-out",
          "[&_svg]:text-current",
          className,
        )}
        {...props}
      />
    </TooltipPrimitive.Portal>
  )
}

export { TooltipProvider, Tooltip, TooltipTrigger, TooltipContent }