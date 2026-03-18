import type { Asset, FuelMeasurement } from "./types";

export type AlertType = "critical" | "warning" | "info";
export type AlertCategory = "consumption" | "maintenance" | "performance";

export interface Alert {
  id: string;
  assetId: string;
  assetName: string;
  type: AlertType;
  category: AlertCategory;
  title: string;
  description: string;
  timestamp: string;
  read: boolean;
  actionable: boolean;
}

export interface AlertSettings {
  consumptionThreshold: number; // Percentual de variação para considerar anormal (padrão: 20%)
  maintenanceInterval: number; // Intervalo de manutenção em km (padrão: 10000)
  enableConsumptionAlerts: boolean;
  enableMaintenanceAlerts: boolean;
  enablePerformanceAlerts: boolean;
}

export const DEFAULT_ALERT_SETTINGS: AlertSettings = {
  consumptionThreshold: 20,
  maintenanceInterval: 10000,
  enableConsumptionAlerts: true,
  enableMaintenanceAlerts: true,
  enablePerformanceAlerts: true,
};

/**
 * Analisa medições de um ativo e gera alertas
 */
export function analyzeAssetAlerts(
  asset: Asset,
  measurements: FuelMeasurement[],
  allMeasurements: FuelMeasurement[],
  settings: AlertSettings = DEFAULT_ALERT_SETTINGS
): Alert[] {
  const alerts: Alert[] = [];

  if (measurements.length === 0) {
    return alerts;
  }

  // 1. Alerta de consumo anormal
  if (settings.enableConsumptionAlerts) {
    const consumptionAlert = detectAbnormalConsumption(asset, measurements, settings);
    if (consumptionAlert) {
      alerts.push(consumptionAlert);
    }
  }

  // 2. Alerta de manutenção
  if (settings.enableMaintenanceAlerts) {
    const maintenanceAlert = detectMaintenanceReminder(asset, measurements, settings);
    if (maintenanceAlert) {
      alerts.push(maintenanceAlert);
    }
  }

  // 3. Alerta de performance abaixo da média
  if (settings.enablePerformanceAlerts) {
    const performanceAlert = detectBelowAveragePerformance(asset, measurements, allMeasurements, settings);
    if (performanceAlert) {
      alerts.push(performanceAlert);
    }
  }

  return alerts;
}

/**
 * Detecta consumo anormal (variação significativa nas últimas medições)
 */
