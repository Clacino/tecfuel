/**
 * Módulo de persistência de dados usando Supabase
 * Este módulo substitui o AsyncStorage por persistência na nuvem
 */

import { supabase } from "./supabase-client";
import type { Asset, FuelMeasurement, AppSettings } from "./types";

/**
 * Configurações padrão do aplicativo
 */
const DEFAULT_SETTINGS: AppSettings = {
  useHistoricalComparison: false,
  theme: "auto",
  unit: "km/l",
};

// ============================================================================
// ASSETS
// ============================================================================

/**
 * Carrega todos os ativos da empresa do usuário logado
 */
export async function loadAssets(): Promise<Asset[]> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const { data: member } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!member) return [];

    const { data } = await supabase
      .from("assets")
      .select("*")
      .eq("company_id", member.company_id)
      .order("created_at", { ascending: false });

    if (!data) return [];

    return data.map((asset) => ({
      id: asset.id,
      clientId: asset.company_id,
      name: asset.name,
      code: asset.code,
      tecfuelId: asset.tecfuel_id || undefined,
      type: asset.type as "vehicle" | "machine" | "other",
      subType: asset.subtype || undefined,
      brand: asset.brand || undefined,
      model: asset.model || undefined,
      year: asset.year || undefined,
      plate: asset.plate || undefined,
      serialNumber: asset.serial_number || undefined,
      notes: asset.notes || undefined,
      createdAt: new Date(asset.created_at).getTime(),
    }));
  } catch (error) {
    console.error("Erro ao carregar ativos:", error);
    return [];
  }
}

/**
 * Adiciona um novo ativo
 */
export async function addAsset(asset: Asset): Promise<void> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const { data: member } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!member) throw new Error("Usuário não pertence a nenhuma empresa");

    const { error } = await supabase.from("assets").insert({
      id: asset.id,
      company_id: member.company_id,
      name: asset.name,
      code: asset.code,
      tecfuel_id: asset.tecfuelId,
      type: asset.type,
      brand: asset.brand,
      model: asset.model,
      year: asset.year,
      plate: asset.plate,
      serial_number: asset.serialNumber,
      notes: asset.notes,
      created_by: user.id,
    });

    if (error) throw error;
  } catch (error) {
    console.error("Erro ao adicionar ativo:", error);
    throw error;
  }
}

/**
 * Atualiza um ativo existente
 */
export async function updateAsset(updatedAsset: Asset): Promise<void> {
  try {
    const { error } = await supabase
      .from("assets")
      .update({
        name: updatedAsset.name,
        code: updatedAsset.code,
        tecfuel_id: updatedAsset.tecfuelId,
        type: updatedAsset.type,
        brand: updatedAsset.brand,
        model: updatedAsset.model,
        year: updatedAsset.year,
        plate: updatedAsset.plate,
        serial_number: updatedAsset.serialNumber,
        notes: updatedAsset.notes,
        updated_at: new Date().toISOString(),
      })
      .eq("id", updatedAsset.id);

    if (error) throw error;
  } catch (error) {
    console.error("Erro ao atualizar ativo:", error);
    throw error;
  }
}

/**
 * Remove um ativo
 */
export async function deleteAsset(id: string): Promise<void> {
  try {
    const { error } = await supabase.from("assets").delete().eq("id", id);
    if (error) throw error;
  } catch (error) {
    console.error("Erro ao deletar ativo:", error);
    throw error;
  }
}

/**
 * Busca um ativo por ID
 */
export async function getAssetById(id: string): Promise<Asset | null> {
  try {
    const { data } = await supabase
      .from("assets")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (!data) return null;

    return {
      id: data.id,
      clientId: data.company_id,
      name: data.name,
      code: data.code,
      type: data.type as "vehicle" | "machine" | "other",
      subType: data.subtype || undefined,
      brand: data.brand || undefined,
      model: data.model || undefined,
      year: data.year || undefined,
      plate: data.plate || undefined,
      serialNumber: data.serial_number || undefined,
      notes: data.notes || undefined,
      createdAt: new Date(data.created_at).getTime(),
    };
  } catch (error) {
    console.error("Erro ao buscar ativo:", error);
    return null;
  }
}

/**
 * Verifica se um código de ativo já existe
 */
export async function assetCodeExists(code: string, excludeId?: string): Promise<boolean> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return false;

    const { data: member } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!member) return false;

    let query = supabase
      .from("assets")
      .select("id")
      .eq("company_id", member.company_id)
      .eq("code", code);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data } = await query.maybeSingle();
    return !!data;
  } catch (error) {
    console.error("Erro ao verificar código:", error);
    return false;
  }
}

// ============================================================================
// MEASUREMENTS
// ============================================================================

/**
 * Carrega todas as medições dos ativos da empresa
 */
export async function loadMeasurements(): Promise<FuelMeasurement[]> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return [];

    const { data: member } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!member) return [];

    const { data } = await supabase
      .from("measurements")
      .select("*, assets!inner(company_id)")
      .eq("assets.company_id", member.company_id)
      .order("timestamp", { ascending: false });

    if (!data) return [];

    return data.map((measurement) => ({
      id: measurement.id,
      assetId: measurement.asset_id,
      kilometers: measurement.kilometers,
      liters: measurement.liters,
      consumption: measurement.consumption,
      usedTecfuel: measurement.used_tecfuel,
      timestamp: new Date(measurement.timestamp).getTime(),
      notes: measurement.notes || undefined,
      weight: measurement.weight || undefined,
      route: measurement.route || undefined,
      weatherConditions: measurement.weather_conditions || undefined,
    }));
  } catch (error) {
    console.error("Erro ao carregar medições:", error);
    return [];
  }
}

