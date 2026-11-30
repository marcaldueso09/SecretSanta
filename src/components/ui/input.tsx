import * as React from "react";
import { cn } from "@/lib/utils";

export function Input({ className, type = "text", ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      className={cn(
        "w-full min-h-12 rounded-xl border-[1.5px] border-[#d9d2c3] bg-white px-3.5 text-base placeholder:text-[#6b756f] focus-visible:border-evergreen focus-visible:outline-2 focus-visible:outline-gold disabled:opacity-60",
        className,
      )}
      {...props}
    />
  );
}
