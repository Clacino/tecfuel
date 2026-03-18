import { View, Text, Pressable, ScrollView, StyleSheet, Switch, Alert } from "react-native";
import { router } from "expo-router";
import { useState, useEffect } from "react";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useFuelMulti } from "@/lib/fuel-context-multi";
import { useAuth } from "@/hooks/use-auth";
import { isDevMode, toggleDevMode, resetMigrationFlag } from "@/lib/data-migration";

export default function SettingsScreen() {
  const colors = useColors();
  const { settings, updateSettings } = useFuelMulti();
  const { user, logout } = useAuth();
  const [devModeEnabled, setDevModeEnabled] = useState(false);

  useEffect(() => {
    loadDevMode();
  }, []);

  const loadDevMode = async () => {
    const enabled = await isDevMode();
    setDevModeEnabled(enabled);
  };

  const handleDevModeToggle = async () => {
    const newValue = await toggleDevMode();
    setDevModeEnabled(newValue);
    Alert.alert(
      newValue ? "Modo de Desenvolvimento Ativado" : "Modo de Desenvolvimento Desativado",
      newValue
        ? "Os dados locais serão preservados após o login. Útil para testes durante o desenvolvimento."
        : "Os dados locais serão limpos após a migração, conforme o comportamento padrão."
    );
  };

  const handleResetMigration = () => {
    Alert.alert(
      "Resetar Flag de Migração",
      "Isso permite que os dados locais sejam migrados novamente no próximo login. Útil para testes. Deseja continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Resetar",
          style: "destructive",
          onPress: async () => {
            await resetMigrationFlag();
            Alert.alert("Sucesso", "Flag de migração resetada com sucesso!");
          },
        },
      ]
    );
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      padding: 24,
    },
    header: {
      marginBottom: 32,
    },
    title: {
      fontSize: 32,
      fontWeight: 'bold',
      color: colors.foreground,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 16,
      color: colors.muted,
    },
    section: {
      marginBottom: 32,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 16,
    },
    settingsList: {
      marginTop: 0,
    },
    settingItem: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: colors.border,
    },
    settingInfo: {
      flex: 1,
      marginRight: 12,
    },
    settingTitle: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.foreground,
      marginBottom: 4,
    },
    settingDescription: {
      fontSize: 14,
      color: colors.muted,
    },
    menuItem: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 12,
    },
    menuIconContainer: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 12,
    },
    menuItemInfo: {
      flex: 1,
    },
    menuItemTitle: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.foreground,
    },
    chevron: {
      marginLeft: 8,
    },
    logoutButton: {
      backgroundColor: '#FF3B30',
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 32,
    },
    logoutButtonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '600',
    },
    userCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 32,
    },
    userName: {
      fontSize: 20,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 4,
    },
    userEmail: {
      fontSize: 14,
      color: colors.muted,
    },
  });

  const handleLogout = () => {
    Alert.alert(
      "Sair",
      "Tem certeza que deseja sair?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Sair",
          style: "destructive",
          onPress: () => {
            logout();
            router.replace("/login");
          },
        },
      ]
    );
  };

  const menuItems = [
    {
      title: "Perfil da Empresa",
      icon: "building.2",
      color: "#34C759",
      onPress: () => router.push("/company/profile"),
    },
    {
      title: "Perfil",
      icon: "person.fill",
      color: colors.primary,
      onPress: () => router.push("/user/profile"),
    },
    {
      title: "Equipe",
      icon: "person.3.fill",
      color: "#FF9500",
      onPress: () => router.push("/team"),
    },
    {
      title: "Gerenciar Usuários",
      icon: "person.2.fill",
      color: "#007AFF",
      onPress: () => router.push("/user/manage-users"),
    },
    {
      title: "Opções de Medição",
      icon: "slider.horizontal.3",
      color: "#5856D6",
      onPress: () => router.push("/measurement-options"),
    },
    {
      title: "Segurança",
      icon: "lock.fill",
      color: "#FF9500",
      onPress: () => router.push("/user/security-dashboard"),
    },
    {
      title: "Alertas",
      icon: "bell.fill",
      color: "#FF3B30",
      onPress: () => router.push("/alerts"),
    },
    {
      title: "Sincronização",
      icon: "arrow.triangle.2.circlepath",
      color: "#007AFF",
      onPress: () => router.push("/sync-diagnostic"),
    },
  ];

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Configurações</Text>
          <Text style={styles.subtitle}>Preferências e conta</Text>
        </View>

        {user && (
          <View style={styles.userCard}>
            <Text style={styles.userName}>{user.name || 'Usuário'}</Text>
            <Text style={styles.userEmail}>{user.email}</Text>
          </View>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Desenvolvimento</Text>
          <View style={styles.settingItem}>
            <View style={styles.settingInfo}>
              <Text style={styles.settingTitle}>Modo de Desenvolvimento</Text>
              <Text style={styles.settingDescription}>
                Preserva dados locais após login. Útil para testes.
              </Text>
            </View>
            <Switch
              value={devModeEnabled}
              onValueChange={handleDevModeToggle}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor="#ffffff"
            />
          </View>

          <Pressable
            onPress={handleResetMigration}
            style={({ pressed }) => [
              styles.menuItem,
              {
                opacity: pressed ? 0.7 : 1,
                marginTop: 12,
              }
            ]}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: '#FF950020' }]}>
              <IconSymbol name="arrow.counterclockwise" size={20} color="#FF9500" />
            </View>
            <View style={styles.menuItemInfo}>
              <Text style={styles.menuItemTitle}>Resetar Migração</Text>
            </View>
            <IconSymbol name="chevron.right" size={20} color={colors.muted} style={styles.chevron} />
          </Pressable>

          <Pressable
            onPress={() => router.push("/deve/dev-tools")}
            style={({ pressed }) => [
              styles.menuItem,
              {
                opacity: pressed ? 0.7 : 1,
                marginTop: 12,
              }
            ]}
          >
            <View style={[styles.menuIconContainer, { backgroundColor: '#5856D620' }]}>
              <IconSymbol name="wrench.and.screwdriver.fill" size={20} color="#5856D6" />
            </View>
            <View style={styles.menuItemInfo}>
              <Text style={styles.menuItemTitle}>Ferramentas de Dev</Text>
            </View>
            <IconSymbol name="chevron.right" size={20} color={colors.muted} style={styles.chevron} />
          </Pressable>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conta</Text>
          <View style={styles.settingsList}>
            {menuItems.map((item, index) => (
              <Pressable
                key={index}
                onPress={item.onPress}
                style={({ pressed }) => [
                  styles.menuItem,
                  {
                    opacity: pressed ? 0.7 : 1,
                  }
                ]}
              >
                <View style={[styles.menuIconContainer, { backgroundColor: item.color + '20' }]}>
                  <IconSymbol name={item.icon as any} size={20} color={item.color} />
                </View>
                <View style={styles.menuItemInfo}>
                  <Text style={styles.menuItemTitle}>{item.title}</Text>
                </View>
                <IconSymbol name="chevron.right" size={20} color={colors.muted} style={styles.chevron} />
              </Pressable>
            ))}
          </View>
        </View>

        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            {
              opacity: pressed ? 0.8 : 1,
            }
          ]}
        >
          <Text style={styles.logoutButtonText}>Sair da Conta</Text>
        </Pressable>
      </ScrollView>
    </View>
  );
}
