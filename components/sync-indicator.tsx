import { View, Text, ActivityIndicator, Pressable, Platform } from "react-native";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { SyncStatus } from "@/hooks/use-sync";
import * as Haptics from "expo-haptics";

interface SyncIndicatorProps {
  status: SyncStatus;
  lastSyncTime: Date | null;
  onSync?: () => void;
  compact?: boolean;
}

/**
 * Componente de indicador visual de sincronização
 * 
 * Mostra o status atual da sincronização e permite sincronização manual
 */
export function SyncIndicator({ status, lastSyncTime, onSync, compact = false }: SyncIndicatorProps) {
  const colors = useColors();

  const handleSync = async () => {
    if (status === "syncing" || !onSync) return;
    
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    
    onSync();
  };

  const getStatusColor = () => {
    switch (status) {
      case "syncing":
        return colors.primary;
      case "success":
        return colors.success;
      case "error":
        return colors.error;
      default:
        return colors.muted;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case "syncing":
        return "Sincronizando...";
      case "success":
        return "Sincronizado";
      case "error":
        return "Erro ao sincronizar";
      default:
        if (lastSyncTime) {
          const now = new Date();
          const diff = Math.floor((now.getTime() - lastSyncTime.getTime()) / 1000);
          
          if (diff < 60) return "Atualizado agora";
          if (diff < 3600) return `Atualizado há ${Math.floor(diff / 60)}min`;
          return `Atualizado há ${Math.floor(diff / 3600)}h`;
        }
        return "Não sincronizado";
    }
  };

  if (compact) {
    return (
      <Pressable
        onPress={handleSync}
        disabled={status === "syncing"}
        style={({ pressed }) => ({
          opacity: pressed ? 0.6 : 1,
        })}
      >
        {status === "syncing" ? (
          <ActivityIndicator size="small" color={colors.primary} />
        ) : (
          <IconSymbol
            name="arrow.clockwise"
            size={20}
            color={getStatusColor()}
          />
        )}
      </Pressable>
    );
  }

  return (
    <Pressable
      onPress={handleSync}
      disabled={status === "syncing"}
      style={({ pressed }) => ({
        opacity: pressed ? 0.8 : 1,
      })}
      className="flex-row items-center gap-2 bg-surface rounded-full px-3 py-2 border border-border"
    >
      {status === "syncing" ? (
        <ActivityIndicator size="small" color={colors.primary} />
      ) : (
        <IconSymbol
          name={status === "success" ? "checkmark" : "arrow.clockwise"}
          size={16}
          color={getStatusColor()}
        />
      )}
      <Text
        className="text-xs font-medium"
        style={{ color: getStatusColor() }}
      >
        {getStatusText()}
      </Text>
    </Pressable>
  );
}
