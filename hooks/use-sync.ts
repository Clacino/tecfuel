import { useState, useEffect, useRef, useCallback } from "react";
import { AppState, AppStateStatus } from "react-native";

export type SyncStatus = "idle" | "syncing" | "success" | "error";

interface UseSyncOptions {
  /**
   * Intervalo de polling em milissegundos (padrão: 30000 = 30 segundos)
   */
  interval?: number;
  
  /**
   * Função a ser executada para sincronizar dados
   */
  onSync: () => Promise<void>;
  
  /**
   * Se true, inicia o polling automaticamente
   */
  autoStart?: boolean;
  
  /**
   * Se true, pausa o polling quando o app está em background
   */
  pauseOnBackground?: boolean;
}

/**
 * Hook para sincronização automática de dados com polling
 * 
 * @example
 * ```tsx
 * const { status, sync, lastSyncTime } = useSync({
 *   interval: 30000, // 30 segundos
 *   onSync: async () => {
 *     await fetchDataFromServer();
 *   },
 *   autoStart: true,
 * });
 * 
 * // Sincronização manual
 * <Button onPress={sync}>Atualizar</Button>
 * 
 * // Indicador de status
 * {status === 'syncing' && <ActivityIndicator />}
 * ```
 */
export function useSync({
  interval = 30000,
  onSync,
  autoStart = true,
  pauseOnBackground = true,
}: UseSyncOptions) {
  const [status, setStatus] = useState<SyncStatus>("idle");
  const [lastSyncTime, setLastSyncTime] = useState<Date | null>(null);
  const [error, setError] = useState<Error | null>(null);
  
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const isSyncingRef = useRef(false);
  const appState = useRef(AppState.currentState);

  /**
   * Executa a sincronização
   */
  const sync = useCallback(async () => {
    // Evita múltiplas sincronizações simultâneas
    if (isSyncingRef.current) {
      console.log("[useSync] Sync already in progress, skipping");
      return;
    }

    isSyncingRef.current = true;
    setStatus("syncing");
    setError(null);

    try {
      await onSync();
      setStatus("success");
      setLastSyncTime(new Date());
      
      // Volta para idle após 2 segundos
      setTimeout(() => {
        setStatus("idle");
      }, 2000);
    } catch (err) {
      console.error("[useSync] Sync error:", err);
      setStatus("error");
      setError(err as Error);
      
      // Volta para idle após 5 segundos
      setTimeout(() => {
        setStatus("idle");
      }, 5000);
    } finally {
      isSyncingRef.current = false;
    }
  }, [onSync]);

  /**
   * Inicia o polling
   */
  const startPolling = useCallback(() => {
    if (intervalRef.current) {
      console.log("[useSync] Polling already running");
      return;
    }

    console.log(`[useSync] Starting polling with interval ${interval}ms`);
    
    // Sincroniza imediatamente
    sync();
    
    // Configura intervalo
    intervalRef.current = setInterval(() => {
      sync();
    }, interval);
  }, [interval, sync]);

  /**
   * Para o polling
   */
  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      console.log("[useSync] Stopping polling");
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  /**
   * Monitora mudanças no estado do app (foreground/background)
   */
  useEffect(() => {
    if (!pauseOnBackground) return;

    const subscription = AppState.addEventListener("change", (nextAppState: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && nextAppState === "active") {
        // App voltou para foreground
        console.log("[useSync] App became active, resuming polling");
        startPolling();
      } else if (nextAppState.match(/inactive|background/)) {
        // App foi para background
        console.log("[useSync] App became inactive, pausing polling");
        stopPolling();
      }

      appState.current = nextAppState;
    });

    return () => {
      subscription.remove();
    };
  }, [pauseOnBackground, startPolling, stopPolling]);

  /**
   * Inicia/para polling baseado em autoStart
   */
  useEffect(() => {
    if (autoStart) {
      startPolling();
    }

    return () => {
      stopPolling();
    };
  }, [autoStart, startPolling, stopPolling]);

  return {
    /**
     * Status atual da sincronização
     */
    status,
    
    /**
     * Última vez que a sincronização foi bem-sucedida
     */
    lastSyncTime,
    
    /**
     * Erro da última sincronização (se houver)
     */
    error,
    
    /**
     * Função para sincronizar manualmente
     */
    sync,
    
    /**
     * Função para iniciar o polling
     */
    startPolling,
    
    /**
     * Função para parar o polling
     */
    stopPolling,
    
    /**
     * Se está sincronizando no momento
     */
    isSyncing: status === "syncing",
  };
}
