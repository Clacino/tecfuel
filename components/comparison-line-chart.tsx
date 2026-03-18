import { View, Text, StyleSheet, Dimensions } from "react-native";
import { BarChart } from "react-native-chart-kit";
import { useColors } from "@/hooks/use-colors";

const { width } = Dimensions.get("window");

interface ComparisonLineChartProps {
  data: Array<{
    label: string;
    value: number;
  }>;
  title?: string;
}

export function ComparisonLineChart({ data, title }: ComparisonLineChartProps) {
  const colors = useColors();

  const chartData = {
    labels: data.map((_, index) => `Medição ${index + 1}`),
    datasets: [
      {
        data: data.map((item) => parseFloat(item.value.toFixed(2))),
        color: (opacity = 1) => colors.primary,
        strokeWidth: 3,
      },
    ],
  };

  const styles = StyleSheet.create({
    container: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    title: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
      marginBottom: 16,
    },
    legendContainer: {
      marginTop: 16,
      paddingTop: 16,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    legendItem: {
      marginBottom: 8,
    },
    legendLabel: {
      fontSize: 14,
      color: colors.foreground,
      fontWeight: "500",
    },
    legendValue: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 2,
    },
  });

  return (
    <View style={styles.container}>
      {title && <Text style={styles.title}>{title}</Text>}
      <BarChart
        data={chartData}
        width={width - 80}
        height={220}
        yAxisSuffix="%"
        chartConfig={{
          backgroundColor: colors.surface,
          backgroundGradientFrom: colors.surface,
          backgroundGradientTo: colors.surface,
          decimalPlaces: 2,
          color: (opacity = 1) => colors.primary,
          labelColor: (opacity = 1) => colors.muted,
          style: {
            borderRadius: 16,
          },
          barPercentage: 0.7,
        }}
        style={{
          borderRadius: 16,
        }}
        showValuesOnTopOfBars
      />
      <View style={styles.legendContainer}>
        {data.map((item, index) => (
          <View key={index} style={styles.legendItem}>
            <Text style={styles.legendLabel}>
              Medição {index + 1}: {item.value.toFixed(2)}% economia
            </Text>
            <Text style={styles.legendValue}>{item.label}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}
