/**
 * Gerador de dados de teste para desenvolvimento
 * Popula o Supabase com dados de exemplo
 */

import { supabase } from "./supabase-client";
import type { Asset, FuelMeasurement } from "./types";

/**
 * Gera um ID único
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Cria ativos de teste no Supabase
 */
export async function createTestAssets(): Promise<Asset[]> {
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

  const testAssets: Asset[] = [
    {
      id: generateId(),
      clientId: member.company_id,
      name: "Caminhão Mercedes-Benz",
      code: "VEH-001",
      type: "vehicle",
      subType: "Caminhão",
      brand: "Mercedes-Benz",
      model: "Actros 2651",
      year: 2022,
      plate: "ABC-1234",
      notes: "Caminhão de carga pesada para longas distâncias",
      createdAt: Date.now(),
    },
    {
      id: generateId(),
      clientId: member.company_id,
      name: "Van Sprinter",
      code: "VEH-002",
      type: "vehicle",
      subType: "Van",
      brand: "Mercedes-Benz",
      model: "Sprinter 416",
      year: 2023,
      plate: "DEF-5678",
      notes: "Van para entregas urbanas",
      createdAt: Date.now(),
    },
    {
      id: generateId(),
      clientId: member.company_id,
      name: "Escavadeira Caterpillar",
      code: "MAQ-001",
      type: "machine",
      brand: "Caterpillar",
      model: "320D",
      year: 2021,
      serialNumber: "CAT320D2021001",
      notes: "Escavadeira hidráulica para construção civil",
      createdAt: Date.now(),
    },
  ];

  for (const asset of testAssets) {
    await supabase.from("assets").insert({
      id: asset.id,
      company_id: member.company_id,
      name: asset.name,
      code: asset.code,
      type: asset.type,
      subtype: asset.subType,
      brand: asset.brand,
      model: asset.model,
      year: asset.year,
      plate: asset.plate,
      serial_number: asset.serialNumber,
      notes: asset.notes,
      created_by: user.id,
    });
  }

  return testAssets;
}

/**
 * Cria medições de teste para um ativo
 */
export async function createTestMeasurements(assetId: string, count: number = 10): Promise<FuelMeasurement[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Usuário não autenticado");

  const measurements: FuelMeasurement[] = [];
  const now = Date.now();
  const dayInMs = 24 * 60 * 60 * 1000;

  let lastKm = 50000;

  for (let i = count - 1; i >= 0; i--) {
    const kmTraveled = 150 + Math.random() * 300;
    const liters = 80 + Math.random() * 60;
    const consumption = kmTraveled / liters;
    const usedTecfuel = Math.random() > 0.5;

    const measurement: FuelMeasurement = {
      id: generateId(),
      assetId: assetId,
      kilometers: lastKm,
      liters: parseFloat(liters.toFixed(2)),
      consumption: parseFloat(consumption.toFixed(2)),
      usedTecfuel: usedTecfuel,
      timestamp: now - i * dayInMs,
      notes: usedTecfuel ? "Abastecimento com TECFUEL" : "Abastecimento normal",
      weight: Math.random() > 0.7 ? Math.floor(15000 + Math.random() * 10000) : undefined,
      route: Math.random() > 0.6 ? (["Urbana", "Rodovia", "Mista"])[Math.floor(Math.random() * 3)] : undefined,
      weatherConditions: Math.random() > 0.5 ? (["Sol", "Chuva", "Nublado"])[Math.floor(Math.random() * 3)] : undefined,
    };

    await supabase.from("measurements").insert({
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

    measurements.push(measurement);
    lastKm += kmTraveled;
  }

  return measurements;
}

/**
 * Popula o banco com dados de teste completos
 */
export async function populateTestData(): Promise<{
  assets: number;
  measurements: number;
}> {
  try {
    const assets = await createTestAssets();
    let totalMeasurements = 0;

    for (const asset of assets) {
      const measurements = await createTestMeasurements(asset.id, 15);
      totalMeasurements += measurements.length;
    }

    return {
      assets: assets.length,
      measurements: totalMeasurements,
    };
  } catch (error) {
    console.error("Erro ao popular dados de teste:", error);
    throw error;
  }
}

/**
 * Remove todos os dados de teste da empresa do usuário
 */
export async function clearAllTestData(): Promise<void> {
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

    await supabase
      .from("measurements")
      .delete()
      .in("asset_id", supabase.from("assets").select("id").eq("company_id", member.company_id));

    await supabase.from("assets").delete().eq("company_id", member.company_id);

    console.log("Todos os dados de teste foram removidos");
  } catch (error) {
    console.error("Erro ao limpar dados de teste:", error);
    throw error;
  }
}