/**
 * Adiciona uma nova medição
 */
export async function addMeasurement(measurement: FuelMeasurement): Promise<void> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const { error } = await supabase.from("measurements").insert({
      id: measurement.id,
      asset_id: measurement.assetId,
      kilometers: measurement.kilometers,
      liters: measurement.liters,
      consumption: measurement.consumption,
      used_tecfuel: measurement.usedTecfuel,
      timestamp: new Date(measurement.timestamp).toISOString(),
      notes: measurement.notes,
      weight: measurement.weight,
      route: measurement.route,
      weather_conditions: measurement.weatherConditions,
      created_by: user.id,
    });

    if (error) throw error;
  } catch (error) {
    console.error("Erro ao adicionar medição:", error);
    throw error;
  }
}

/**
 * Atualiza uma medição existente
 */
export async function updateMeasurement(updatedMeasurement: FuelMeasurement): Promise<void> {
  try {
    const { error } = await supabase
      .from("measurements")
      .update({
        kilometers: updatedMeasurement.kilometers,
        liters: updatedMeasurement.liters,
        consumption: updatedMeasurement.consumption,
        used_tecfuel: updatedMeasurement.usedTecfuel,
        timestamp: new Date(updatedMeasurement.timestamp).toISOString(),
        notes: updatedMeasurement.notes,
        weight: updatedMeasurement.weight,
        route: updatedMeasurement.route,
        weather_conditions: updatedMeasurement.weatherConditions,
      })
      .eq("id", updatedMeasurement.id);

    if (error) throw error;
  } catch (error) {
    console.error("Erro ao atualizar medição:", error);
    throw error;
  }
}

/**
 * Remove uma medição
 */
export async function deleteMeasurement(id: string): Promise<void> {
  try {
    const { error } = await supabase.from("measurements").delete().eq("id", id);
    if (error) throw error;
  } catch (error) {
    console.error("Erro ao deletar medição:", error);
    throw error;
  }
}

/**
 * Carrega medições de um ativo específico
 */
export async function loadMeasurementsByAsset(assetId: string): Promise<FuelMeasurement[]> {
  try {
    const { data } = await supabase
      .from("measurements")
      .select("*")
      .eq("asset_id", assetId)
      .order("timestamp", { ascending: false });

    if (!data) return [];

    return data.map((measurement) => ({
      id: measurement.id,
      assetId: measurement.asset_id,
      kilometers: measurement.kilometers,
      liters: measurement.liters,
      consumption: measurement.consumption,
      usedTecfuel: measurement.used_tecfuel,
      timestamp: new Date(measurement.timestamp).getTime(),
      notes: measurement.notes || undefined,
      weight: measurement.weight || undefined,
      route: measurement.route || undefined,
      weatherConditions: measurement.weather_conditions || undefined,
    }));
  } catch (error) {
    console.error("Erro ao carregar medições do ativo:", error);
    return [];
  }
}

// ============================================================================
// SETTINGS
// ============================================================================

/**
 * Carrega as configurações da empresa
 */
export async function loadSettings(): Promise<AppSettings> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return DEFAULT_SETTINGS;

    const { data: member } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!member) return DEFAULT_SETTINGS;

    const { data } = await supabase
      .from("settings")
      .select("*")
      .eq("company_id", member.company_id)
      .maybeSingle();

    if (!data) return DEFAULT_SETTINGS;

    return {
      historicalAverage: data.historical_average || undefined,
      useHistoricalComparison: data.use_historical_comparison,
      theme: "auto",
      unit: data.unit as "km/l" | "l/100km",
    };
  } catch (error) {
    console.error("Erro ao carregar configurações:", error);
    return DEFAULT_SETTINGS;
  }
}

/**
 * Salva as configurações da empresa
 */
export async function saveSettings(settings: AppSettings): Promise<void> {
  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const { data: member } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!member) throw new Error("Usuário não pertence a nenhuma empresa");

    const { data: existingSettings } = await supabase
      .from("settings")
      .select("id")
      .eq("company_id", member.company_id)
      .maybeSingle();

    if (existingSettings) {
      const { error } = await supabase
        .from("settings")
        .update({
          historical_average: settings.historicalAverage,
          use_historical_comparison: settings.useHistoricalComparison,
          unit: settings.unit,
          updated_at: new Date().toISOString(),
        })
        .eq("company_id", member.company_id);

      if (error) throw error;
    } else {
      const { error } = await supabase.from("settings").insert({
        company_id: member.company_id,
        historical_average: settings.historicalAverage,
        use_historical_comparison: settings.useHistoricalComparison,
        unit: settings.unit,
      });

      if (error) throw error;
    }
  } catch (error) {
    console.error("Erro ao salvar configurações:", error);
    throw error;
  }
}

// ============================================================================
// EXPORT
// ============================================================================

/**
 * Exporta todas as medições em formato CSV
 */
export function exportToCSV(measurements: FuelMeasurement[], assets: Asset[]): string {
  const assetMap = new Map(assets.map((a) => [a.id, a]));

  const headers = [
    "Ativo",
    "Código",
    "Data/Hora",
    "Kilometragem (km)",
    "Litros (L)",
    "Consumo (km/l)",
    "TECFUEL",
    "Observações",
  ];

  const rows = measurements.map((m) => {
    const asset = assetMap.get(m.assetId);
    return [
      asset?.name || "Desconhecido",
      asset?.code || "",
      new Date(m.timestamp).toLocaleString("pt-BR"),
      m.kilometers.toString(),
      m.liters.toFixed(2),
      m.consumption.toFixed(2),
      m.usedTecfuel ? "Sim" : "Não",
      m.notes || "",
    ];
  });

  const csvContent = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");

  return csvContent;
}
