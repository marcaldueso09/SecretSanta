import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
export function ViralFooter() {
  return (
    <Card as="aside"  className="mt-12 text-center">
      <p className="font-display text-lg text-evergreen">Organizing your own gift swap?</p>
      <p className="text-sm">Make a free group in a minute. No signup for your friends.</p>
      <Button asChild variant="secondary" className="mt-3"><a href="/new?ref=participant">Make your own group</a></Button>
    </Card>
  );
}
