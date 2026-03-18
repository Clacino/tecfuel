/**
 * Sistema de migração de dados do AsyncStorage local para Supabase
 * Garante que dados de teste sejam preservados ao fazer login
 */

import AsyncStorage from "@react-native-async-storage/async-storage";
import * as LocalStorage from "./storage-multi";
import * as SupabaseStorage from "./storage-supabase";
import type { Asset, FuelMeasurement } from "./types";

const MIGRATION_FLAG_KEY = "@fueltracker:migration_done";
const DEV_MODE_KEY = "@fueltracker:dev_mode";

/**
 * Ativa o modo de desenvolvimento
 * Neste modo, os dados locais não são apagados após migração
 */
export async function enableDevMode(): Promise<void> {
  await AsyncStorage.setItem(DEV_MODE_KEY, "true");
  console.log("✅ Modo de desenvolvimento ativado - dados locais serão preservados");
}

/**
 * Desativa o modo de desenvolvimento
 */
export async function disableDevMode(): Promise<void> {
  await AsyncStorage.setItem(DEV_MODE_KEY, "false");
  console.log("✅ Modo de desenvolvimento desativado - dados locais serão limpos após migração");
}

/**
 * Verifica se o modo de desenvolvimento está ativo
 */
export async function isDevMode(): Promise<boolean> {
  try {
    const mode = await AsyncStorage.getItem(DEV_MODE_KEY);
    return mode === "true";
  } catch {
    return false;
  }
}

/**
 * Alterna o modo de desenvolvimento
 */
export async function toggleDevMode(): Promise<boolean> {
  const currentMode = await isDevMode();
  if (currentMode) {
    await disableDevMode();
    return false;
  } else {
    await enableDevMode();
    return true;
  }
}

/**
 * Verifica se já foi feita a migração dos dados locais
 */
export async function hasMigrated(): Promise<boolean> {
  try {
    const flag = await AsyncStorage.getItem(MIGRATION_FLAG_KEY);
    return flag === "true";
  } catch {
    return false;
  }
}

/**
 * Marca a migração como concluída
 */
async function markMigrationDone(): Promise<void> {
  await AsyncStorage.setItem(MIGRATION_FLAG_KEY, "true");
}

/**
 * Migra todos os dados locais para o Supabase
 * Retorna o número de itens migrados
 */
export async function migrateLocalDataToSupabase(): Promise<{
  assets: number;
  measurements: number;
  success: boolean;
  error?: string;
}> {
  try {
    // Verifica se já migrou
    if (await hasMigrated()) {
      console.log("Dados já foram migrados anteriormente");
      return { assets: 0, measurements: 0, success: true };
    }

    // Carrega dados locais
    const localAssets = await LocalStorage.loadAssets();
    const localMeasurements = await LocalStorage.loadMeasurements();

    console.log(`Encontrados ${localAssets.length} ativos e ${localMeasurements.length} medições locais`);

    if (localAssets.length === 0 && localMeasurements.length === 0) {
      await markMigrationDone();
      return { assets: 0, measurements: 0, success: true };
    }

    let assetsCount = 0;
    let measurementsCount = 0;

    // Migra ativos
    for (const asset of localAssets) {
      try {
        await SupabaseStorage.addAsset(asset);
        assetsCount++;
      } catch (error) {
        console.error(`Erro ao migrar ativo ${asset.name}:`, error);
      }
    }

    // Migra medições
    for (const measurement of localMeasurements) {
      try {
        await SupabaseStorage.addMeasurement(measurement);
        measurementsCount++;
      } catch (error) {
        console.error(`Erro ao migrar medição ${measurement.id}:`, error);
      }
    }

    await markMigrationDone();

    console.log(`Migração concluída: ${assetsCount} ativos e ${measurementsCount} medições`);

    return {
      assets: assetsCount,
      measurements: measurementsCount,
      success: true,
    };
  } catch (error) {
    console.error("Erro na migração:", error);
    return {
      assets: 0,
      measurements: 0,
      success: false,
      error: error instanceof Error ? error.message : "Erro desconhecido",
    };
  }
}

/**
 * Cria backup dos dados locais antes de limpar
 */
export async function backupLocalData(): Promise<{
  assets: Asset[];
  measurements: FuelMeasurement[];
}> {
  const assets = await LocalStorage.loadAssets();
  const measurements = await LocalStorage.loadMeasurements();

  return { assets, measurements };
}

/**
 * Limpa todos os dados locais (após migração bem-sucedida)
 * Em modo de desenvolvimento, os dados são preservados
 */
export async function clearLocalData(): Promise<void> {
  try {
    // Verifica se está em modo de desenvolvimento
    const devMode = await isDevMode();

    if (devMode) {
      console.log("🔧 Modo de desenvolvimento ativo - dados locais preservados");
      return;
    }

    // Em modo produção, limpa os dados normalmente
    await Promise.all([
      LocalStorage.saveAssets([]),
      LocalStorage.saveMeasurements([]),
    ]);
    console.log("✅ Dados locais limpos após migração");
  } catch (error) {
    console.error("❌ Erro ao limpar dados locais:", error);
  }
}

/**
 * Reseta a flag de migração (útil para testes)
 */
export async function resetMigrationFlag(): Promise<void> {
  await AsyncStorage.removeItem(MIGRATION_FLAG_KEY);
  console.log("Flag de migração resetada");
}

/**
 * Verifica se há dados locais pendentes de migração
 */
export async function hasLocalData(): Promise<boolean> {
  const assets = await LocalStorage.loadAssets();
  const measurements = await LocalStorage.loadMeasurements();
  return assets.length > 0 || measurements.length > 0;
}
