import {
  Trophy, Zap, Target, Briefcase, CircleDot, Users, Utensils,
  Navigation, Gamepad2, Hammer, Swords, Car, type LucideIcon,
} from "lucide-react";

// Mirrors CREW (CCC/App.tsx) activity → Lucide icon mapping.
export const ACTIVITY_ICONS: Record<string, LucideIcon> = {
  A1:  Trophy,     // TeamChallenge
  A2:  Zap,        // TeamLazer
  A3:  Target,     // TeamRobin
  A4:  Briefcase,  // TeamBox
  A5:  CircleDot,  // TeamConnect
  A6:  Users,      // TeamPlay
  A7:  Utensils,   // TeamTaste
  A8:  Navigation, // TeamSegway
  A9:  Gamepad2,   // TeamControl
  A10: Hammer,     // TeamConstruct
  A11: Swords,     // TeamAction
  A12: Car,        // TeamRace
};

export function ActivityIcon({
  activityId, className,
}: { activityId: string; className?: string }) {
  const Icon = ACTIVITY_ICONS[activityId] || CircleDot;
  return <Icon className={className || "w-7 h-7"} />;
}