function detectAbnormalConsumption(
  asset: Asset,
  measurements: FuelMeasurement[],
  settings: AlertSettings
): Alert | null {
  if (measurements.length < 5) {
    return null; // Precisa de pelo menos 5 medições para comparar
  }

  // Ordena por data (mais recente primeiro)
  const sorted = [...measurements].sort((a, b) => 
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  // Pega as 3 últimas medições
  const recentMeasurements = sorted.slice(0, 3);
  const recentAvg = recentMeasurements.reduce((sum, m) => sum + m.consumption, 0) / recentMeasurements.length;

  // Pega medições anteriores (4ª até 10ª)
  const previousMeasurements = sorted.slice(3, 10);
  if (previousMeasurements.length === 0) {
    return null;
  }

  const previousAvg = previousMeasurements.reduce((sum, m) => sum + m.consumption, 0) / previousMeasurements.length;

  // Calcula variação percentual
  const variation = ((recentAvg - previousAvg) / previousAvg) * 100;

  if (Math.abs(variation) >= settings.consumptionThreshold) {
    const isIncrease = variation > 0;
    return {
      id: `consumption-${asset.id}-${Date.now()}`,
      assetId: asset.id,
      assetName: asset.name,
      type: isIncrease ? "critical" : "warning",
      category: "consumption",
      title: `Consumo ${isIncrease ? "aumentou" : "melhorou"} significativamente`,
      description: `O consumo de ${asset.name} ${isIncrease ? "aumentou" : "diminuiu"} ${Math.abs(variation).toFixed(1)}% nas últimas medições. ${isIncrease ? "Verifique possíveis problemas mecânicos." : "Ótimo desempenho!"}`,
      timestamp: new Date().toISOString(),
      read: false,
      actionable: isIncrease,
    };
  }

  return null;
}

/**
 * Detecta necessidade de manutenção baseado em kilometragem
 */
function detectMaintenanceReminder(
  asset: Asset,
  measurements: FuelMeasurement[],
  settings: AlertSettings
): Alert | null {
  if (measurements.length === 0) {
    return null;
  }

  // Calcula kilometragem total
  const totalKm = measurements.reduce((sum, m) => sum + m.kilometers, 0);

  // Calcula quantos intervalos de manutenção já passaram
  const maintenanceCycles = Math.floor(totalKm / settings.maintenanceInterval);
  
  // Verifica se está próximo do próximo intervalo (dentro de 500 km)
  const nextMaintenance = (maintenanceCycles + 1) * settings.maintenanceInterval;
  const kmUntilMaintenance = nextMaintenance - totalKm;

  if (kmUntilMaintenance <= 500 && kmUntilMaintenance > 0) {
    return {
      id: `maintenance-${asset.id}-${Date.now()}`,
      assetId: asset.id,
      assetName: asset.name,
      type: kmUntilMaintenance <= 200 ? "warning" : "info",
      category: "maintenance",
      title: "Manutenção preventiva próxima",
      description: `${asset.name} está a ${kmUntilMaintenance.toFixed(0)} km da próxima manutenção preventiva (${nextMaintenance.toFixed(0)} km total).`,
      timestamp: new Date().toISOString(),
      read: false,
      actionable: true,
    };
  }

  // Verifica se já passou do intervalo
  if (kmUntilMaintenance < 0) {
    return {
      id: `maintenance-overdue-${asset.id}-${Date.now()}`,
      assetId: asset.id,
      assetName: asset.name,
      type: "critical",
      category: "maintenance",
      title: "Manutenção atrasada",
      description: `${asset.name} ultrapassou o intervalo de manutenção em ${Math.abs(kmUntilMaintenance).toFixed(0)} km. Agende a manutenção o quanto antes.`,
      timestamp: new Date().toISOString(),
      read: false,
      actionable: true,
    };
  }

  return null;
}

/**
 * Detecta performance abaixo da média da frota
 */
function detectBelowAveragePerformance(
  asset: Asset,
  assetMeasurements: FuelMeasurement[],
  allMeasurements: FuelMeasurement[],
  settings: AlertSettings
): Alert | null {
  if (assetMeasurements.length < 3 || allMeasurements.length < 10) {
    return null; // Precisa de dados suficientes
  }

  // Calcula média do ativo
  const assetAvg = assetMeasurements.reduce((sum, m) => sum + m.consumption, 0) / assetMeasurements.length;

  // Calcula média da frota
  const fleetAvg = allMeasurements.reduce((sum, m) => sum + m.consumption, 0) / allMeasurements.length;

  // Verifica se o ativo está 15% abaixo da média da frota
  const performanceRatio = (assetAvg / fleetAvg) * 100;

  if (performanceRatio < 85) {
    return {
      id: `performance-${asset.id}-${Date.now()}`,
      assetId: asset.id,
      assetName: asset.name,
      type: "warning",
      category: "performance",
      title: "Performance abaixo da média",
      description: `${asset.name} está com consumo ${(100 - performanceRatio).toFixed(1)}% pior que a média da frota. Considere revisão ou uso do TECFUEL.`,
      timestamp: new Date().toISOString(),
      read: false,
      actionable: true,
    };
  }

  return null;
}

/**
 * Gera todos os alertas para todos os ativos
 */
export function generateAllAlerts(
  assets: Asset[],
  measurements: FuelMeasurement[],
  settings: AlertSettings = DEFAULT_ALERT_SETTINGS
): Alert[] {
  const allAlerts: Alert[] = [];

  assets.forEach((asset) => {
    const assetMeasurements = measurements.filter((m) => m.assetId === asset.id);
    const alerts = analyzeAssetAlerts(asset, assetMeasurements, measurements, settings);
    allAlerts.push(...alerts);
  });

  // Ordena por prioridade (crítico > aviso > info) e depois por data
  return allAlerts.sort((a, b) => {
    const priorityOrder = { critical: 0, warning: 1, info: 2 };
    if (priorityOrder[a.type] !== priorityOrder[b.type]) {
      return priorityOrder[a.type] - priorityOrder[b.type];
    }
    return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
  });
}

/**
 * Conta alertas não lidos
 */
export function countUnreadAlerts(alerts: Alert[]): number {
  return alerts.filter((a) => !a.read).length;
}

/**
 * Filtra alertas por tipo
 */
export function filterAlertsByType(alerts: Alert[], type: AlertType | "all"): Alert[] {
  if (type === "all") {
    return alerts;
  }
  return alerts.filter((a) => a.type === type);
}

/**
 * Marca alerta como lido
 */
export function markAlertAsRead(alerts: Alert[], alertId: string): Alert[] {
  return alerts.map((alert) =>
    alert.id === alertId ? { ...alert, read: true } : alert
  );
}

/**
 * Marca todos os alertas como lidos
 */
export function markAllAlertsAsRead(alerts: Alert[]): Alert[] {
  return alerts.map((alert) => ({ ...alert, read: true }));
}
