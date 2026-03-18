import { View, Text, ScrollView, StyleSheet, Dimensions } from "react-native";
import { useMemo, useState, useEffect } from "react";
import { useFuelMulti } from "@/lib/fuel-context-multi";
import { useColors } from "@/hooks/use-colors";
import { ConsumptionChart } from "@/components/consumption-chart";
import { ComparisonBarChart } from "@/components/comparison-bar-chart";
import { calculateStats } from "@/lib/calculations-multi";
import { separateMeasurementsByTecfuel } from "@/lib/utils/measurement-filters";
import { formatAssetSubtitle } from "@/lib/utils/asset-formatters";
import { getAssetUnit, calculatePercentageDifference } from "@/lib/calculations";
import { getMeasurementsWithHistoricalComparison } from "@/lib/utils/savings-calculator";

const { width } = Dimensions.get("window");

export default function OverviewScreen() {
  const { assets, measurements, settings } = useFuelMulti();
  const colors = useColors();
  const [dieselPrice, setDieselPrice] = useState(6.5); // Valor padrão

  // Busca o preço do diesel em tempo real
  useEffect(() => {
    const fetchDieselPrice = async () => {
      try {
        const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
        const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

        if (!supabaseUrl || !supabaseAnonKey) {
          console.warn("Variáveis de ambiente do Supabase não configuradas");
          return;
        }

        const apiUrl = `${supabaseUrl}/functions/v1/get-diesel-price`;
        const response = await fetch(apiUrl, {
          headers: {
            'Authorization': `Bearer ${supabaseAnonKey}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const data = await response.json();
          if (data.price && data.price > 0) {
            setDieselPrice(data.price);
            console.log(`Preço do diesel atualizado: R$ ${data.price} (${data.source})`);
          }
        }
      } catch (error) {
        console.error("Erro ao buscar preço do diesel:", error);
      }
    };

    fetchDieselPrice();
  }, []);

  // Memoize stats calculation
  const stats = useMemo(() => calculateStats(measurements), [measurements]);

  // Separate measurements with memoization
  const { withTecfuel: measurementsWithTecfuel, withoutTecfuel: measurementsWithoutTecfuel } = useMemo(
    () => separateMeasurementsByTecfuel(measurements),
    [measurements]
  );

  const tecfuelStats = useMemo(() => calculateStats(measurementsWithTecfuel), [measurementsWithTecfuel]);
  const standardStats = useMemo(() => calculateStats(measurementsWithoutTecfuel), [measurementsWithoutTecfuel]);

  const tecfuelAverage = tecfuelStats.overallAverage;
  const standardAverage = standardStats.overallAverage;

  // Calcula economia considerando medições tradicionais E medições com média histórica
  const { savingsPercentage, litersSaved, financialSavings } = useMemo(() => {
    // Primeiro, tenta calcular usando medições tradicionais (com/sem TECFUEL)
    if (standardAverage > 0 && tecfuelAverage > 0) {
      const savingsPct = ((tecfuelAverage - standardAverage) / standardAverage) * 100;
      const liters = savingsPct > 0 ? tecfuelStats.totalLiters * (savingsPct / 100) : 0;
      const financial = liters * dieselPrice;
      return { savingsPercentage: savingsPct, litersSaved: liters, financialSavings: financial };
    }

    // Se não houver medições tradicionais, usa medições com média histórica
    const historicalComparisons = getMeasurementsWithHistoricalComparison(measurements);

    if (historicalComparisons.length > 0) {
      // Calcula a média das economias percentuais
      const avgSavingsPct = historicalComparisons.reduce((sum, item) => sum + item.savingsPercentage, 0) / historicalComparisons.length;

      // Calcula litros economizados baseado nas medições com média histórica
      const totalLitersHistorical = historicalComparisons.reduce((sum, item) => sum + item.measurement.liters, 0);
      const liters = avgSavingsPct > 0 ? totalLitersHistorical * (avgSavingsPct / 100) : 0;
      const financial = liters * dieselPrice;

      return { savingsPercentage: avgSavingsPct, litersSaved: liters, financialSavings: financial };
    }

    // Se não houver nenhum tipo de comparação, retorna zeros
    return { savingsPercentage: 0, litersSaved: 0, financialSavings: 0 };
  }, [tecfuelAverage, standardAverage, tecfuelStats.totalLiters, measurements, dieselPrice]);

  // Memoize asset stats calculation
  const assetStats = useMemo(() => {
    return assets.map((asset) => {
      const assetMeasurements = measurements.filter((m) => m.assetId === asset.id);
      const assetCalculations = calculateStats(assetMeasurements);
      return {
        asset,
        stats: assetCalculations,
        measurementCount: assetMeasurements.length,
      };
    }).filter((item) => item.measurementCount > 0);
  }, [assets, measurements]);

  // Memoize performance highlights calculation
  const performanceHighlights = useMemo(() => {
    const assetStatsWithTecfuel = assets.map((asset) => {
      const assetMeasurementsWithTecfuel = measurements.filter(
        (m) => m.assetId === asset.id && m.usedTecfuel
      );
      if (assetMeasurementsWithTecfuel.length === 0) return null;

      const assetTecfuelStats = calculateStats(assetMeasurementsWithTecfuel);
      return {
        asset,
        average: assetTecfuelStats.overallAverage,
        measurementCount: assetMeasurementsWithTecfuel.length,
      };
    }).filter((item): item is NonNullable<typeof item> => item !== null && item.measurementCount > 0);

    const assetPerformances = assetStatsWithTecfuel.map((item) => {
      const percentageDiff = calculatePercentageDifference(
        item.average,
        tecfuelAverage,
        item.asset.type
      );
      return {
        ...item,
        percentageDiff,
      };
    });

    // Critérios claros:
    // - Top Performances: >= 3% acima da média
    // - Necessitam Atenção: <= -3% abaixo da média
    const needsAttention = assetPerformances.filter((item) => item.percentageDiff <= -3);
    const topPerformances = assetPerformances.filter((item) => item.percentageDiff >= 3);

    // Só mostra o quadro se houver ativos que atendam aos critérios
    const shouldShow = needsAttention.length > 0 || topPerformances.length > 0;

    return {
      needsAttention: needsAttention,
      topPerformances: topPerformances,
      show: shouldShow,
    };
  }, [assets, measurements, tecfuelAverage]);

  const { needsAttention: finalNeedsAttention, topPerformances: finalTopPerformances, show: showPerformanceHighlights } = performanceHighlights;

  // Memoize styles to prevent recreation on every render
  const styles = useMemo(() => StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      padding: 24,
      paddingBottom: 100,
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
      fontSize: 20,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 16,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginBottom: 24,
      marginHorizontal: -8,
    },
    statCard: {
      flex: 1,
      minWidth: '45%',
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      margin: 8,
    },
    statValue: {
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.foreground,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 14,
      color: colors.muted,
    },
    assetList: {
    },
    assetCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 16,
    },
    assetHeader: {
      marginBottom: 12,
    },
    assetName: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 4,
    },
    assetCode: {
      fontSize: 14,
      color: colors.muted,
    },
    assetStatsRow: {
      flexDirection: 'row',
      marginTop: 8,
      marginHorizontal: -6,
    },
    assetStatItem: {
      flex: 1,
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 12,
      marginHorizontal: 6,
    },
    assetStatValue: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.foreground,
    },
    assetStatLabel: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 4,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 60,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.foreground,
      marginBottom: 8,
    },
    emptyText: {
      fontSize: 16,
      color: colors.muted,
      textAlign: 'center',
    },
    highlightsContainer: {
      flexDirection: 'row',
      marginHorizontal: -8,
    },
    highlightBox: {
      flex: 1,
      borderRadius: 16,
      padding: 16,
      borderWidth: 2,
      marginHorizontal: 8,
    },
    highlightHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 12,
    },
    highlightIcon: {
      fontSize: 20,
      marginRight: 8,
    },
    highlightTitle: {
      fontSize: 16,
      fontWeight: '600',
    },
    highlightItemCard: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 12,
      marginBottom: 8,
    },
    highlightItemName: {
      fontSize: 14,
      fontWeight: '600',
      marginBottom: 2,
    },
    highlightItemSubtitle: {
      fontSize: 11,
      marginBottom: 4,
      opacity: 0.7,
    },
    highlightItemValue: {
      fontSize: 18,
      fontWeight: 'bold',
      marginBottom: 2,
    },
    highlightItemDiff: {
      fontSize: 12,
    },
  }), [colors]);

  if (measurements.length === 0) {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Dashboard</Text>
            <Text style={styles.subtitle}>Relatórios e comparações detalhadas</Text>
          </View>
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>Nenhuma medição encontrada</Text>
            <Text style={styles.emptyText}>
              Adicione medições de combustível para visualizar análises e comparações
            </Text>
          </View>
        </ScrollView>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Dashboard</Text>
          <Text style={styles.subtitle}>Relatórios e comparações detalhadas</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Resumo Geral</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {tecfuelAverage > 0 ? tecfuelAverage.toFixed(2) : "0.00"}
              </Text>
              <Text style={styles.statLabel}>Média Geral com TECFUEL (km/l)</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {savingsPercentage > 0 ? `${savingsPercentage.toFixed(2)}%` : "0.00%"}
              </Text>
              <Text style={styles.statLabel}>Economia Percentual Média</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                {litersSaved > 0 ? litersSaved.toFixed(1) : "0.0"}
              </Text>
              <Text style={styles.statLabel}>Litros Economizados Estimado</Text>
            </View>
            <View style={styles.statCard}>
              <Text style={styles.statValue}>
                R$ {financialSavings > 0 ? financialSavings.toFixed(2) : "0.00"}
              </Text>
              <Text style={styles.statLabel}>Economia Financeira Estimada</Text>
            </View>
          </View>
        </View>

        {showPerformanceHighlights && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Destaques de Performance</Text>
            <View style={styles.highlightsContainer}>
              {/* Necessitam Atenção */}
              <View style={[
                styles.highlightBox,
                {
                  backgroundColor: '#FEF3C7',
                  borderColor: '#F59E0B',
                }
              ]}>
                <View style={styles.highlightHeader}>
                  <Text style={styles.highlightIcon}>⚠️</Text>
                  <Text style={[styles.highlightTitle, { color: '#92400E' }]}>
                    Necessitam Atenção
                  </Text>
                </View>
                {finalNeedsAttention.length > 0 ? (
                  finalNeedsAttention.map((item) => (
                    <View key={item.asset.id} style={styles.highlightItemCard}>
                      <Text style={[styles.highlightItemName, { color: colors.foreground }]}>
                        {item.asset.name}
                      </Text>
                      <Text style={[styles.highlightItemSubtitle, { color: colors.foreground }]}>
                        {formatAssetSubtitle(item.asset.subType, item.asset.brand, item.asset.model)}
                      </Text>
                      <Text style={[styles.highlightItemValue, { color: '#92400E' }]}>
                        {item.average.toFixed(2)} {getAssetUnit(item.asset.type, item.asset.customUnit)}
                      </Text>
                      <Text style={[styles.highlightItemDiff, { color: '#B45309' }]}>
                        {item.percentageDiff.toFixed(1)}% vs média
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={[styles.emptyText, { color: '#92400E', fontSize: 13 }]}>
                    Nenhum equipamento necessita atenção
                  </Text>
                )}
              </View>

              {/* Top Performances */}
              <View style={[
                styles.highlightBox,
                {
                  backgroundColor: '#D1FAE5',
                  borderColor: '#10B981',
                }
              ]}>
                <View style={styles.highlightHeader}>
                  <Text style={styles.highlightIcon}>🏆</Text>
                  <Text style={[styles.highlightTitle, { color: '#065F46' }]}>
                    Top Performances
                  </Text>
                </View>
                {finalTopPerformances.length > 0 ? (
                  finalTopPerformances.map((item) => (
                    <View key={item.asset.id} style={styles.highlightItemCard}>
                      <Text style={[styles.highlightItemName, { color: colors.foreground }]}>
                        {item.asset.name}
                      </Text>
                      <Text style={[styles.highlightItemSubtitle, { color: colors.foreground }]}>
                        {formatAssetSubtitle(item.asset.subType, item.asset.brand, item.asset.model)}
                      </Text>
                      <Text style={[styles.highlightItemValue, { color: '#065F46' }]}>
                        {item.average.toFixed(2)} {getAssetUnit(item.asset.type, item.asset.customUnit)}
                      </Text>
                      <Text style={[styles.highlightItemDiff, { color: '#047857' }]}>
                        {item.percentageDiff > 0 ? '+' : ''}{item.percentageDiff.toFixed(1)}% vs média
                      </Text>
                    </View>
                  ))
                ) : (
                  <Text style={[styles.emptyText, { color: '#065F46', fontSize: 13 }]}>
                    Nenhuma performance excepcional ainda
                  </Text>
                )}
              </View>
            </View>
          </View>
        )}

        {measurements.length > 0 && (
          <View style={styles.section}>
            <ConsumptionChart
              measurements={measurements}
              title="Evolução do Consumo"
            />
          </View>
        )}

        {measurements.length > 0 && (
          <View style={styles.section}>
            <ComparisonBarChart
              measurements={measurements}
              title="Comparação com e sem TECFUEL"
            />
          </View>
        )}
      </ScrollView>
    </View>
  );
}
