import {
  Moon,
  BatteryCharging,
  Hand,
  Gift,
  Sparkles,
  ShieldCheck,
  Truck,
  Zap,
  Heart,
  Clock,
  Volume2,
  Award,
  Lock,
  Package,
  Wifi,
  Palette,
  type LucideIcon,
} from "lucide-react";

export type FeaturedProductIconKey =
  | "moon"
  | "battery"
  | "hand"
  | "gift"
  | "sparkles"
  | "shield"
  | "truck"
  | "zap"
  | "heart"
  | "clock"
  | "volume"
  | "award"
  | "lock"
  | "package"
  | "wifi"
  | "palette";

export const FEATURED_PRODUCT_ICONS: { key: FeaturedProductIconKey; label: string; Icon: LucideIcon }[] = [
  { key: "moon", label: "Moon / Glow", Icon: Moon },
  { key: "battery", label: "Battery / Rechargeable", Icon: BatteryCharging },
  { key: "hand", label: "Touch / Hand", Icon: Hand },
  { key: "gift", label: "Gift", Icon: Gift },
  { key: "sparkles", label: "Sparkles", Icon: Sparkles },
  { key: "shield", label: "Shield / Safe", Icon: ShieldCheck },
  { key: "truck", label: "Shipping", Icon: Truck },
  { key: "zap", label: "Fast / Power", Icon: Zap },
  { key: "heart", label: "Heart", Icon: Heart },
  { key: "clock", label: "Clock / Time", Icon: Clock },
  { key: "volume", label: "Sound", Icon: Volume2 },
  { key: "award", label: "Award / Quality", Icon: Award },
  { key: "lock", label: "Secure", Icon: Lock },
  { key: "package", label: "Package / Box", Icon: Package },
  { key: "wifi", label: "Wireless", Icon: Wifi },
  { key: "palette", label: "Colors / Design", Icon: Palette },
];

export function getFeaturedProductIcon(key: string | null | undefined): LucideIcon {
  return FEATURED_PRODUCT_ICONS.find((i) => i.key === key)?.Icon || Sparkles;
}
