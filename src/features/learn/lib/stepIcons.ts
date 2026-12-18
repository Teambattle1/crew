import {
  BookOpen, Video, Headphones, FileText, ClipboardCheck, GraduationCap,
  Users, Star, Award, MapPin, Wrench, Lightbulb, Mic, Camera,
  Truck, Box, Flag, Target, type LucideIcon,
} from "lucide-react";

// Step-ikonernes string-keys (gemmes i learn_activity_steps.icon) → Lucide-ikon.
// Ligger i sin egen fil, så StepIcon.tsx kun eksporterer komponenter (Fast Refresh).
export const STEP_ICONS: Record<string, LucideIcon> = {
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

export const STEP_ICON_KEYS: string[] = Object.keys(STEP_ICONS);
