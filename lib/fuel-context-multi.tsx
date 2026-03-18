/**
 * Contexto global para gerenciar estado multi-ativo
 * Usa Supabase para persistência na nuvem quando disponível
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { Client, Asset, FuelMeasurement, AppSettings } from "./types";
import { supabase } from "./supabase-client";
import * as SupabaseStorage from "./storage-supabase";
import * as LocalStorage from "./storage-multi";
import { migrateLocalDataToSupabase, hasLocalData } from "./data-migration";
import { SupabaseCache, type SyncStatus } from "./supabase-cache";

interface FuelContextType {
  // Client
  client: Client | null;
  isAuthenticated: boolean;
  login: (client: Client) => Promise<void>;
  logout: () => Promise<void>;

  // Assets
  assets: Asset[];
  selectedAssetId: string | null;
  selectedAsset: Asset | null;
  selectAsset: (assetId: string | null) => Promise<void>;
  addAsset: (asset: Asset) => Promise<void>;
  updateAsset: (asset: Asset) => Promise<void>;
  deleteAsset: (id: string) => Promise<void>;

  // Measurements
  measurements: FuelMeasurement[];
  selectedAssetMeasurements: FuelMeasurement[];
  addMeasurement: (measurement: FuelMeasurement) => Promise<void>;
  updateMeasurement: (measurement: FuelMeasurement) => Promise<void>;
  deleteMeasurement: (id: string) => Promise<void>;

  // Settings
  settings: AppSettings;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;

  // Loading & Sync
  isLoading: boolean;
  refreshData: () => Promise<void>;
  useSupabase: boolean;
  syncStatus: SyncStatus;
  lastSyncTime: number | null;
  forceSyncToSupabase: () => Promise<void>;
}

const FuelContext = createContext<FuelContextType | undefined>(undefined);

export function FuelProvider({ children }: { children: React.ReactNode }) {
  console.log('🔧 [FuelProvider] Inicializando provider...');

  const [client, setClient] = useState<Client | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null);
  const [measurements, setMeasurements] = useState<FuelMeasurement[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    useHistoricalComparison: false,
    theme: "auto",
    unit: "km/l",
  });
  const [isLoading, setIsLoading] = useState(true);
  const [useSupabase, setUseSupabase] = useState(false);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('offline');
  const [lastSyncTime, setLastSyncTime] = useState<number | null>(null);

  console.log('📊 [FuelProvider] Estado atual:', {
    isLoading,
    assetsCount: assets.length,
    measurementsCount: measurements.length,
    hasClient: !!client,
    useSupabase
  });

  const checkSupabaseAuth = useCallback(async () => {
    try {
      console.log('🔐 [checkSupabaseAuth] Verificando autenticação Supabase...');

      const timeoutPromise = new Promise<boolean>((resolve) => {
        setTimeout(() => {
          console.log('⏱️ [checkSupabaseAuth] Timeout atingido, usando modo offline');
          resolve(false);
        }, 2000);
      });

      const authPromise = supabase.auth.getUser().then(({ data: { user } }) => {
        console.log('✅ [checkSupabaseAuth] Resposta recebida:', { hasUser: !!user });
        return !!user;
      });

      const result = await Promise.race([authPromise, timeoutPromise]);
      console.log('🎯 [checkSupabaseAuth] Resultado final:', result);
      return result;
    } catch (error) {
      console.log('❌ [checkSupabaseAuth] Erro capturado, usando modo offline:', error);
      return false;
    }
  }, []);

  const loadData = useCallback(async () => {
    console.log('🔄 [FuelProvider] Iniciando loadData...');
    setIsLoading(true);

    try {
      // Carregar dados locais PRIMEIRO para exibição rápida
      const [loadedClient, loadedAssets, loadedMeasurements, loadedSettings, loadedSelectedAssetId] =
        await Promise.all([
          LocalStorage.loadClient(),
          LocalStorage.loadAssets(),
          LocalStorage.loadMeasurements(),
          LocalStorage.loadSettings(),
          LocalStorage.loadSelectedAssetId(),
        ]);

      console.log('📥 [FuelProvider] Dados locais carregados:', {
        hasClient: !!loadedClient,
        assetsCount: loadedAssets.length,
        measurementsCount: loadedMeasurements.length
      });

      setClient(loadedClient);
      setAssets(loadedAssets);
      setMeasurements(loadedMeasurements);
      setSettings(loadedSettings);
      setSelectedAssetId(loadedSelectedAssetId);

      // Verificar Supabase em background (não bloqueia UI)
      const hasSupabaseAuth = await checkSupabaseAuth();
      setUseSupabase(hasSupabaseAuth);

      if (hasSupabaseAuth) {
        console.log("✅ [FuelProvider] Supabase disponível, verificando migração...");
        setSyncStatus('syncing');

        // Sincronizar em background sem bloquear
        Promise.resolve().then(async () => {
          try {
            // Verificar se há dados locais pendentes de migração
            const needsMigration = await hasLocalData();

            if (needsMigration) {
              console.log("🔄 [FuelProvider] Dados locais detectados, iniciando migração...");
              const migrationResult = await migrateLocalDataToSupabase();
              console.log("✅ [FuelProvider] Migração concluída:", migrationResult);
            }

            const [supabaseAssets, supabaseMeasurements, supabaseSettings] = await Promise.all([
              SupabaseStorage.loadAssets(),
              SupabaseStorage.loadMeasurements(),
              SupabaseStorage.loadSettings(),
            ]);

            setAssets(supabaseAssets);
            setMeasurements(supabaseMeasurements);
            setSettings(supabaseSettings);
            setSyncStatus('online');
            setLastSyncTime(Date.now());

            console.log("✅ [FuelProvider] Sincronização com Supabase concluída");
          } catch (syncError) {
            console.error("❌ [FuelProvider] Erro na sincronização background:", syncError);
            setSyncStatus('offline');
          }
        });
      } else {
        console.log("📦 [FuelProvider] Modo offline (sem Supabase)");
        setSyncStatus('offline');
      }
    } catch (error) {
      console.error("❌ [FuelProvider] Erro ao carregar dados:", error);
      setSyncStatus('error');

      // Garantir que temos pelo menos dados vazios
      setClient(null);
      setAssets([]);
      setMeasurements([]);
      setSettings({ unit: "km/l", theme: "auto", useHistoricalComparison: false });
      setSelectedAssetId(null);
    } finally {
      console.log('✅ [FuelProvider] Loading finalizado, setIsLoading(false)');
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    let mounted = true;
    if (mounted) {
      loadData();
    }
    return () => { mounted = false; };
  }, []);

  const login = useCallback(async (newClient: Client) => {
    await LocalStorage.saveClient(newClient);
    setClient(newClient);
  }, []);

  const logout = useCallback(async () => {
    await LocalStorage.clearClient();
    setClient(null);
    setSelectedAssetId(null);
    await LocalStorage.saveSelectedAssetId(null);
  }, []);

  const selectAsset = useCallback(async (assetId: string | null) => {
    setSelectedAssetId(assetId);
    await LocalStorage.saveSelectedAssetId(assetId);
  }, []);

  const addAsset = useCallback(
    async (asset: Asset) => {
      if (useSupabase) {
        await SupabaseStorage.addAsset(asset);
        // Atualizar cache local para manter sincronização
        const updatedAssets = [...assets, asset];
        await SupabaseCache.setAssets(updatedAssets);
      } else {
        await LocalStorage.addAsset(asset);
      }
      setAssets((prev) => [...prev, asset]);
    },
    [useSupabase, assets]
  );

  const updateAsset = useCallback(
    async (asset: Asset) => {
      if (useSupabase) {
        await SupabaseStorage.updateAsset(asset);
        // Atualizar cache local para manter sincronização
        const updatedAssets = assets.map((a) => (a.id === asset.id ? asset : a));
        await SupabaseCache.setAssets(updatedAssets);
      } else {
        await LocalStorage.updateAsset(asset);
      }
      setAssets((prev) => prev.map((a) => (a.id === asset.id ? asset : a)));
    },
    [useSupabase, assets]
  );

  const deleteAsset = useCallback(
    async (id: string) => {
      if (useSupabase) {
        await SupabaseStorage.deleteAsset(id);
        // Atualizar cache local para manter sincronização
        const updatedAssets = assets.filter((a) => a.id !== id);
        const updatedMeasurements = measurements.filter((m) => m.assetId !== id);
        await SupabaseCache.setAssets(updatedAssets);
        await SupabaseCache.setMeasurements(updatedMeasurements);
      } else {
        await LocalStorage.deleteAsset(id);
      }
      setAssets((prev) => prev.filter((a) => a.id !== id));
      setMeasurements((prev) => prev.filter((m) => m.assetId !== id));
      if (selectedAssetId === id) {
        setSelectedAssetId(null);
        await LocalStorage.saveSelectedAssetId(null);
      }
    },
    [useSupabase, selectedAssetId, assets, measurements]
  );

  const addMeasurement = useCallback(
    async (measurement: FuelMeasurement) => {
      if (useSupabase) {
        await SupabaseStorage.addMeasurement(measurement);
        // Atualizar cache local para manter sincronização
        const updatedMeasurements = [...measurements, measurement];
        await SupabaseCache.setMeasurements(updatedMeasurements);
      } else {
        await LocalStorage.addMeasurement(measurement);
      }
      setMeasurements((prev) => [...prev, measurement]);
    },
    [useSupabase, measurements]
  );

  const updateMeasurement = useCallback(
    async (measurement: FuelMeasurement) => {
      if (useSupabase) {
        await SupabaseStorage.updateMeasurement(measurement);
        // Atualizar cache local para manter sincronização
        const updatedMeasurements = measurements.map((m) => (m.id === measurement.id ? measurement : m));
        await SupabaseCache.setMeasurements(updatedMeasurements);
      } else {
        await LocalStorage.updateMeasurement(measurement);
      }
      setMeasurements((prev) => prev.map((m) => (m.id === measurement.id ? measurement : m)));
    },
    [useSupabase, measurements]
  );

  const deleteMeasurement = useCallback(
    async (id: string) => {
      if (useSupabase) {
        await SupabaseStorage.deleteMeasurement(id);
        // Atualizar cache local para manter sincronização
        const updatedMeasurements = measurements.filter((m) => m.id !== id);
        await SupabaseCache.setMeasurements(updatedMeasurements);
      } else {
        await LocalStorage.deleteMeasurement(id);
      }
      setMeasurements((prev) => prev.filter((m) => m.id !== id));
    },
    [useSupabase, measurements]
  );

  const updateSettings = useCallback(
    async (newSettings: Partial<AppSettings>) => {
      const updated = { ...settings, ...newSettings };
      if (useSupabase) {
        await SupabaseStorage.saveSettings(updated);
      } else {
        await LocalStorage.saveSettings(updated);
      }
      setSettings(updated);
    },
    [settings, useSupabase]
  );

  const refreshData = useCallback(async () => {
    await loadData();
  }, [loadData]);

  const forceSyncToSupabase = useCallback(async () => {
    if (!useSupabase) {
      console.warn('⚠️ [forceSyncToSupabase] Supabase não está habilitado');
      return;
    }

    try {
      console.log('🔄 [forceSyncToSupabase] Iniciando sincronização forçada...');
      setSyncStatus('syncing');

      const localAssets = await LocalStorage.loadAssets();
      const localMeasurements = await LocalStorage.loadMeasurements();

      const supabaseAssets = await SupabaseStorage.loadAssets();
      const supabaseMeasurements = await SupabaseStorage.loadMeasurements();

      const mergedAssets = await SupabaseCache.mergeAssets(supabaseAssets, localAssets);
      const mergedMeasurements = await SupabaseCache.mergeMeasurements(
        supabaseMeasurements,
        localMeasurements
      );

      for (const asset of mergedAssets) {
        const existsInSupabase = supabaseAssets.some((a) => a.id === asset.id);
        if (existsInSupabase) {
          await SupabaseStorage.updateAsset(asset);
        } else {
          await SupabaseStorage.addAsset(asset);
        }
      }

      for (const measurement of mergedMeasurements) {
        const existsInSupabase = supabaseMeasurements.some((m) => m.id === measurement.id);
        if (existsInSupabase) {
          await SupabaseStorage.updateMeasurement(measurement);
        } else {
          await SupabaseStorage.addMeasurement(measurement);
        }
      }

      await Promise.all([
        SupabaseCache.setAssets(mergedAssets),
        SupabaseCache.setMeasurements(mergedMeasurements),
      ]);

      setAssets(mergedAssets);
      setMeasurements(mergedMeasurements);
      setSyncStatus('online');
      setLastSyncTime(Date.now());
      await SupabaseCache.updateSyncStatus('online');

      console.log('✅ [forceSyncToSupabase] Sincronização concluída com sucesso');
    } catch (error) {
      console.error('❌ [forceSyncToSupabase] Erro ao sincronizar:', error);
      setSyncStatus('error');
      await SupabaseCache.updateSyncStatus('error', String(error));
      throw error;
    }
  }, [useSupabase]);

  const isAuthenticated = client !== null;
  const selectedAsset = selectedAssetId ? assets.find((a) => a.id === selectedAssetId) || null : null;
  const selectedAssetMeasurements = selectedAssetId
    ? measurements.filter((m) => m.assetId === selectedAssetId)
    : [];

  const value: FuelContextType = {
    client,
    isAuthenticated,
    login,
    logout,
    assets,
    selectedAssetId,
    selectedAsset,
    selectAsset,
    addAsset,
    updateAsset,
    deleteAsset,
    measurements,
    selectedAssetMeasurements,
    addMeasurement,
    updateMeasurement,
    deleteMeasurement,
    settings,
    updateSettings,
    isLoading,
    refreshData,
    useSupabase,
    syncStatus,
    lastSyncTime,
    forceSyncToSupabase,
  };

  console.log('🎁 [FuelProvider] Renderizando provider com value:', {
    isLoading,
    assetsCount: assets.length,
    measurementsCount: measurements.length,
    hasClient: !!client
  });

  return <FuelContext.Provider value={value}>{children}</FuelContext.Provider>;
}

export function useFuelMulti() {
  const context = useContext(FuelContext);
  console.log('🔗 [useFuelMulti] Hook chamado, context:', {
    hasContext: !!context,
    isLoading: context?.isLoading,
    assetsCount: context?.assets?.length
  });
  if (context === undefined) {
    console.error('❌ [useFuelMulti] ERRO: Contexto undefined! Provider não encontrado!');
    throw new Error("useFuelMulti must be used within a FuelProvider");
  }
  return context;
}
