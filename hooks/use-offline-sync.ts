import { useState, useEffect, useRef } from "react";
import { useNetworkStatus } from "./use-network-status";
import {
  getSyncQueue,
  removeFromSyncQueue,
  incrementRetryCount,
  cleanFailedOperations,
  getRetryDelay,
  getPendingOperationsCount,
  type PendingOperation,
} from "@/lib/sync-queue";
import { trpc } from "@/lib/trpc";

export interface SyncStatus {
  isSyncing: boolean;
  pendingCount: number;
  lastSyncTime: string | null;
  lastError: string | null;
}

/**
 * Hook para sincronização automática quando a conexão for restaurada
 */
export function useOfflineSync() {
  const networkStatus = useNetworkStatus();
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isSyncing: false,
    pendingCount: 0,
    lastSyncTime: null,
    lastError: null,
  });

  const isSyncingRef = useRef(false);
  const previouslyOnlineRef = useRef(networkStatus.isConnected);

  // Atualiza contador de operações pendentes
  useEffect(() => {
    const updatePendingCount = async () => {
      const count = await getPendingOperationsCount();
      setSyncStatus((prev) => ({ ...prev, pendingCount: count }));
    };

    updatePendingCount();
    const interval = setInterval(updatePendingCount, 5000); // Atualiza a cada 5s

    return () => clearInterval(interval);
  }, []);

  // Detecta restauração de conexão e inicia sincronização
  useEffect(() => {
    const wasOffline = !previouslyOnlineRef.current;
    const isNowOnline = networkStatus.isConnected;

    if (wasOffline && isNowOnline && !isSyncingRef.current) {
      console.log("Conexão restaurada, iniciando sincronização...");
      syncPendingOperations();
    }

    previouslyOnlineRef.current = isNowOnline;
  }, [networkStatus.isConnected]);

  /**
   * Processa a fila de operações pendentes
   */
  const syncPendingOperations = async () => {
    if (isSyncingRef.current) {
      console.log("Sincronização já em andamento");
      return;
    }

    if (!networkStatus.isConnected) {
      console.log("Sem conexão, sincronização adiada");
      return;
    }

    isSyncingRef.current = true;
    setSyncStatus((prev) => ({ ...prev, isSyncing: true, lastError: null }));

    try {
      const queue = await getSyncQueue();
      
      if (queue.length === 0) {
        console.log("Nenhuma operação pendente para sincronizar");
        setSyncStatus((prev) => ({
          ...prev,
          isSyncing: false,
          lastSyncTime: new Date().toISOString(),
        }));
        isSyncingRef.current = false;
        return;
      }

      console.log(`Sincronizando ${queue.length} operações pendentes...`);

      let successCount = 0;
      let failCount = 0;

      // Processa operações sequencialmente
      for (const operation of queue) {
        try {
          await processOperation(operation);
          await removeFromSyncQueue(operation.id);
          successCount++;
          console.log(`✓ Operação ${operation.type} sincronizada com sucesso`);
        } catch (error: any) {
          failCount++;
          const errorMessage = error?.message || "Erro desconhecido";
          console.error(`✗ Erro ao sincronizar ${operation.type}:`, errorMessage);
          
          await incrementRetryCount(operation.id, errorMessage);
          
          // Aguarda antes de tentar próxima operação
          const delay = getRetryDelay(operation.retryCount);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }

      // Limpa operações que falharam muitas vezes
      const removedCount = await cleanFailedOperations();

      console.log(
        `Sincronização concluída: ${successCount} sucesso, ${failCount} falhas${
          removedCount > 0 ? `, ${removedCount} removidas` : ""
        }`
      );

      const finalCount = await getPendingOperationsCount();
      
      setSyncStatus({
        isSyncing: false,
        pendingCount: finalCount,
        lastSyncTime: new Date().toISOString(),
        lastError: failCount > 0 ? `${failCount} operações falharam` : null,
      });
    } catch (error: any) {
      console.error("Erro durante sincronização:", error);
      setSyncStatus((prev) => ({
        ...prev,
        isSyncing: false,
        lastError: error?.message || "Erro desconhecido",
      }));
    } finally {
      isSyncingRef.current = false;
    }
  };

  /**
   * Processa uma operação individual
   */
  const processOperation = async (operation: PendingOperation): Promise<void> => {
    switch (operation.type) {
      case "create_asset":
        await trpc.assets.create.mutate(operation.data);
        break;
      
      case "update_asset":
        await trpc.assets.update.mutate(operation.data);
        break;
      
      case "delete_asset":
        await trpc.assets.delete.mutate({ id: operation.data.id });
        break;
      
      case "create_measurement":
        await trpc.measurements.create.mutate(operation.data);
        break;
      
      case "update_measurement":
        await trpc.measurements.update.mutate(operation.data);
        break;
      
      case "delete_measurement":
        await trpc.measurements.delete.mutate({ id: operation.data.id });
        break;
      
      default:
        throw new Error(`Tipo de operação desconhecido: ${operation.type}`);
    }
  };

  /**
   * Força sincronização manual
   */
  const forceSync = () => {
    syncPendingOperations();
  };

  return {
    syncStatus,
    networkStatus,
    forceSync,
  };
}
