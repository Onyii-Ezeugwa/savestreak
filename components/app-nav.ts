import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  Flag,
  GraduationCap,
  Landmark,
  MapPin,
  Medal,
  Receipt,
  ScrollText,
  Trophy,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";

export interface AppNavLink {
  href: string;
  label: string;
  icon: LucideIcon;
}

export interface AppNavGroup {
  label: string;
  links: AppNavLink[];
}

export const APP_NAV: AppNavGroup[] = [
  {
    label: "Money",
    links: [
      { href: "/connect-bank", label: "Connect bank", icon: Landmark },
      { href: "/overview", label: "Overview", icon: Wallet },
      { href: "/transactions", label: "Transactions", icon: ArrowLeftRight },
      { href: "/expenses", label: "Receipts", icon: Receipt },
    ],
  },
  {
    label: "Habits",
    links: [
      { href: "/summaries", label: "Weekly summary", icon: ScrollText },
      { href: "/challenges", label: "Challenges", icon: Flag },
      { href: "/achievements", label: "Achievements", icon: Trophy },
      { href: "/reminders", label: "Reminders", icon: Bell },
    ],
  },
  {
    label: "Learning",
    links: [
      { href: "/lessons", label: "Lesson", icon: BookOpen },
      { href: "/learning", label: "Progress", icon: GraduationCap },
    ],
  },
  {
    label: "Community",
    links: [
      { href: "/partners", label: "Partners", icon: Users },
      { href: "/leaderboard", label: "Leaderboard", icon: Medal },
      { href: "/community", label: "Regions", icon: MapPin },
    ],
  },
];
