import { View, Text, ScrollView, TouchableOpacity, Pressable, Platform, StyleSheet } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ConsumptionChart } from "@/components/consumption-chart";
import { useFuelMulti } from "@/lib/fuel-context-multi";
import { useColors } from "@/hooks/use-colors";
import {
  calculateStats,
  calculateComparison,
  getRecentMeasurements,
  formatDateTime,
  formatConsumption,
  formatConsumptionWithUnit,
} from "@/lib/calculations";

export default function AssetDashboardScreen() {
  const { selectedAsset, selectedAssetMeasurements, settings, selectAsset } = useFuelMulti();
  const colors = useColors();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    centerContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: 24,
    },
    centerContent: {
      marginBottom: 24,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.foreground,
      textAlign: 'center',
    },
    emptySubtitle: {
      fontSize: 16,
      color: colors.muted,
      textAlign: 'center',
    },
    selectButton: {
      backgroundColor: colors.primary,
      borderRadius: 999,
      paddingHorizontal: 32,
      paddingVertical: 16,
    },
    selectButtonText: {
      color: '#ffffff',
      fontWeight: '600',
      fontSize: 16,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    content: {
      padding: 24,
    },
    section: {
      marginBottom: 12,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    backButton: {
      marginRight: 12,
    },
    headerInfo: {
      flex: 1,
    },
    editButton: {
      padding: 8,
      marginLeft: 8,
      borderRadius: 8,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    assetName: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.foreground,
    },
    assetCode: {
      fontSize: 14,
      color: colors.muted,
    },
    primaryCard: {
      backgroundColor: colors.primary,
      borderRadius: 24,
      padding: 24,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 12,
      elevation: 4,
    },
    primaryCardLabel: {
      color: 'rgba(255, 255, 255, 0.8)',
      fontSize: 14,
      fontWeight: '500',
      marginBottom: 8,
    },
    primaryCardValue: {
      color: '#ffffff',
      fontSize: 48,
      fontWeight: 'bold',
      marginBottom: 16,
    },
    comparisonCard: {
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
      borderRadius: 12,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    comparisonInfo: {
      flex: 1,
    },
    comparisonTitle: {
      color: '#ffffff',
      fontSize: 12,
      fontWeight: '500',
      marginBottom: 4,
    },
    comparisonSubtitle: {
      color: 'rgba(255, 255, 255, 0.8)',
      fontSize: 12,
    },
    comparisonBadge: {
      paddingHorizontal: 12,
      paddingVertical: 8,
      borderRadius: 8,
    },
    comparisonBadgePositive: {
      backgroundColor: 'rgba(52, 199, 89, 0.3)',
    },
    comparisonBadgeNegative: {
      backgroundColor: 'rgba(255, 59, 48, 0.3)',
    },
    comparisonBadgeNeutral: {
      backgroundColor: 'rgba(142, 142, 147, 0.3)',
    },
    comparisonPercent: {
      color: '#ffffff',
      fontWeight: 'bold',
      fontSize: 18,
    },
    statsRow: {
      flexDirection: 'row',
      marginHorizontal: -6,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginHorizontal: 6,
    },
    statLabel: {
      color: colors.muted,
      fontSize: 12,
      fontWeight: '500',
      marginBottom: 4,
    },
    statValue: {
      color: colors.foreground,
      fontSize: 24,
      fontWeight: 'bold',
    },
    sectionHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.foreground,
    },
    sectionLink: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: '500',
    },
    measurementsList: {
      marginBottom: 12,
    },
    historyButton: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 16,
    },
    historyButtonIcon: {
      marginRight: 8,
    },
    historyButtonText: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '600',
    },
    measurementCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 12,
    },
    measurementInfo: {
      flex: 1,
    },
    measurementValue: {
      color: colors.foreground,
      fontSize: 16,
      fontWeight: '600',
      marginBottom: 4,
    },
    measurementDate: {
      color: colors.muted,
      fontSize: 12,
    },
    measurementBadge: {
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 999,
    },
    measurementBadgeTecfuel: {
      backgroundColor: colors.success + '33',
    },
    measurementBadgeStandard: {
      backgroundColor: colors.muted + '33',
    },
    measurementBadgeText: {
      fontSize: 12,
      fontWeight: '500',
    },
    measurementBadgeTextTecfuel: {
      color: colors.success,
    },
    measurementBadgeTextStandard: {
      color: colors.muted,
    },
    fab: {
      position: 'absolute',
      bottom: 24,
      right: 24,
      backgroundColor: colors.primary,
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
    emptyStateIcon: {
      width: 96,
      height: 96,
      backgroundColor: colors.primary + '1A',
      borderRadius: 48,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 12,
    },
    emptyStateTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.foreground,
      textAlign: 'center',
      marginBottom: 8,
    },
    emptyStateText: {
      fontSize: 16,
      color: colors.muted,
      textAlign: 'center',
      maxWidth: 400,
    },
    addButton: {
      backgroundColor: colors.primary,
      borderRadius: 999,
      paddingHorizontal: 32,
      paddingVertical: 16,
      flexDirection: 'row',
      alignItems: 'center',
    },
    addButtonIcon: {
      marginRight: 8,
    },
    addButtonText: {
      color: '#ffffff',
      fontWeight: '600',
      fontSize: 16,
    },
  });

  if (!selectedAsset) {
    return (
      <View style={styles.container}>
        <View style={styles.centerContainer}>
          <Text style={styles.emptyTitle}>Nenhum ativo selecionado</Text>
          <Text style={styles.emptySubtitle}>
            Selecione um ativo para visualizar suas medições e estatísticas
          </Text>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/assets" as any)}
            style={styles.selectButton}
          >
            <Text style={styles.selectButtonText}>Selecionar Ativo</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const stats = calculateStats(selectedAssetMeasurements, selectedAsset.type);
  const comparison = calculateComparison(
    selectedAssetMeasurements,
    settings.useHistoricalComparison,
    settings.historicalAverage,
    selectedAsset.type
  );
  const recentMeasurements = getRecentMeasurements(selectedAssetMeasurements, 3);

  // Debug: log para verificar valores
  console.log('🔍 [Asset Dashboard] Debug:', {
    useHistoricalComparison: settings.useHistoricalComparison,
    historicalAverage: settings.historicalAverage,
    assetType: selectedAsset.type,
    measurementsCount: selectedAssetMeasurements.length,
    overallAverage: stats.overallAverage,
    comparison: comparison,
    shouldShowCard: settings.useHistoricalComparison && settings.historicalAverage && selectedAssetMeasurements.length > 0,
  });

  const handleAddMeasurement = async () => {
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push("/(tabs)/add-measurement");
  };

  const handleBackToAssets = async () => {
    await selectAsset(null);
    router.push("/(tabs)/assets" as any);
  };

  const handleEditAsset = async () => {
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    router.push(`/asset-form?id=${selectedAsset.id}` as any);
  };

  if (selectedAssetMeasurements.length === 0) {
    return (
      <View style={styles.container}>
        <View style={[styles.content, { flex: 1 }]}>
          <View style={styles.header}>
            <TouchableOpacity onPress={handleBackToAssets} style={styles.backButton}>
              <IconSymbol name="chevron.left" size={24} color={colors.primary} />
            </TouchableOpacity>
            <View style={styles.headerInfo}>
              <Text style={styles.assetName}>{selectedAsset.name}</Text>
              <Text style={styles.assetCode}>{selectedAsset.code}</Text>
            </View>
            <TouchableOpacity onPress={handleEditAsset} style={styles.editButton}>
              <IconSymbol name="pencil" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={styles.centerContainer}>
            <View style={{ alignItems: 'center' }}>
              <View style={[styles.emptyStateIcon, styles.centerContent]}>
                <IconSymbol name="house.fill" size={48} color={colors.primary} />
              </View>
              <Text style={[styles.emptyStateTitle, styles.centerContent]}>Nenhuma medição ainda</Text>
              <Text style={[styles.emptyStateText, styles.centerContent]}>
                Comece adicionando a primeira medição de consumo para este ativo
              </Text>
            </View>

            <Pressable
              onPress={handleAddMeasurement}
              style={({ pressed }) => [
                styles.addButton,
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: pressed ? 0.9 : 1,
                }
              ]}
            >
              <View style={styles.addButtonIcon}>
                <IconSymbol name="plus" size={24} color="#ffffff" />
              </View>
              <Text style={styles.addButtonText}>Adicionar Medição</Text>
            </Pressable>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={[styles.header, styles.section]}>
            <TouchableOpacity onPress={handleBackToAssets} style={styles.backButton}>
              <IconSymbol name="chevron.left" size={24} color={colors.primary} />
            </TouchableOpacity>
            <View style={styles.headerInfo}>
              <Text style={styles.assetName}>{selectedAsset.name}</Text>
              <Text style={styles.assetCode}>{selectedAsset.code}</Text>
            </View>
            <TouchableOpacity onPress={handleEditAsset} style={styles.editButton}>
              <IconSymbol name="pencil" size={20} color={colors.primary} />
            </TouchableOpacity>
          </View>

          <View style={[styles.primaryCard, styles.section]}>
            <Text style={styles.primaryCardLabel}>
              {settings.useHistoricalComparison ? "Média Geral" : "Média com TECFUEL"}
            </Text>
            <Text style={styles.primaryCardValue}>
              {settings.useHistoricalComparison
                ? formatConsumptionWithUnit(
                    stats.overallAverage,
                    selectedAsset.type,
                    selectedAsset.customUnit,
                    settings.unit
                  )
                : stats.tecfuelCount > 0
                  ? formatConsumptionWithUnit(
                      stats.tecfuelAverage,
                      selectedAsset.type,
                      selectedAsset.customUnit,
                      settings.unit
                    )
                  : "—"}
            </Text>

            {settings.useHistoricalComparison && settings.historicalAverage && selectedAssetMeasurements.length > 0 ? (
              <View style={styles.comparisonCard}>
                <View style={styles.comparisonInfo}>
                  <Text style={styles.comparisonTitle}>{comparison.description}</Text>
                  <Text style={styles.comparisonSubtitle}>
                    {comparison.percentage === 0
                      ? "Igual à média histórica"
                      : comparison.isPositive
                        ? "Economia de consumo"
                        : "Aumento de consumo"}
                  </Text>
                </View>
                <View
                  style={[
                    styles.comparisonBadge,
                    comparison.percentage === 0
                      ? styles.comparisonBadgeNeutral
                      : comparison.isPositive
                        ? styles.comparisonBadgePositive
                        : styles.comparisonBadgeNegative
                  ]}
                >
                  <Text style={styles.comparisonPercent}>
                    {comparison.isPositive ? "+" : ""}
                    {comparison.percentage.toFixed(1)}%
                  </Text>
                </View>
              </View>
            ) : !settings.useHistoricalComparison && stats.tecfuelCount > 0 && stats.standardCount > 0 && stats.percentageDifference !== 0 ? (
              <View style={styles.comparisonCard}>
                <View style={styles.comparisonInfo}>
                  <Text style={styles.comparisonTitle}>vs sem TECFUEL</Text>
                  <Text style={styles.comparisonSubtitle}>
                    {stats.percentageDifference > 0 ? "Economia" : "Aumento"} de consumo
                  </Text>
                </View>
                <View
                  style={[
                    styles.comparisonBadge,
                    stats.percentageDifference > 0 ? styles.comparisonBadgePositive : styles.comparisonBadgeNegative
                  ]}
                >
                  <Text style={styles.comparisonPercent}>
                    {stats.percentageDifference > 0 ? "+" : ""}
                    {stats.percentageDifference.toFixed(1)}%
                  </Text>
                </View>
              </View>
            ) : null}
          </View>

          <View style={[styles.statsRow, styles.section]}>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Total KM</Text>
              <Text style={styles.statValue}>{stats.totalKilometers.toFixed(0)}</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statLabel}>Total Litros</Text>
              <Text style={styles.statValue}>{stats.totalLiters.toFixed(1)}</Text>
            </View>
          </View>

          {selectedAssetMeasurements.length > 0 && (
            <View style={styles.section}>
              <ConsumptionChart
                measurements={selectedAssetMeasurements}
                title="Evolução do Consumo"
                assetType={selectedAsset.type}
                customUnit={selectedAsset.customUnit}
                preferredUnit={settings.unit}
              />
            </View>
          )}

          {selectedAssetMeasurements.length > 0 && (
            <TouchableOpacity
              onPress={() => router.push("/measurement-history" as any)}
              style={styles.historyButton}
            >
              <View style={styles.historyButtonIcon}>
                <IconSymbol name="clock.fill" size={20} color={colors.primary} />
              </View>
              <Text style={styles.historyButtonText}>
                Histórico de Medições ({selectedAssetMeasurements.length})
              </Text>
            </TouchableOpacity>
          )}

          <View>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Últimas Medições</Text>
            </View>

            <View style={styles.measurementsList}>
              {recentMeasurements.map((measurement) => (
                <View
                  key={measurement.id}
                  style={styles.measurementCard}
                >
                  <View style={styles.measurementInfo}>
                    <Text style={styles.measurementValue}>
                      {formatConsumptionWithUnit(
                        measurement.consumption,
                        selectedAsset.type,
                        selectedAsset.customUnit,
                        settings.unit
                      )}
                    </Text>
                    <Text style={styles.measurementDate}>{formatDateTime(measurement.timestamp)}</Text>
                  </View>
                  <View
                    style={[
                      styles.measurementBadge,
                      measurement.usedTecfuel ? styles.measurementBadgeTecfuel : styles.measurementBadgeStandard
                    ]}
                  >
                    <Text
                      style={[
                        styles.measurementBadgeText,
                        measurement.usedTecfuel ? styles.measurementBadgeTextTecfuel : styles.measurementBadgeTextStandard
                      ]}
                    >
                      {measurement.usedTecfuel ? "Com TECFUEL" : "Sem TECFUEL"}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>

      <Pressable
        onPress={handleAddMeasurement}
        style={({ pressed }) => [
          styles.fab,
          {
            transform: [{ scale: pressed ? 0.95 : 1 }],
            opacity: pressed ? 0.9 : 1,
          }
        ]}
      >
        <IconSymbol name="plus" size={32} color="#ffffff" />
      </Pressable>
    </View>
  );
}
