import { View, Text, Dimensions } from "react-native";
import { BarChart } from "react-native-chart-kit";
import { useColors } from "@/hooks/use-colors";
import type { FuelMeasurement } from "@/lib/types";
import { formatConsumption, formatConsumptionWithUnit } from "@/lib/calculations";
import { separateMeasurementsByTecfuel, calculateAverageConsumption } from "@/lib/utils/measurement-filters";
import type { AssetType } from "@/lib/types";

interface ComparisonBarChartProps {
  measurements: FuelMeasurement[];
  title?: string;
  assetType?: AssetType;
  customUnit?: string;
  preferredUnit?: "km/l" | "l/100km";
}

export function ComparisonBarChart({
  measurements,
  title = "Comparação com e sem TECFUEL",
  assetType = "vehicle",
  customUnit,
  preferredUnit = "km/l"
}: ComparisonBarChartProps) {
  const colors = useColors();
  const screenWidth = Dimensions.get("window").width;
  
  if (measurements.length === 0) {
    return (
      <View className="bg-surface rounded-2xl p-6 border border-border">
        <Text className="text-lg font-semibold text-foreground mb-4">{title}</Text>
        <Text className="text-sm text-muted text-center py-8">
          Nenhuma medição disponível para comparação
        </Text>
      </View>
    );
  }

  // Separa medições com e sem TECFUEL usando utility
  const { withTecfuel, withoutTecfuel } = separateMeasurementsByTecfuel(measurements);

  // Calcula médias usando utility
  const avgWithTecfuel = calculateAverageConsumption(withTecfuel);
  const avgWithoutTecfuel = calculateAverageConsumption(withoutTecfuel);

  // Se não houver dados suficientes para comparação
  if (withTecfuel.length === 0 || withoutTecfuel.length === 0) {
    return (
      <View className="bg-surface rounded-2xl p-6 border border-border">
        <Text className="text-lg font-semibold text-foreground mb-4">{title}</Text>
        <Text className="text-sm text-muted text-center py-8">
          Adicione medições com e sem TECFUEL para visualizar o comparativo
        </Text>
      </View>
    );
  }

  // Calcula diferença percentual
  const percentageDiff = ((avgWithTecfuel - avgWithoutTecfuel) / avgWithoutTecfuel) * 100;

  const chartData = {
    labels: ["Sem TECFUEL", "Com TECFUEL"],
    datasets: [
      {
        data: [avgWithoutTecfuel, avgWithTecfuel],
        colors: [
          (opacity = 1) => colors.error, // Vermelho para sem TECFUEL
          (opacity = 1) => colors.success, // Verde para com TECFUEL
        ],
      },
    ],
  };

  return (
    <View className="bg-surface rounded-2xl p-6 border border-border">
      <Text className="text-lg font-semibold text-foreground mb-1">{title}</Text>
      <Text className="text-sm text-white mb-4" style={{ opacity: 0.9 }}>Consumo médio com e sem TECFUEL</Text>

      <BarChart
        data={chartData}
        width={screenWidth - 80}
        height={220}
        yAxisSuffix=" km/l"
        yAxisLabel=""
        fromZero
        showValuesOnTopOfBars
        chartConfig={{
          backgroundColor: colors.surface,
          backgroundGradientFrom: colors.surface,
          backgroundGradientTo: colors.surface,
          decimalPlaces: 2,
          color: (opacity = 1) => colors.primary,
          labelColor: (opacity = 1) => "#ffffff",
          style: {
            borderRadius: 16,
          },
          propsForBackgroundLines: {
            strokeDasharray: "",
            stroke: colors.border,
            strokeWidth: 1,
          },
          propsForLabels: {
            fontSize: 12,
            fontWeight: "600",
            fill: "#ffffff",
          },
          propsForVerticalLabels: {
            fontSize: 12,
            fontWeight: "600",
            fill: "#ffffff",
          },
        }}
        style={{
          marginVertical: 8,
          borderRadius: 16,
        }}
        withCustomBarColorFromData
        flatColor
      />

      {/* Estatísticas detalhadas */}
      <View className="mt-4 pt-4 border-t border-border">
        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center gap-2">
            <View className="w-4 h-4 rounded bg-error" />
            <Text className="text-sm text-muted">Sem TECFUEL</Text>
          </View>
          <View className="items-end">
            <Text className="text-base font-semibold text-foreground">
              {formatConsumptionWithUnit(avgWithoutTecfuel, assetType, customUnit, preferredUnit)}
            </Text>
            <Text className="text-xs text-muted">{withoutTecfuel.length} medições</Text>
          </View>
        </View>

        <View className="flex-row items-center justify-between mb-3">
          <View className="flex-row items-center gap-2">
            <View className="w-4 h-4 rounded bg-success" />
            <Text className="text-sm text-muted">Com TECFUEL</Text>
          </View>
          <View className="items-end">
            <Text className="text-base font-semibold text-foreground">
              {formatConsumptionWithUnit(avgWithTecfuel, assetType, customUnit, preferredUnit)}
            </Text>
            <Text className="text-xs text-muted">{withTecfuel.length} medições</Text>
          </View>
        </View>

        {/* Card de diferença percentual */}
        <View className={`mt-2 p-4 rounded-xl ${percentageDiff > 0 ? "bg-success/10" : "bg-error/10"}`}>
          <Text className="text-xs text-muted mb-1">Diferença</Text>
          <Text className={`text-2xl font-bold ${percentageDiff > 0 ? "text-success" : "text-error"}`}>
            {percentageDiff > 0 ? "+" : ""}
            {percentageDiff.toFixed(1)}%
          </Text>
          <Text className="text-xs text-muted mt-1">
            {percentageDiff > 0 ? "Economia" : "Aumento"} com TECFUEL
          </Text>
        </View>
      </View>
    </View>
  );
}
