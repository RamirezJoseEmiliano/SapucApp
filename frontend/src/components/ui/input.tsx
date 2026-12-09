import * as React from "react"
import { Input as InputPrimitive } from "@base-ui/react/input"
import { cn } from "cn"

// Campo de texto de shadcn/ui adaptado a SapucApp (personas de 50 a 60 años):
// 60px de alto, letra de 20px, borde grueso de buen contraste y el foco de marca.
function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <InputPrimitive
      type={type}
      data-slot="input"
      className={cn(
        "h-15 w-full min-w-0 rounded-xl border-2 border-input bg-card px-4 text-xl text-foreground transition-[border-color] duration-150 outline-none placeholder:text-muted-foreground focus-visible:border-noche focus-visible:foco disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive",
        className
      )}
      {...props}
    />
  )
}

export { Input }
