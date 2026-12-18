import { ClipboardCheck } from "lucide-react";
import { STEP_ICONS } from "../lib/stepIcons";

export function StepIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  const key = (name || "check").toLowerCase();
  const Icon = STEP_ICONS[key] || ClipboardCheck;
  return <Icon className={className || "w-4 h-4"} />;
}
