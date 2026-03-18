import { View, Text, FlatList, ActivityIndicator, Pressable } from "react-native";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

interface LoginRecord {
  id: string;
  loginAt: Date;
  ipAddress: string | null;
  deviceType: string | null;
  deviceName: string | null;
  success: boolean;
  failureReason: string | null;
}

export default function LoginHistoryScreen() {
  const colors = useColors();
  const { user } = useAuth();

  const { data: loginHistory, isLoading } = trpc.loginHistory.list.useQuery(
    { userId: user?.id || "" },
    { enabled: !!user?.id }
  );

  const formatDate = (date: Date) => {
    const d = new Date(date);
    return d.toLocaleString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getDeviceIcon = (deviceType: string | null) => {
    switch (deviceType) {
      case "ios":
        return "📱";
      case "android":
        return "🤖";
      case "web":
        return "💻";
      default:
        return "❓";
    }
  };

  const renderLoginItem = ({ item }: { item: LoginRecord }) => (
    <View
      className="bg-surface rounded-xl p-4 mb-3 border border-border"
      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
    >
      <View className="flex-row items-center justify-between mb-2">
        <View className="flex-row items-center gap-2">
          <Text className="text-2xl">{getDeviceIcon(item.deviceType)}</Text>
          <View>
            <Text className="text-base font-semibold text-foreground" style={{ color: colors.foreground }}>
              {item.deviceType?.toUpperCase() || "Desconhecido"}
            </Text>
            <Text className="text-sm text-muted" style={{ color: colors.muted }}>
              {formatDate(item.loginAt)}
            </Text>
          </View>
        </View>
        <View
          className="px-3 py-1 rounded-full"
          style={{ backgroundColor: item.success ? colors.success + "20" : colors.error + "20" }}
        >
          <Text
            className="text-xs font-semibold"
            style={{ color: item.success ? colors.success : colors.error }}
          >
            {item.success ? "Sucesso" : "Falha"}
          </Text>
        </View>
      </View>

      {item.deviceName && (
        <Text className="text-sm text-muted mb-1" style={{ color: colors.muted }}>
          {item.deviceName}
        </Text>
      )}

      {item.ipAddress && (
        <Text className="text-xs text-muted" style={{ color: colors.muted }}>
          IP: {item.ipAddress}
        </Text>
      )}

      {!item.success && item.failureReason && (
        <Text className="text-xs mt-2" style={{ color: colors.error }}>
          Motivo: {item.failureReason}
        </Text>
      )}
    </View>
  );

  return (
    <ScreenContainer contentStyle={{ padding: 24 }}>
      {/* Header */}
      <View className="flex-row items-center gap-4 mb-6">
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => ({
            opacity: pressed ? 0.6 : 1,
          })}
        >
          <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
        </Pressable>
        <View className="flex-1">
          <Text className="text-2xl font-bold text-foreground" style={{ color: colors.foreground }}>
            Histórico de Logins
          </Text>
          <Text className="text-sm text-muted" style={{ color: colors.muted }}>
            Últimos 50 acessos à sua conta
          </Text>
        </View>
      </View>

      {/* Lista de Logins */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
          <Text className="text-muted mt-4" style={{ color: colors.muted }}>
            Carregando histórico...
          </Text>
        </View>
      ) : !loginHistory || loginHistory.length === 0 ? (
        <View className="flex-1 items-center justify-center">
          <Text className="text-6xl mb-4">🔒</Text>
          <Text className="text-lg font-semibold text-foreground mb-2" style={{ color: colors.foreground }}>
            Nenhum login registrado
          </Text>
          <Text className="text-sm text-muted text-center" style={{ color: colors.muted }}>
            Seu histórico de logins aparecerá aqui
          </Text>
        </View>
      ) : (
        <FlatList
          data={loginHistory}
          renderItem={renderLoginItem}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 20 }}
        />
      )}
    </ScreenContainer>
  );
}
