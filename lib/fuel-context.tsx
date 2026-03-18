/**
 * Contexto global para gerenciar estado das medições e configurações
 */

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import type { FuelMeasurement, AppSettings } from "./types";
import {
  loadMeasurements,
  saveMeasurements,
  loadSettings,
  saveSettings as persistSettings,
  addMeasurement as persistAddMeasurement,
  updateMeasurement as persistUpdateMeasurement,
  deleteMeasurement as persistDeleteMeasurement,
} from "./storage";

interface FuelContextType {
  measurements: FuelMeasurement[];
  settings: AppSettings;
  isLoading: boolean;
  addMeasurement: (measurement: FuelMeasurement) => Promise<void>;
  updateMeasurement: (measurement: FuelMeasurement) => Promise<void>;
  deleteMeasurement: (id: string) => Promise<void>;
  updateSettings: (settings: Partial<AppSettings>) => Promise<void>;
  refreshData: () => Promise<void>;
}

const FuelContext = createContext<FuelContextType | undefined>(undefined);

export function FuelProvider({ children }: { children: React.ReactNode }) {
  const [measurements, setMeasurements] = useState<FuelMeasurement[]>([]);
  const [settings, setSettings] = useState<AppSettings>({
    useHistoricalComparison: false,
    theme: "auto",
    unit: "km/l",
  });
  const [isLoading, setIsLoading] = useState(true);

  // Carrega dados iniciais
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [loadedMeasurements, loadedSettings] = await Promise.all([loadMeasurements(), loadSettings()]);
      setMeasurements(loadedMeasurements);
      setSettings(loadedSettings);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const addMeasurement = useCallback(async (measurement: FuelMeasurement) => {
    await persistAddMeasurement(measurement);
    setMeasurements((prev) => [...prev, measurement]);
  }, []);

  const updateMeasurement = useCallback(async (measurement: FuelMeasurement) => {
    await persistUpdateMeasurement(measurement);
    setMeasurements((prev) => prev.map((m) => (m.id === measurement.id ? measurement : m)));
  }, []);

  const deleteMeasurement = useCallback(async (id: string) => {
    await persistDeleteMeasurement(id);
    setMeasurements((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const updateSettings = useCallback(async (newSettings: Partial<AppSettings>) => {
    const updated = { ...settings, ...newSettings };
    await persistSettings(updated);
    setSettings(updated);
  }, [settings]);

  const refreshData = useCallback(async () => {
    await loadData();
  }, [loadData]);

  const value: FuelContextType = {
    measurements,
    settings,
    isLoading,
    addMeasurement,
    updateMeasurement,
    deleteMeasurement,
    updateSettings,
    refreshData,
  };

  return <FuelContext.Provider value={value}>{children}</FuelContext.Provider>;
}

export function useFuel() {
  const context = useContext(FuelContext);
  if (context === undefined) {
    throw new Error("useFuel must be used within a FuelProvider");
  }
  return context;
}
