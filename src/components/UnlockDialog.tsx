"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

/** A "locked" row that opens the unlock offer in a dialog (paywall at the moment of intent). */
export function UnlockDialog({ trigger, children }: { trigger: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary">{trigger}</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogTitle className="sr-only">Unlock Secret Santa</DialogTitle>
        <DialogDescription className="sr-only">One-time $5 unlock for unlimited people, exclusions and wishlists.</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
