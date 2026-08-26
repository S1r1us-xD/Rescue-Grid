import { LifeBuoy, Stethoscope, UtensilsCrossed, Droplets, Home, HelpCircle } from "lucide-react";
import { RequestType } from "../types";

export const TYPE_ICON: Record<RequestType, typeof LifeBuoy> = {
  rescue: LifeBuoy,
  medical: Stethoscope,
  food: UtensilsCrossed,
  water: Droplets,
  shelter: Home,
  other: HelpCircle,
};

export const TYPE_LABEL: Record<RequestType, string> = {
  rescue: "Rescue",
  medical: "Medical",
  food: "Food",
  water: "Water",
  shelter: "Shelter",
  other: "Other",
};

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
