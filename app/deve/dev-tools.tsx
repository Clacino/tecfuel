import { View, Text, Pressable, ScrollView, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { useState } from "react";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { populateTestData, clearAllTestData } from "@/lib/test-data-generator";
import { resetMigrationFlag, enableDevMode, disableDevMode, isDevMode } from "@/lib/data-migration";

export default function DevToolsScreen() {
  const colors = useColors();
  const [isLoading, setIsLoading] = useState(false);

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
    backButton: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 16,
      gap: 8,
    },
    backButtonText: {
      fontSize: 16,
      color: colors.primary,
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
    card: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 12,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 8,
    },
    cardDescription: {
      fontSize: 14,
      color: colors.muted,
      marginBottom: 16,
      lineHeight: 20,
    },
    button: {
      backgroundColor: colors.primary,
      borderRadius: 8,
      padding: 12,
      alignItems: 'center',
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 8,
    },
    buttonText: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '600',
    },
    dangerButton: {
      backgroundColor: '#FF3B30',
    },
    warningBox: {
      backgroundColor: '#FF950015',
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: '#FF950030',
      flexDirection: 'row',
      gap: 12,
    },
    warningText: {
      flex: 1,
      fontSize: 14,
      color: '#FF9500',
      lineHeight: 20,
    },
  });

  const handlePopulateData = async () => {
    Alert.alert(
      "Popular Dados de Teste",
      "Isso criará ativos e medições de exemplo no banco de dados. Deseja continuar?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Criar",
          onPress: async () => {
            setIsLoading(true);
            try {
              const result = await populateTestData();
              Alert.alert(
                "Sucesso!",
                `${result.assets} ativos e ${result.measurements} medições foram criados com sucesso.`
              );
            } catch (error: any) {
              Alert.alert("Erro", error.message || "Falha ao criar dados de teste");
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleClearData = () => {
    Alert.alert(
      "ATENÇÃO!",
      "Isso irá APAGAR PERMANENTEMENTE todos os ativos e medições da sua empresa. Esta ação não pode ser desfeita. Tem certeza?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Apagar Tudo",
          style: "destructive",
          onPress: async () => {
            setIsLoading(true);
            try {
              await clearAllTestData();
              Alert.alert("Sucesso", "Todos os dados foram removidos");
            } catch (error: any) {
              Alert.alert("Erro", error.message || "Falha ao limpar dados");
            } finally {
              setIsLoading(false);
            }
          },
        },
      ]
    );
  };

  const handleResetMigration = async () => {
    await resetMigrationFlag();
    Alert.alert("Sucesso", "Flag de migração resetada");
  };

  const handleEnableDevMode = async () => {
    const devMode = await isDevMode();
    if (devMode) {
      await disableDevMode();
      Alert.alert("Desativado", "Modo de desenvolvimento desativado");
    } else {
      await enableDevMode();
      Alert.alert("Ativado", "Modo de desenvolvimento ativado");
    }
  };

  if (isLoading) {
    return (
      <View style={[styles.container, { justifyContent: 'center', alignItems: 'center' }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.subtitle, { marginTop: 16 }]}>Processando...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              { opacity: pressed ? 0.7 : 1 }
            ]}
          >
            <IconSymbol name="chevron.left" size={20} color={colors.primary} />
            <Text style={styles.backButtonText}>Voltar</Text>
          </Pressable>

          <Text style={styles.title}>Ferramentas de Desenvolvimento</Text>
          <Text style={styles.subtitle}>
            Ferramentas para acelerar o desenvolvimento e testes
          </Text>
        </View>

        <View style={styles.warningBox}>
          <IconSymbol name="exclamationmark.triangle.fill" size={20} color="#FF9500" />
          <Text style={styles.warningText}>
            Estas ferramentas são para uso em desenvolvimento apenas. Use com cuidado!
          </Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Dados de Teste</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Popular Banco de Dados</Text>
            <Text style={styles.cardDescription}>
              Cria ativos e medições de exemplo diretamente no Supabase. Útil para testar visualizações e funcionalidades.
            </Text>
            <Pressable
              onPress={handlePopulateData}
              style={({ pressed }) => [
                styles.button,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <IconSymbol name="plus.circle.fill" size={18} color="#ffffff" />
              <Text style={styles.buttonText}>Criar Dados de Teste</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Limpar Todos os Dados</Text>
            <Text style={styles.cardDescription}>
              Remove PERMANENTEMENTE todos os ativos e medições da sua empresa. Use com extremo cuidado!
            </Text>
            <Pressable
              onPress={handleClearData}
              style={({ pressed }) => [
                styles.button,
                styles.dangerButton,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <IconSymbol name="trash.fill" size={18} color="#ffffff" />
              <Text style={styles.buttonText}>Apagar Todos os Dados</Text>
            </Pressable>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Migração e Cache</Text>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Resetar Flag de Migração</Text>
            <Text style={styles.cardDescription}>
              Permite que os dados locais sejam migrados novamente no próximo login. Útil para testar o fluxo de migração.
            </Text>
            <Pressable
              onPress={handleResetMigration}
              style={({ pressed }) => [
                styles.button,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <IconSymbol name="arrow.counterclockwise" size={18} color="#ffffff" />
              <Text style={styles.buttonText}>Resetar Migração</Text>
            </Pressable>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Modo de Desenvolvimento</Text>
            <Text style={styles.cardDescription}>
              Ativa/desativa o modo de desenvolvimento. Quando ativo, os dados locais são preservados após o login.
            </Text>
            <Pressable
              onPress={handleEnableDevMode}
              style={({ pressed }) => [
                styles.button,
                { opacity: pressed ? 0.8 : 1 }
              ]}
            >
              <IconSymbol name="wrench.and.screwdriver.fill" size={18} color="#ffffff" />
              <Text style={styles.buttonText}>Alternar Modo Dev</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
