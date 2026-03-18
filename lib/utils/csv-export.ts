/**
 * Utilities for exporting data to CSV format
 */

import type { FuelMeasurement, Asset } from "../types";

/**
 * Converts measurements data to CSV format
 */
export function measurementsToCSV(
  measurements: FuelMeasurement[],
  assets: Asset[]
): string {
  // Create header
  const headers = [
    "Data",
    "Ativo",
    "Código",
    "Km Rodados",
    "Litros",
    "Consumo (km/l)",
    "TECFUEL",
    "Peso",
    "Rota",
    "Clima",
    "Observações",
  ];

  // Create asset lookup map for faster access
  const assetMap = new Map(assets.map((a) => [a.id, a]));

  // Convert measurements to rows
  const rows = measurements.map((m) => {
    const asset = assetMap.get(m.assetId);
    const date = new Date(m.timestamp).toLocaleDateString("pt-BR");

    return [
      date,
      asset?.name || "N/A",
      asset?.code || "N/A",
      m.kilometers.toString(),
      m.liters.toFixed(2),
      m.consumption.toFixed(2),
      m.usedTecfuel ? "Sim" : "Não",
      m.weight || "",
      m.route || "",
      m.weatherConditions || "",
      m.notes || "",
    ];
  });

  // Combine headers and rows
  const allRows = [headers, ...rows];

  // Convert to CSV string
  return allRows.map((row) => row.map(escapeCSVValue).join(",")).join("\n");
}

/**
 * Converts assets data to CSV format
 */
export function assetsToCSV(assets: Asset[]): string {
  // Create header
  const headers = [
    "Código",
    "Nome",
    "Tipo",
    "Subtipo",
    "Marca",
    "Modelo",
    "Ano",
    "Placa",
    "Número de Série",
    "Unidade Customizada",
    "Observações",
    "Data de Criação",
  ];

  // Convert assets to rows
  const rows = assets.map((a) => {
    const createdAt = new Date(a.createdAt).toLocaleDateString("pt-BR");

    return [
      a.code,
      a.name,
      a.type,
      a.subType || "",
      a.brand || "",
      a.model || "",
      a.year?.toString() || "",
      a.plate || "",
      a.serialNumber || "",
      a.customUnit || "",
      a.notes || "",
      createdAt,
    ];
  });

  // Combine headers and rows
  const allRows = [headers, ...rows];

  // Convert to CSV string
  return allRows.map((row) => row.map(escapeCSVValue).join(",")).join("\n");
}

/**
 * Escapes special characters in CSV values
 */
function escapeCSVValue(value: string): string {
  // If value contains comma, newline, or quotes, wrap in quotes and escape internal quotes
  if (value.includes(",") || value.includes("\n") || value.includes('"')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

/**
 * Creates a data URI for CSV download
 */
export function createCSVDataUri(csvContent: string): string {
  const BOM = "\uFEFF"; // UTF-8 BOM for Excel compatibility
  return `data:text/csv;charset=utf-8,${encodeURIComponent(BOM + csvContent)}`;
}

/**
 * Generates a filename for CSV export with timestamp
 */
export function generateCSVFilename(prefix: string): string {
  const date = new Date();
  const timestamp = date.toISOString().split("T")[0];
  return `${prefix}_${timestamp}.csv`;
}
