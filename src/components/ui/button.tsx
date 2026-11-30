import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 text-center font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold disabled:pointer-events-none disabled:opacity-60 cursor-pointer",
  {
    variants: {
      variant: {
        default: "rounded-full bg-berry text-white hover:bg-berry/90",
        secondary: "rounded-full border-[1.5px] border-evergreen bg-white text-evergreen hover:bg-evergreen/5",
        ghost: "rounded-full text-berry hover:bg-berry/10",
        link: "text-berry underline underline-offset-2",
      },
      size: {
        default: "min-h-12 px-6",
        sm: "min-h-12 px-4 text-sm",
        icon: "h-12 w-12 text-xl",
        link: "min-h-10 px-2 text-sm",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

export function Button({ className, variant, size, asChild = false, ...props }: ButtonProps) {
  const Comp = asChild ? Slot : "button";
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
export { buttonVariants };
