import { useNavigate } from "@tanstack/react-router";
import { Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/context/DemoContext";

export function TryDemoButton() {
  const { startDemo } = useDemo();
  const navigate = useNavigate();
  return <div className="mt-5 border-t pt-5 text-center">
    <Button type="button" variant="outline" size="lg" className="w-full" onClick={() => {
      startDemo();
      void navigate({ to: "/today" });
    }}><Play className="size-4" aria-hidden /> Try Demo Mode</Button>
    <p className="mt-2 text-xs text-muted-foreground">Explore sample habits. No account needed.</p>
  </div>;
}