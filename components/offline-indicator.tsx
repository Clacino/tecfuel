import { View, Text, Pressable, Animated } from "react-native";
import { useEffect, useRef } from "react";
import { IconSymbol } from "./ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useOfflineSync } from "@/hooks/use-offline-sync";

export function OfflineIndicator() {
  const colors = useColors();
  const { syncStatus, networkStatus, forceSync } = useOfflineSync();
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Animação de fade in/out
  useEffect(() => {
    if (!networkStatus.isConnected || syncStatus.pendingCount > 0 || syncStatus.isSyncing) {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [networkStatus.isConnected, syncStatus.pendingCount, syncStatus.isSyncing]);

  // Animação de pulsação quando sincronizando
  useEffect(() => {
    if (syncStatus.isSyncing) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1);
    }
  }, [syncStatus.isSyncing]);

  const getBannerConfig = () => {
    if (!networkStatus.isConnected) {
      return {
        icon: "wifi.slash" as const,
        text: "Sem conexão - Modo offline",
        subtext: syncStatus.pendingCount > 0
          ? `${syncStatus.pendingCount} operação${syncStatus.pendingCount > 1 ? "ões" : ""} pendente${syncStatus.pendingCount > 1 ? "s" : ""}`
          : "Suas alterações serão sincronizadas quando conectar",
        bgColor: "bg-warning/10",
        borderColor: "border-warning/30",
        textColor: "text-warning",
        iconColor: colors.warning,
        showAction: false,
      };
    }

    if (syncStatus.isSyncing) {
      return {
        icon: "arrow.clockwise" as const,
        text: "Sincronizando...",
        subtext: `${syncStatus.pendingCount} operação${syncStatus.pendingCount > 1 ? "ões" : ""} restante${syncStatus.pendingCount > 1 ? "s" : ""}`,
        bgColor: "bg-primary/10",
        borderColor: "border-primary/30",
        textColor: "text-primary",
        iconColor: colors.primary,
        showAction: false,
      };
    }

    if (syncStatus.pendingCount > 0) {
      return {
        icon: "exclamationmark.circle.fill" as const,
        text: `${syncStatus.pendingCount} operação${syncStatus.pendingCount > 1 ? "ões" : ""} pendente${syncStatus.pendingCount > 1 ? "s" : ""}`,
        subtext: "Toque para sincronizar agora",
        bgColor: "bg-warning/10",
        borderColor: "border-warning/30",
        textColor: "text-warning",
        iconColor: colors.warning,
        showAction: true,
      };
    }

    return null;
  };

  const config = getBannerConfig();

  if (!config) {
    return null;
  }

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [{ translateY: fadeAnim.interpolate({
          inputRange: [0, 1],
          outputRange: [-20, 0],
        })}],
      }}
    >
      <Pressable
        onPress={config.showAction ? forceSync : undefined}
        disabled={!config.showAction}
        className={`mx-4 mt-2 mb-1 rounded-2xl p-4 border ${config.bgColor} ${config.borderColor}`}
      >
        <View className="flex-row items-center gap-3">
          <Animated.View style={{ transform: [{ scale: syncStatus.isSyncing ? pulseAnim : 1 }] }}>
            <IconSymbol
              name={config.icon}
              size={24}
              color={config.iconColor}
            />
          </Animated.View>

          <View className="flex-1">
            <Text className={`text-sm font-semibold ${config.textColor}`}>
              {config.text}
            </Text>
            <Text className="text-xs text-muted mt-0.5">
              {config.subtext}
            </Text>
          </View>

          {config.showAction && (
            <IconSymbol
              name="chevron.right"
              size={16}
              color={config.iconColor}
            />
          )}
        </View>
      </Pressable>
    </Animated.View>
  );
}
