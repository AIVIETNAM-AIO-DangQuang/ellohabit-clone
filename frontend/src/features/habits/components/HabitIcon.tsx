import {
  Apple,
  Ban,
  BookOpen,
  Brain,
  Briefcase,
  Check,
  Code,
  Coffee,
  Droplets,
  Dumbbell,
  Flame,
  Footprints,
  Heart,
  Home,
  Moon,
  Music,
  PenTool,
  Sparkles,
  Sun,
  Target,
  type LucideIcon,
} from "lucide-react";

const ICON_MAP: Record<string, LucideIcon> = {
  check: Check,
  droplets: Droplets,
  "book-open": BookOpen,
  dumbbell: Dumbbell,
  footprints: Footprints,
  brain: Brain,
  heart: Heart,
  moon: Moon,
  sun: Sun,
  code: Code,
  "pen-tool": PenTool,
  music: Music,
  apple: Apple,
  coffee: Coffee,
  ban: Ban,
  briefcase: Briefcase,
  home: Home,
  sparkles: Sparkles,
  flame: Flame,
  target: Target,
};

interface HabitIconProps {
  name: string;
  className?: string;
}

export function HabitIcon({ name, className = "h-4 w-4" }: HabitIconProps) {
  const IconComponent = ICON_MAP[name] ?? Check;
  return <IconComponent className={className} aria-hidden="true" />;
}
