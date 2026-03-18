import { useState, useEffect } from "react";
import { View, Text, ScrollView, Pressable, ActivityIndicator, Platform, StyleSheet } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useCustomAuth } from "@/hooks/use-custom-auth";
import { trpc } from "@/lib/trpc";
import { supabase } from "@/lib/supabase-client";

interface SecurityScore {
  score: number;
  level: "low" | "medium" | "high";
  color: string;
  label: string;
}

export default function SecurityDashboardScreen() {
  const colors = useColors();
  const { user } = useCustomAuth();

  const [securityScore, setSecurityScore] = useState<SecurityScore>({
    score: 0,
    level: "low",
    color: colors.error,
    label: "Baixa",
  });
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 24,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
      marginBottom: 24,
    },
    headerContent: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: "bold",
      color: colors.foreground,
    },
    headerSubtitle: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 4,
    },
    scoreCard: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      padding: 24,
      marginBottom: 24,
      borderWidth: 2,
      borderColor: securityScore.color,
    },
    scoreContent: {
      alignItems: "center",
    },
    scoreLabel: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.muted,
      marginBottom: 8,
    },
    scoreCircleContainer: {
      position: "relative",
      width: 128,
      height: 128,
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 16,
    },
    scoreCircleBackground: {
      position: "absolute",
      width: "100%",
      height: "100%",
      borderRadius: 64,
      borderWidth: 8,
      borderColor: colors.border,
    },
    scoreText: {
      fontSize: 32,
      fontWeight: "bold",
      color: securityScore.color,
    },
    scoreLevelText: {
      fontSize: 18,
      fontWeight: "bold",
      color: securityScore.color,
    },
    statsContainer: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 24,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 8,
    },
    statLabel: {
      fontSize: 10,
      color: colors.muted,
    },
    statValue: {
      fontSize: 24,
      fontWeight: "bold",
      color: colors.foreground,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.foreground,
      marginBottom: 16,
    },
    sectionHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
    },
    viewAllButton: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.primary,
    },
    loginItem: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    loginHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 8,
    },
    loginStatus: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    loginStatusDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
    },
    loginStatusText: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.foreground,
    },
    loginTime: {
      fontSize: 10,
      color: colors.muted,
    },
    loginDetails: {
      flexDirection: "row",
      alignItems: "center",
      gap: 16,
    },
    loginDetail: {
      fontSize: 10,
      color: colors.muted,
    },
    recommendationCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
    },
    recommendationIcon: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 16,
      backgroundColor: colors.primary + "20",
    },
    recommendationContent: {
      flex: 1,
    },
    recommendationTitle: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.foreground,
      marginBottom: 4,
    },
    recommendationDescription: {
      fontSize: 12,
      color: colors.muted,
    },
    emptyText: {
      textAlign: "center",
      color: colors.muted,
      paddingVertical: 32,
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
  });

  // Buscar histórico de logins
  const { data: loginHistory, isLoading } = trpc.loginHistory.list.useQuery(
    { userId: user?.id || "" },
    { enabled: !!user?.id }
  );

  // Carregar configurações de segurança do perfil
  useEffect(() => {
    async function loadSecuritySettings() {
      if (!user?.id) {
        setLoadingProfile(false);
        return;
      }

      try {
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('two_factor_enabled, biometric_enabled')
          .eq('id', user.id)
          .maybeSingle();

        if (profile) {
          setTwoFactorEnabled(profile.two_factor_enabled || false);
          setBiometricEnabled(profile.biometric_enabled || false);
        }
      } catch (error) {
        console.error('Erro ao carregar configurações de segurança:', error);
      } finally {
        setLoadingProfile(false);
      }
    }

    loadSecuritySettings();
  }, [user?.id]);

  // Calcular score de segurança
  useEffect(() => {
    if (loadingProfile) return;

    let score = 0;

    score += 30;

    if (twoFactorEnabled) {
      score += 30;
    }

    if (biometricEnabled) {
      score += 20;
    }

    score += 20;

    let level: "low" | "medium" | "high" = "low";
    let color = colors.error;
    let label = "Baixa";

    if (score >= 70) {
      level = "high";
      color = colors.success;
      label = "Alta";
    } else if (score >= 40) {
      level = "medium";
      color = colors.warning;
      label = "Média";
    }

    setSecurityScore({ score, level, color, label });
  }, [twoFactorEnabled, biometricEnabled, loadingProfile]);

  const recentLogins = loginHistory?.slice(0, 5) || [];
  const last7DaysLogins = loginHistory?.filter((login) => {
    const loginDate = new Date(login.timestamp);
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    return loginDate >= sevenDaysAgo;
  }) || [];

  const recommendations = [
    {
      id: "2fa",
      icon: "shield.fill" as const,
      title: "Habilitar Autenticação 2FA",
      description: "Adicione uma camada extra de segurança",
      action: () => router.push("/user/profile"),
      enabled: !twoFactorEnabled,
    },
    {
      id: "biometric",
      icon: "faceid" as const,
      title: "Ativar Biometria",
      description: Platform.OS === "ios" ? "Use Face ID ou Touch ID" : "Use biometria (impressão digital ou reconhecimento facial)",
      action: () => router.push("/user/profile"),
      enabled: !biometricEnabled,
    },
    {
      id: "review",
      icon: "clock.fill" as const,
      title: "Revisar Logins Recentes",
      description: "Verifique acessos à sua conta",
      action: () => router.push("/login-history"),
      enabled: true,
    },
  ];

  const LoginItem = ({ login }: { login: any }) => {
    const isSuccess = login.success;
    const date = new Date(login.timestamp);
    const timeAgo = getTimeAgo(date);

    return (
      <View style={styles.loginItem}>
        <View style={styles.loginHeader}>
          <View style={styles.loginStatus}>
            <View
              style={[
                styles.loginStatusDot,
                { backgroundColor: isSuccess ? colors.success : colors.error },
              ]}
            />
            <Text style={styles.loginStatusText}>
              {isSuccess ? "Login bem-sucedido" : "Tentativa falhada"}
            </Text>
          </View>
          <Text style={styles.loginTime}>{timeAgo}</Text>
        </View>
        <View style={styles.loginDetails}>
          <Text style={styles.loginDetail}>
            📱 {login.deviceType || "Desconhecido"}
          </Text>
          {login.ipAddress && (
            <Text style={styles.loginDetail}>🌐 {login.ipAddress}</Text>
          )}
        </View>
      </View>
    );
  };

  const RecommendationCard = ({ recommendation }: { recommendation: typeof recommendations[0] }) => {
    if (!recommendation.enabled) return null;

    return (
      <Pressable
        onPress={async () => {
          if (Platform.OS !== "web") {
            await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }
          recommendation.action();
        }}
        style={({ pressed }) => [
          styles.recommendationCard,
          { opacity: pressed ? 0.7 : 1 },
        ]}
      >
        <View style={styles.recommendationIcon}>
          <IconSymbol name={recommendation.icon} size={24} color={colors.primary} />
        </View>
        <View style={styles.recommendationContent}>
          <Text style={styles.recommendationTitle}>{recommendation.title}</Text>
          <Text style={styles.recommendationDescription}>
            {recommendation.description}
          </Text>
        </View>
        <IconSymbol name="chevron.right" size={20} color={colors.muted} />
      </Pressable>
    );
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
          >
            <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
          </Pressable>
          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Dashboard de Segurança</Text>
            <Text style={styles.headerSubtitle}>Monitore a segurança da sua conta</Text>
          </View>
        </View>

        {/* Security Score */}
        <View style={styles.scoreCard}>
          <View style={styles.scoreContent}>
            <Text style={styles.scoreLabel}>Nível de Segurança</Text>
            <View style={styles.scoreCircleContainer}>
              <View style={styles.scoreCircleBackground} />
              <Text style={styles.scoreText}>{securityScore.score}%</Text>
            </View>
            <Text style={styles.scoreLevelText}>Segurança {securityScore.label}</Text>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <IconSymbol name="clock.fill" size={16} color={colors.primary} />
              <Text style={styles.statLabel}>Últimos 7 dias</Text>
            </View>
            <Text style={styles.statValue}>{last7DaysLogins.length}</Text>
          </View>
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <IconSymbol name="checkmark.circle.fill" size={16} color={colors.success} />
              <Text style={styles.statLabel}>Login atual</Text>
            </View>
            <Text style={styles.statValue}>
              {recentLogins[0]?.deviceType || "N/A"}
            </Text>
          </View>
        </View>

        {/* Recent Activity */}
        <View style={{ marginBottom: 24 }}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Atividade Recente</Text>
            <Pressable onPress={() => router.push("/login-history")}>
              <Text style={styles.viewAllButton}>Ver Tudo</Text>
            </Pressable>
          </View>
          {recentLogins.length > 0 ? (
            recentLogins.map((login, index) => <LoginItem key={index} login={login} />)
          ) : (
            <Text style={styles.emptyText}>Nenhuma atividade recente</Text>
          )}
        </View>

        {/* Recommendations */}
        <View style={{ marginBottom: 24 }}>
          <Text style={styles.sectionTitle}>Recomendações</Text>
          {recommendations.map((rec) => (
            <RecommendationCard key={rec.id} recommendation={rec} />
          ))}
        </View>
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
