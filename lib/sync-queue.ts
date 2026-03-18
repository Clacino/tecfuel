import AsyncStorage from "@react-native-async-storage/async-storage";
import type { Asset, FuelMeasurement } from "./types";
import { safeJsonParse, safeJsonStringify } from "./safe-json";

export type OperationType = "create_asset" | "update_asset" | "delete_asset" | "create_measurement" | "update_measurement" | "delete_measurement";

export interface PendingOperation {
  id: string;
  type: OperationType;
  data: any;
  timestamp: string;
  retryCount: number;
  lastError?: string;
}

const SYNC_QUEUE_KEY = "@FuelTracker:syncQueue";
const MAX_RETRY_COUNT = 5;
const MAX_QUEUE_SIZE = 1000;

/**
 * Adiciona uma operação à fila de sincronização
 */
export async function addToSyncQueue(
  type: OperationType,
  data: any
): Promise<void> {
  const queue = await getSyncQueue();

  if (queue.length >= MAX_QUEUE_SIZE) {
    console.warn(`Fila de sincronização atingiu o limite de ${MAX_QUEUE_SIZE} operações. Removendo operações mais antigas.`);
    queue.shift();
  }

  const operation: PendingOperation = {
    id: `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    type,
    data,
    timestamp: new Date().toISOString(),
    retryCount: 0,
  };

  queue.push(operation);
  await saveSyncQueue(queue);
}

/**
 * Obtém a fila de sincronização
 */
export async function getSyncQueue(): Promise<PendingOperation[]> {
  try {
    const queueJson = await AsyncStorage.getItem(SYNC_QUEUE_KEY);
    return safeJsonParse(queueJson, [] as PendingOperation[]);
  } catch (error) {
    console.error("Erro ao carregar fila de sincronização:", error);
    return [];
  }
}

/**
 * Salva a fila de sincronização
 */
async function saveSyncQueue(queue: PendingOperation[]): Promise<void> {
  try {
    const json = safeJsonStringify(queue, '[]');
    await AsyncStorage.setItem(SYNC_QUEUE_KEY, json);
  } catch (error) {
    console.error("Erro ao salvar fila de sincronização:", error);
  }
}

/**
 * Remove uma operação da fila
 */
export async function removeFromSyncQueue(operationId: string): Promise<void> {
  const queue = await getSyncQueue();
  const updatedQueue = queue.filter((op) => op.id !== operationId);
  await saveSyncQueue(updatedQueue);
}

/**
 * Atualiza o contador de retry de uma operação
 */
export async function incrementRetryCount(
  operationId: string,
  error?: string
): Promise<void> {
  const queue = await getSyncQueue();
  const updatedQueue = queue.map((op) => {
    if (op.id === operationId) {
      return {
        ...op,
        retryCount: op.retryCount + 1,
        lastError: error,
      };
    }
    return op;
  });
  await saveSyncQueue(updatedQueue);
}

/**
 * Remove operações que excederam o limite de retry
 */
export async function cleanFailedOperations(): Promise<number> {
  const queue = await getSyncQueue();
  const failedOps = queue.filter((op) => op.retryCount >= MAX_RETRY_COUNT);
  const cleanQueue = queue.filter((op) => op.retryCount < MAX_RETRY_COUNT);
  
  await saveSyncQueue(cleanQueue);
  
  // Log operações que falharam definitivamente
  if (failedOps.length > 0) {
    console.warn(
      `${failedOps.length} operações removidas da fila após ${MAX_RETRY_COUNT} tentativas`
    );
    failedOps.forEach((op) => {
      console.warn(`- ${op.type} (${op.id}): ${op.lastError || "Erro desconhecido"}`);
    });
  }
  
  return failedOps.length;
}

/**
 * Calcula o delay de retry com backoff exponencial
 */
export function getRetryDelay(retryCount: number): number {
  // Backoff exponencial: 1s, 2s, 4s, 8s, 16s
  const baseDelay = 1000;
  const maxDelay = 16000;
  const delay = Math.min(baseDelay * Math.pow(2, retryCount), maxDelay);
  return delay;
}

/**
 * Limpa toda a fila de sincronização
 */
export async function clearSyncQueue(): Promise<void> {
  await AsyncStorage.removeItem(SYNC_QUEUE_KEY);
}

/**
 * Conta operações pendentes
 */
export async function getPendingOperationsCount(): Promise<number> {
  const queue = await getSyncQueue();
  return queue.length;
}

/**
 * Verifica se há operações pendentes
 */
export async function hasPendingOperations(): Promise<boolean> {
  const count = await getPendingOperationsCount();
  return count > 0;
}

/**
 * Obtém estatísticas da fila
 */
export interface SyncQueueStats {
  total: number;
  byType: Record<OperationType, number>;
  oldestTimestamp: string | null;
  failedCount: number;
}

export async function getSyncQueueStats(): Promise<SyncQueueStats> {
  const queue = await getSyncQueue();
  
  const stats: SyncQueueStats = {
    total: queue.length,
    byType: {
      create_asset: 0,
      update_asset: 0,
      delete_asset: 0,
      create_measurement: 0,
      update_measurement: 0,
      delete_measurement: 0,
    },
    oldestTimestamp: null,
    failedCount: 0,
  };

  if (queue.length === 0) {
    return stats;
  }

  // Conta por tipo
  queue.forEach((op) => {
    stats.byType[op.type] = (stats.byType[op.type] || 0) + 1;
    if (op.retryCount > 0) {
      stats.failedCount++;
    }
  });

  // Encontra a mais antiga
  const sorted = [...queue].sort(
    (a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime()
  );
  stats.oldestTimestamp = sorted[0].timestamp;

  return stats;
}
