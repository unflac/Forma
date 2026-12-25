import * as React from "react"
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"
import { Check } from "lucide-react"
import { cn } from "../lib/utils"

/* Forma dropdown: overlay radius 12, item row 32 · inner highlight 28 —
   same geometry as SelectItem (row px-1, band h-7 px-2 rounded-md) */
const DropdownMenu = DropdownMenuPrimitive.Root
const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger
const DropdownMenuGroup = DropdownMenuPrimitive.Group

function DropdownMenuContent({
  className,
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content>) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        className={cn(
          "relative z-50 min-w-44 overflow-hidden rounded-lg border bg-popover p-1 text-popover-foreground",
          "shadow-[0_4px_6px_rgba(0,0,0,0.02),0_0px_2px_rgba(0,0,0,0.05)]",
          className,
        )}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(
        /* row 32 px-1 — focus paints the inner band, not the row;
           cursor comes from the base layer (role=menuitem → pointer,
           aria-disabled → default), no per-component class */
        "relative flex h-8 select-none items-center rounded-md px-1 u-label outline-none transition-colors",
        "focus:text-accent-foreground focus:[&>span]:bg-accent",
        "data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:text-destructive",
        "data-[variant=destructive]:focus:[&>span]:bg-destructive/10",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {/* inner highlight band: row 32 − band 28, same geometry as SelectItem */}
      <span className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-md px-2 transition-colors">
        {children}
      </span>
    </DropdownMenuPrimitive.Item>
  )
}

function DropdownMenuCheckboxItem({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem>) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      className={cn(
        "relative flex h-8 select-none items-center rounded-md px-1 u-label outline-none transition-colors",
        "focus:text-accent-foreground focus:[&>span]:bg-accent",
        "[&_svg]:size-4 [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      <span className="flex h-7 min-w-0 flex-1 items-center gap-2 rounded-md px-2 transition-colors">
        <span className="min-w-0 flex-1 truncate text-left">{children}</span>
        {/* indicator slot always reserved — mirrors SelectItem's check slot */}
        <span className="flex size-4 shrink-0 items-center justify-center">
          <DropdownMenuPrimitive.ItemIndicator asChild>
            <Check className="size-4" />
          </DropdownMenuPrimitive.ItemIndicator>
        </span>
      </span>
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuLabel({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label>) {
  return (
    <DropdownMenuPrimitive.Label
      className={cn("px-3 pb-1.5 pt-2 u-caption text-muted-foreground", className)}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator>) {
  return (
    <DropdownMenuPrimitive.Separator
      className={cn("-mx-1 my-1 h-px bg-border", className)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuGroup,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
}