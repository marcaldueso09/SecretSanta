import * as React from "react";
import { cn } from "@/lib/utils";

type CardProps<T extends React.ElementType> = { as?: T } & Omit<React.ComponentPropsWithoutRef<T>, "as">;

export function Card<T extends React.ElementType = "div">({ as, className, ...props }: CardProps<T>) {
  const Comp: React.ElementType = as ?? "div";
  return (
    <Comp
      className={cn("rounded-[16px] bg-white p-5 shadow-[0_1px_0_rgb(31_77_58/0.08),0_8px_24px_-12px_rgb(31_77_58/0.18)]", className)}
      {...props}
    />
  );
}
