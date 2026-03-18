import { useState } from "react";
import { View, Text, Dimensions, ScrollView, StyleSheet } from "react-native";
import { LineChart } from "react-native-chart-kit";
import { useColors } from "@/hooks/use-colors";
import type { FuelMeasurement } from "@/lib/types";
import { formatConsumption, formatConsumptionWithUnit } from "@/lib/calculations";
import { PeriodSelector, filterMeasurementsByPeriod, type Period } from "@/components/period-selector";
import type { AssetType } from "@/lib/types";

interface ConsumptionChartProps {
  measurements: FuelMeasurement[];
  title?: string;
  assetType?: AssetType;
  customUnit?: string;
  preferredUnit?: "km/l" | "l/100km";
}

export function ConsumptionChart({
  measurements,
  title = "Evolução do Consumo",
  assetType = "vehicle",
  customUnit,
  preferredUnit = "km/l"
}: ConsumptionChartProps) {
  const colors = useColors();
  const screenWidth = Dimensions.get("window").width;
  const [selectedPeriod, setSelectedPeriod] = useState<Period>("all");

  const styles = StyleSheet.create({
    container: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    chartTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 16,
    },
    emptyText: {
      fontSize: 14,
      color: colors.muted,
      textAlign: 'center',
      paddingVertical: 32,
    },
    legendContainer: {
      marginBottom: 16,
    },
    legendRow: {
      flexDirection: 'row',
      marginBottom: 8,
    },
    legendItem: {
      flexDirection: 'row',
      alignItems: 'center',
      marginRight: 16,
    },
    legendDot: {
      width: 12,
      height: 12,
      borderRadius: 6,
      marginRight: 6,
    },
    legendText: {
      fontSize: 12,
      color: colors.muted,
    },
    legendNote: {
      fontSize: 11,
      color: colors.muted,
      fontStyle: 'italic',
    },
    statsContainer: {
      flexDirection: 'row',
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
      marginHorizontal: -8,
    },
    statItem: {
      flex: 1,
      marginHorizontal: 8,
    },
    statLabel: {
      fontSize: 12,
      color: colors.muted,
      marginBottom: 4,
    },
    statValue: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
    },
    statValueSuccess: {
      color: '#10b981',
    },
    statValueError: {
      color: '#ef4444',
    },
  });

  // Filtra medições pelo período selecionado
  const filteredMeasurements = filterMeasurementsByPeriod(measurements, selectedPeriod);

  if (filteredMeasurements.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.chartTitle}>{title}</Text>
        <Text style={styles.emptyText}>
          Nenhuma medição disponível para exibir gráfico
        </Text>
      </View>
    );
  }

  // Ordena por data (mais antigas primeiro para o gráfico)
  const sortedMeasurements = [...filteredMeasurements].sort((a, b) => 
    new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Separa medições com e sem TECFUEL desde o início
  const withTecfuelAll = sortedMeasurements.filter(m => m.usedTecfuel);
  const withoutTecfuelAll = sortedMeasurements.filter(m => !m.usedTecfuel);

  // Prepara dados para o gráfico - pega as últimas N de cada tipo independentemente
  const maxDataPoints = 10;
  const recentWithTecfuel = withTecfuelAll.slice(-maxDataPoints);
  const recentWithoutTecfuel = withoutTecfuelAll.slice(-maxDataPoints);

  // Valida se há dados
  if (recentWithTecfuel.length === 0 && recentWithoutTecfuel.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.chartTitle}>{title}</Text>
        <Text style={styles.emptyText}>
          Nenhuma medição disponível para exibir gráfico
        </Text>
      </View>
    );
  }

  // Determina o número máximo de pontos para o eixo X
  const maxPoints = Math.max(recentWithTecfuel.length, recentWithoutTecfuel.length);
  const labels = Array.from({ length: maxPoints }, (_, i) => `${i + 1}`);

  // Extrai dados de consumo validados
  const withTecfuelData = recentWithTecfuel.map(m => m.consumption).filter(c => !isNaN(c) && isFinite(c));
  const withoutTecfuelData = recentWithoutTecfuel.map(m => m.consumption).filter(c => !isNaN(c) && isFinite(c));

  // Valida se há dados válidos
  if (withTecfuelData.length === 0 && withoutTecfuelData.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.chartTitle}>{title}</Text>
        <Text style={styles.emptyText}>
          Dados de consumo inválidos
        </Text>
      </View>
    );
  }

  const hasWithTecfuelData = withTecfuelData.length > 0;
  const hasWithoutTecfuelData = withoutTecfuelData.length > 0;
  const hasBothTypes = hasWithTecfuelData && hasWithoutTecfuelData;

  // Calcula min/max para o eixo Y usando todos os valores válidos
  const allValidData = [...withTecfuelData, ...withoutTecfuelData];
  const minValue = Math.min(...allValidData);
  const maxValue = Math.max(...allValidData);
  const padding = (maxValue - minValue) * 0.1 || 1;

  const chartWidth = Math.max(screenWidth - 48, maxPoints * 50);

  // Cria datasets - cada linha terá seus próprios pontos independentes
  const datasets = [];

  if (hasWithTecfuelData) {
    // Preenche array com os dados de TECFUEL, completando com valores do último ponto se necessário
    const tecfuelArray = [...withTecfuelData];
    while (tecfuelArray.length < maxPoints) {
      tecfuelArray.push(tecfuelArray[tecfuelArray.length - 1] || 0);
    }

    datasets.push({
      data: tecfuelArray.slice(0, maxPoints),
      color: (opacity = 1) => "#10b981",
      strokeWidth: 3,
      withDots: true,
    });
  }

  if (hasWithoutTecfuelData) {
    // Preenche array com os dados sem TECFUEL, completando com valores do último ponto se necessário
    const withoutArray = [...withoutTecfuelData];
    while (withoutArray.length < maxPoints) {
      withoutArray.push(withoutArray[withoutArray.length - 1] || 0);
    }

    datasets.push({
      data: withoutArray.slice(0, maxPoints),
      color: (opacity = 1) => "#ef4444",
      strokeWidth: 3,
      withDots: true,
    });
  }

  // Garante que sempre há pelo menos um dataset
  if (datasets.length === 0) {
    datasets.push({
      data: Array(maxPoints).fill(0),
      color: (opacity = 1) => colors.primary,
      strokeWidth: 3,
    });
  }

  const legendItems = [];
  if (hasBothTypes) {
    legendItems.push("Com TECFUEL", "Sem TECFUEL");
  } else if (hasWithTecfuelData) {
    legendItems.push("Com TECFUEL");
  } else if (hasWithoutTecfuelData) {
    legendItems.push("Sem TECFUEL");
  }

  return (
    <View style={styles.container}>
      <Text style={styles.chartTitle}>{title}</Text>

      {/* Seletor de Período */}
      <PeriodSelector selectedPeriod={selectedPeriod} onPeriodChange={setSelectedPeriod} />

      {/* Legendas */}
      <View style={styles.legendContainer}>
        <View style={styles.legendRow}>
          {hasWithTecfuelData && (
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#10b981' }]} />
              <Text style={styles.legendText}>Com TECFUEL</Text>
            </View>
          )}
          {hasWithoutTecfuelData && (
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: '#ef4444' }]} />
              <Text style={styles.legendText}>Sem TECFUEL</Text>
            </View>
          )}
        </View>
        {hasBothTypes && (
          <Text style={styles.legendNote}>
            Cada linha representa a sequência de suas próprias medições
          </Text>
        )}
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        <LineChart
          data={{
            labels: labels,
            datasets: datasets,
            legend: legendItems.length > 0 ? legendItems : undefined,
          }}
          width={chartWidth}
          height={220}
          yAxisSuffix=""
          yAxisInterval={1}
          fromZero={false}
          segments={5}
          chartConfig={{
            backgroundColor: colors.surface,
            backgroundGradientFrom: colors.surface,
            backgroundGradientTo: colors.surface,
            decimalPlaces: 1,
            color: (opacity = 1) => colors.primary,
            labelColor: (opacity = 1) => colors.muted,
            style: {
              borderRadius: 16,
            },
            propsForDots: {
              r: "4",
              strokeWidth: "2",
            },
            propsForBackgroundLines: {
              strokeDasharray: "",
              stroke: colors.border,
              strokeWidth: 1,
            },
          }}
          bezier
          style={{
            marginVertical: 8,
            borderRadius: 16,
          }}
        />
      </ScrollView>

      {/* Estatísticas rápidas */}
      <View style={styles.statsContainer}>
        <View style={styles.statItem}>
          <Text style={styles.statLabel}>Média Geral</Text>
          <Text style={styles.statValue}>
            {formatConsumptionWithUnit(
              allValidData.reduce((a, b) => a + b, 0) / allValidData.length,
              assetType,
              customUnit,
              preferredUnit
            )}
          </Text>
        </View>
        {hasWithTecfuelData && (
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Com TECFUEL ({withTecfuelData.length})</Text>
            <Text style={[styles.statValue, styles.statValueSuccess]}>
              {formatConsumptionWithUnit(
                withTecfuelData.reduce((sum, c) => sum + c, 0) / withTecfuelData.length,
                assetType,
                customUnit,
                preferredUnit
              )}
            </Text>
          </View>
        )}
        {hasWithoutTecfuelData && (
          <View style={styles.statItem}>
            <Text style={styles.statLabel}>Sem TECFUEL ({withoutTecfuelData.length})</Text>
            <Text style={[styles.statValue, styles.statValueError]}>
              {formatConsumptionWithUnit(
                withoutTecfuelData.reduce((sum, c) => sum + c, 0) / withoutTecfuelData.length,
                assetType,
                customUnit,
                preferredUnit
              )}
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
