import { View, Text, ScrollView, Pressable, ActivityIndicator, Platform, Alert } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";

export default function ActiveSessionsScreen() {
  const colors = useColors();
  const { user } = useAuth();
  
  const { data: sessions, isLoading, refetch } = trpc.sessions.list.useQuery(
    { userId: user?.id || "" },
    { enabled: !!user?.id }
  );

  const revokeMutation = trpc.sessions.revoke.useMutation({
    onSuccess: () => {
      refetch();
      Alert.alert("Sucesso", "Sessão revogada com sucesso");
    },
  });

  const handleRevoke = (sessionId: string, deviceName: string) => {
    Alert.alert(
      "Revogar Sessão",
      `Tem certeza que deseja revogar o acesso de "${deviceName}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Revogar",
          style: "destructive",
          onPress: () => revokeMutation.mutate({ sessionId }),
        },
      ]
    );
  };

  const SessionCard = ({ session }: { session: any }) => {
    const date = new Date(session.lastActivity);
    const timeAgo = getTimeAgo(date);
    const isCurrent = session.id === sessions?.[0]?.id;

    return (
      <View
        className="bg-surface rounded-xl p-4 mb-3 border border-border"
        style={{ backgroundColor: colors.surface, borderColor: colors.border }}
      >
        <View className="flex-row items-start justify-between mb-3">
          <View className="flex-1">
            <View className="flex-row items-center gap-2 mb-1">
              <Text className="text-base font-semibold text-foreground" style={{ color: colors.foreground }}>
                {session.deviceName || session.deviceType || "Dispositivo Desconhecido"}
              </Text>
              {isCurrent && (
                <View className="bg-primary px-2 py-1 rounded" style={{ backgroundColor: colors.success }}>
                  <Text className="text-xs font-bold text-white">ATUAL</Text>
                </View>
              )}
            </View>
            <Text className="text-sm text-muted" style={{ color: colors.muted }}>
              {session.deviceType || "Desconhecido"}
            </Text>
          </View>
        </View>

        <View className="gap-2 mb-3">
          {session.ipAddress && (
            <View className="flex-row items-center gap-2">
              <Text className="text-xs text-muted" style={{ color: colors.muted }}>
                🌐 {session.ipAddress}
              </Text>
            </View>
          )}
          <View className="flex-row items-center gap-2">
            <Text className="text-xs text-muted" style={{ color: colors.muted }}>
              🕐 Última atividade: {timeAgo}
            </Text>
          </View>
        </View>

        {!isCurrent && (
          <Pressable
            onPress={async () => {
              if (Platform.OS !== "web") {
                await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }
              handleRevoke(session.id, session.deviceName || session.deviceType || "este dispositivo");
            }}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
            })}
            className="bg-error px-4 py-2 rounded-lg items-center"
          >
            <Text className="text-white font-semibold">Revogar Acesso</Text>
          </Pressable>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <ScreenContainer contentStyle={{ alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer contentStyle={{ padding: 24 }}>
      <ScrollView showsVerticalScrollIndicator={false}>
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
              Sessões Ativas
            </Text>
            <Text className="text-sm text-muted" style={{ color: colors.muted }}>
              Gerencie seus dispositivos conectados
            </Text>
          </View>
        </View>

        <View
          className="bg-surface rounded-xl p-4 mb-6 border border-border"
          style={{ backgroundColor: colors.surface, borderColor: colors.border }}
        >
          <Text className="text-sm text-muted" style={{ color: colors.muted }}>
            💡 Revogue o acesso de qualquer dispositivo que você não reconheça ou não use mais.
          </Text>
        </View>

        {sessions && sessions.length > 0 ? (
          sessions.map((session) => <SessionCard key={session.id} session={session} />)
        ) : (
          <Text className="text-center text-muted py-8" style={{ color: colors.muted }}>
            Nenhuma sessão ativa
          </Text>
        )}
      </ScrollView>
    </ScreenContainer>
  );
}

function getTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return "Agora";
  if (diffMins < 60) return `${diffMins}min atrás`;
  if (diffHours < 24) return `${diffHours}h atrás`;
  return `${diffDays}d atrás`;
}
