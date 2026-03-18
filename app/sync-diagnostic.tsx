import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { useColors } from '@/hooks/use-colors';
import { useFuelMulti } from '@/lib/fuel-context-multi';
import { ConnectionStatusBadge } from '@/components/connection-status-badge';
import { SupabaseCache } from '@/lib/supabase-cache';
import * as LocalStorage from '@/lib/storage-multi';
import { hasMigrated, hasLocalData, resetMigrationFlag, migrateLocalDataToSupabase, clearLocalData } from '@/lib/data-migration';

export default function SyncDiagnosticScreen() {
  const colors = useColors();
  const {
    assets,
    measurements,
    syncStatus,
    lastSyncTime,
    useSupabase,
    forceSyncToSupabase,
    refreshData,
  } = useFuelMulti();

  const [isSyncing, setIsSyncing] = useState(false);
  const [cacheInfo, setCacheInfo] = useState<{
    cachedAssets: number;
    cachedMeasurements: number;
    cacheAge: number | null;
  }>({
    cachedAssets: 0,
    cachedMeasurements: 0,
    cacheAge: null,
  });
  const [localInfo, setLocalInfo] = useState<{
    localAssets: number;
    localMeasurements: number;
  }>({
    localAssets: 0,
    localMeasurements: 0,
  });
  const [migrationInfo, setMigrationInfo] = useState<{
    hasMigrated: boolean;
    hasLocalData: boolean;
  }>({
    hasMigrated: false,
    hasLocalData: false,
  });

  useEffect(() => {
    loadDiagnosticInfo();
  }, []);

  const loadDiagnosticInfo = async () => {
    try {
      const [cachedAssets, cachedMeasurements, cacheAge, localAssets, localMeasurements, migrated, hasLocal] =
        await Promise.all([
          SupabaseCache.getAssets(),
          SupabaseCache.getMeasurements(),
          SupabaseCache.getCacheAge(),
          LocalStorage.loadAssets(),
          LocalStorage.loadMeasurements(),
          hasMigrated(),
          hasLocalData(),
        ]);

      setCacheInfo({
        cachedAssets: cachedAssets?.data?.length || 0,
        cachedMeasurements: cachedMeasurements?.data?.length || 0,
        cacheAge,
      });

      setLocalInfo({
        localAssets: localAssets.length,
        localMeasurements: localMeasurements.length,
      });

      setMigrationInfo({
        hasMigrated: migrated,
        hasLocalData: hasLocal,
      });
    } catch (error) {
      console.error('Error loading diagnostic info:', error);
    }
  };

  const handleSyncNow = async () => {
    setIsSyncing(true);
    try {
      await forceSyncToSupabase();
      await loadDiagnosticInfo();
      Alert.alert('Sucesso', 'Sincronização concluída com sucesso!');
    } catch (error) {
      Alert.alert(
        'Erro na Sincronização',
        'Não foi possível sincronizar os dados. Verifique sua conexão e tente novamente.'
      );
    } finally {
      setIsSyncing(false);
    }
  };

  const handleClearCache = async () => {
    Alert.alert(
      'Limpar Cache',
      'Tem certeza que deseja limpar o cache? Você precisará sincronizar novamente quando estiver online.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Limpar',
          style: 'destructive',
          onPress: async () => {
            try {
              await SupabaseCache.clearCache();
              await loadDiagnosticInfo();
              Alert.alert('Sucesso', 'Cache limpo com sucesso!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível limpar o cache.');
            }
          },
        },
      ]
    );
  };

  const handleManualMigration = async () => {
    Alert.alert(
      'Migrar Dados Locais',
      'Esta ação irá migrar todos os dados locais para o Supabase. Tem certeza?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Migrar',
          onPress: async () => {
            setIsSyncing(true);
            try {
              const result = await migrateLocalDataToSupabase();
              await loadDiagnosticInfo();

              if (result.success) {
                Alert.alert(
                  'Migração Concluída',
                  `${result.assets} ativo(s) e ${result.measurements} medição(ões) foram migrados com sucesso!`
                );

                if (result.assets > 0 || result.measurements > 0) {
                  await clearLocalData();
                }
              } else {
                Alert.alert('Erro', result.error || 'Não foi possível migrar os dados.');
              }
            } catch (error) {
              Alert.alert('Erro', 'Erro ao migrar dados.');
            } finally {
              setIsSyncing(false);
            }
          },
        },
      ]
    );
  };

  const handleResetMigrationFlag = async () => {
    Alert.alert(
      'Resetar Flag de Migração',
      'Isso permitirá que você execute a migração novamente. Use apenas para testes ou se a migração anterior falhou.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Resetar',
          style: 'destructive',
          onPress: async () => {
            try {
              await resetMigrationFlag();
              await loadDiagnosticInfo();
              Alert.alert('Sucesso', 'Flag de migração resetada!');
            } catch (error) {
              Alert.alert('Erro', 'Não foi possível resetar a flag.');
            }
          },
        },
      ]
    );
  };

  const formatCacheAge = (ageMs: number | null) => {
    if (!ageMs) return 'Nunca sincronizado';
    const minutes = Math.floor(ageMs / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 0) return `${days} dia(s) atrás`;
    if (hours > 0) return `${hours} hora(s) atrás`;
    if (minutes > 0) return `${minutes} minuto(s) atrás`;
    return 'Agora mesmo';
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
      marginBottom: 24,
    },
    headerTop: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    backButton: {
      marginRight: 12,
    },
    title: {
      fontSize: 28,
      fontWeight: '700',
      color: colors.foreground,
      flex: 1,
    },
    subtitle: {
      fontSize: 14,
      color: colors.muted,
      lineHeight: 20,
    },
    statusCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statusHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    },
    statusTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
    },
    statusRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 12,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    statusRowLast: {
      borderBottomWidth: 0,
    },
    statusLabel: {
      fontSize: 14,
      color: colors.muted,
    },
    statusValue: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.foreground,
    },
    sectionTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
      marginTop: 8,
      marginBottom: 12,
    },
    infoCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    infoTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 8,
    },
    infoText: {
      fontSize: 13,
      color: colors.muted,
      lineHeight: 18,
    },
    button: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginBottom: 12,
      flexDirection: 'row',
      justifyContent: 'center',
      gap: 8,
    },
    buttonSecondary: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    buttonDanger: {
      backgroundColor: colors.error,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#ffffff',
    },
    buttonTextSecondary: {
      color: colors.foreground,
    },
    buttonDisabled: {
      opacity: 0.5,
    },
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <IconSymbol name="chevron.left" size={24} color={colors.foreground} />
            </TouchableOpacity>
            <Text style={styles.title}>Diagnóstico de Sincronização</Text>
          </View>
          <Text style={styles.subtitle}>
            Visualize o status da sincronização e gerencie o cache de dados do Supabase
          </Text>
        </View>

        <View style={styles.statusCard}>
          <View style={styles.statusHeader}>
            <Text style={styles.statusTitle}>Status Atual</Text>
            <ConnectionStatusBadge
              status={syncStatus}
              lastSyncTime={lastSyncTime}
              onRetryPress={forceSyncToSupabase}
            />
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Modo</Text>
            <Text style={styles.statusValue}>{useSupabase ? 'Supabase' : 'Local'}</Text>
          </View>

          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Última Sincronização</Text>
            <Text style={styles.statusValue}>{formatCacheAge(cacheInfo.cacheAge)}</Text>
          </View>

          <View style={[styles.statusRow, styles.statusRowLast]}>
            <Text style={styles.statusLabel}>Status do Cache</Text>
            <Text style={styles.statusValue}>
              {cacheInfo.cacheAge ? 'Ativo' : 'Vazio'}
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Dados Armazenados</Text>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Dados Ativos (Supabase/Local)</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Ativos</Text>
            <Text style={styles.statusValue}>{assets.length}</Text>
          </View>
          <View style={[styles.statusRow, styles.statusRowLast]}>
            <Text style={styles.statusLabel}>Medições</Text>
            <Text style={styles.statusValue}>{measurements.length}</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Cache do Supabase</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Ativos em cache</Text>
            <Text style={styles.statusValue}>{cacheInfo.cachedAssets}</Text>
          </View>
          <View style={[styles.statusRow, styles.statusRowLast]}>
            <Text style={styles.statusLabel}>Medições em cache</Text>
            <Text style={styles.statusValue}>{cacheInfo.cachedMeasurements}</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Armazenamento Local</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Ativos locais</Text>
            <Text style={styles.statusValue}>{localInfo.localAssets}</Text>
          </View>
          <View style={[styles.statusRow, styles.statusRowLast]}>
            <Text style={styles.statusLabel}>Medições locais</Text>
            <Text style={styles.statusValue}>{localInfo.localMeasurements}</Text>
          </View>
        </View>

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Status de Migração</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Migração concluída</Text>
            <Text style={styles.statusValue}>{migrationInfo.hasMigrated ? 'Sim' : 'Não'}</Text>
          </View>
          <View style={[styles.statusRow, styles.statusRowLast]}>
            <Text style={styles.statusLabel}>Dados locais pendentes</Text>
            <Text style={styles.statusValue}>{migrationInfo.hasLocalData ? 'Sim' : 'Não'}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Ações</Text>

        <TouchableOpacity
          style={[styles.button, isSyncing && styles.buttonDisabled]}
          onPress={handleSyncNow}
          disabled={isSyncing || !useSupabase}
        >
          {isSyncing ? (
            <>
              <ActivityIndicator color="#ffffff" />
              <Text style={styles.buttonText}>Sincronizando...</Text>
            </>
          ) : (
            <>
              <IconSymbol name="arrow.triangle.2.circlepath" size={20} color="#ffffff" />
              <Text style={styles.buttonText}>Sincronizar Agora</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary]}
          onPress={() => {
            loadDiagnosticInfo();
            refreshData();
          }}
        >
          <IconSymbol name="arrow.clockwise" size={20} color={colors.foreground} />
          <Text style={[styles.buttonText, styles.buttonTextSecondary]}>
            Atualizar Informações
          </Text>
        </TouchableOpacity>

        {migrationInfo.hasLocalData && useSupabase && (
          <TouchableOpacity
            style={[styles.button, isSyncing && styles.buttonDisabled]}
            onPress={handleManualMigration}
            disabled={isSyncing}
          >
            <IconSymbol name="icloud.and.arrow.up" size={20} color="#ffffff" />
            <Text style={styles.buttonText}>Migrar Dados Locais</Text>
          </TouchableOpacity>
        )}

        <TouchableOpacity
          style={[styles.button, styles.buttonSecondary, styles.buttonDanger]}
          onPress={handleClearCache}
        >
          <IconSymbol name="trash.fill" size={20} color="#ffffff" />
          <Text style={styles.buttonText}>Limpar Cache</Text>
        </TouchableOpacity>

        {migrationInfo.hasMigrated && (
          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={handleResetMigrationFlag}
          >
            <IconSymbol name="arrow.counterclockwise" size={20} color={colors.foreground} />
            <Text style={[styles.buttonText, styles.buttonTextSecondary]}>
              Resetar Flag de Migração
            </Text>
          </TouchableOpacity>
        )}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Como Funciona?</Text>
          <Text style={styles.infoText}>
            • Quando online, os dados são salvos no Supabase e uma cópia fica em cache local{'\n'}
            • Se o Supabase ficar indisponível, o app usa automaticamente o cache{'\n'}
            • Ao voltar online, você pode sincronizar para atualizar os dados{'\n'}
            • O cache garante que você sempre tenha acesso aos seus dados{'\n\n'}
            Migração de Dados:{'\n'}
            • Ao fazer login/cadastro, dados locais são automaticamente migrados para a nuvem{'\n'}
            • Você pode forçar a migração manualmente usando o botão "Migrar Dados Locais"{'\n'}
            • Após migração bem-sucedida, os dados locais são limpos automaticamente{'\n'}
            • A flag de migração evita duplicações em múltiplos logins
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
