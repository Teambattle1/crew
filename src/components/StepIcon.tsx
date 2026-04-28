import {
  BookOpen, Video, Headphones, FileText, ClipboardCheck, GraduationCap,
  Users, Star, Award, MapPin, Wrench, Lightbulb, Mic, Camera,
  Truck, Box, Flag, Target, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  book: BookOpen,
  video: Video,
  podcast: Headphones,
  pdf: FileText,
  check: ClipboardCheck,
  hat: GraduationCap,
  team: Users,
  star: Star,
  award: Award,
  map: MapPin,
  tool: Wrench,
  idea: Lightbulb,
  mic: Mic,
  camera: Camera,
  truck: Truck,
  box: Box,
  flag: Flag,
  target: Target,
};

export const STEP_ICON_KEYS: string[] = Object.keys(ICONS);

export function StepIcon({ name, className }: { name: string | null | undefined; className?: string }) {
  const key = (name || "check").toLowerCase();
  const Icon = ICONS[key] || ClipboardCheck;
  return <Icon className={className || "w-4 h-4"} />;
}
