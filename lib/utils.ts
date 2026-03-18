import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { AssetType } from "./types";

/**
 * Combines class names using clsx and tailwind-merge.
 * This ensures Tailwind classes are properly merged without conflicts.
 *
 * Usage:
 * ```tsx
 * cn("px-4 py-2", isActive && "bg-primary", className)
 * ```
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Translates asset type from English to Portuguese
 */
export function getAssetTypeLabel(type: AssetType): string {
  const labels: Record<AssetType, string> = {
    vehicle: "Veículo",
    machine: "Máquina",
    other: "Outro",
  };
  return labels[type] || type;
}
