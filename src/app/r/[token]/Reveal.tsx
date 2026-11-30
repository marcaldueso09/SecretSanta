"use client";
import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function Reveal({ targetName, seenAction }: { targetName: string; seenAction: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <Button className="h-40 w-full text-xl" onClick={() => { setOpen(true); void seenAction(); }}>
        Tap to reveal
      </Button>
    );
  return (
    <Card  className="flip border-2 border-gold py-10 text-center">
      <p className="font-display text-4xl font-bold text-evergreen">{targetName}</p>
      <p className="mt-2 text-sm">Keep it secret 🤫</p>
    </Card>
  );
}
