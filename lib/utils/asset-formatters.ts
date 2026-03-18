/**
 * Formatting utilities for asset information
 */

import type { AssetType } from "../types";

/**
 * Translates asset type to Portuguese
 */
export function formatAssetType(type: AssetType): string {
  const translations: Record<AssetType, string> = {
    vehicle: "Veículo",
    machine: "Máquina",
    other: "Outro",
  };

  return translations[type] || type;
}

/**
 * Gets a descriptive label for an asset including type and optional subtype
 */
export function getAssetTypeLabel(type: AssetType, subType?: string): string {
  const baseType = formatAssetType(type);

  if (subType) {
    return `${baseType} - ${subType}`;
  }

  return baseType;
}

/**
 * Formats asset brand and model into a single string
 */
export function formatAssetBrandModel(brand?: string, model?: string): string {
  if (brand && model) {
    return `${brand} ${model}`;
  }

  if (brand) {
    return brand;
  }

  if (model) {
    return model;
  }

  return "N/A";
}

/**
 * Formats TECFUEL ID for display
 */
export function formatTecfuelId(tecfuelId?: string): string {
  if (!tecfuelId || tecfuelId.trim() === "") {
    return "Não cadastrado";
  }

  return tecfuelId;
}

/**
 * Formats a subtitle for asset cards with subtype and brand/model
 * Only shows information that is available
 */
export function formatAssetSubtitle(subType?: string, brand?: string, model?: string): string {
  const parts: string[] = [];

  if (subType) {
    parts.push(subType);
  }

  const brandModel = formatAssetBrandModel(brand, model);
  if (brandModel !== "N/A") {
    parts.push(brandModel);
  }

  return parts.length > 0 ? parts.join(" • ") : "Sem detalhes";
}

/**
 * Common asset subtypes in Portuguese
 */
export const ASSET_SUBTYPES = {
  vehicle: [
    "Caminhão",
    "Ônibus",
    "Van",
    "Pickup",
    "Carro",
    "Motocicleta",
    "Outros",
  ],
  machine: [
    "Empilhadeira",
    "Escavadeira",
    "Retroescavadeira",
    "Pá Carregadeira",
    "Trator",
    "Guindaste",
    "Compressor",
    "Gerador",
    "Outros",
  ],
  other: ["Outros"],
} as const;
