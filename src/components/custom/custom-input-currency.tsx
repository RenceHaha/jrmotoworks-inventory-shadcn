import * as React from "react"
import { cn } from "@/lib/utils"

const CustomInputCurrency = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, ...props }, ref) => {
    return (
      <div
        className={cn(
          "flex items-center border rounded-md shadow-xs h-9 w-full bg-transparent dark:bg-input/30 border-input px-3",
          "focus-within:ring-2 focus-within:ring-ring/50 focus-within:border-ring transition-colors",
          className
        )}
      >
        <span className="text-muted-foreground mr-1">₱</span>
        <input
          type="number"
          data-slot="input"
          className={cn(
            "bg-transparent outline-none border-none focus:outline-none w-full h-full placeholder:text-muted-foreground",
            "disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50"
          )}
          ref={ref}
          {...props}
        />
      </div>
    )
  }
)
CustomInputCurrency.displayName = "CustomInputCurrency"

export { CustomInputCurrency }
