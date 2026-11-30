"use client";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";

export function Submit({ children, className, variant }: { children: React.ReactNode; className?: string; variant?: "default" | "secondary" }) {
  const { pending } = useFormStatus();
  return <Button type="submit" variant={variant} disabled={pending} className={className}>{pending ? "One moment…" : children}</Button>;
}
