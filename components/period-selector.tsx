import { View, Text, Pressable } from "react-native";
import { useColors } from "@/hooks/use-colors";

export type Period = "week" | "month" | "quarter" | "year" | "all";

interface PeriodSelectorProps {
  selectedPeriod: Period;
  onPeriodChange: (period: Period) => void;
}

const periods: { value: Period; label: string }[] = [
  { value: "week", label: "Semana" },
  { value: "month", label: "Mês" },
  { value: "quarter", label: "Trimestre" },
  { value: "year", label: "Ano" },
  { value: "all", label: "Tudo" },
];

export function PeriodSelector({ selectedPeriod, onPeriodChange }: PeriodSelectorProps) {
  const colors = useColors();

  return (
    <View className="flex-row gap-2 mb-4">
      {periods.map((period) => {
        const isSelected = selectedPeriod === period.value;
        return (
          <Pressable
            key={period.value}
            onPress={() => onPeriodChange(period.value)}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
            })}
            className={`flex-1 py-2 px-3 rounded-lg border ${
              isSelected
                ? "bg-primary border-primary"
                : "bg-surface border-border"
            }`}
          >
            <Text
              className={`text-xs font-semibold text-center ${
                isSelected ? "text-white" : "text-muted"
              }`}
            >
              {period.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

/**
 * Filtra medições baseado no período selecionado
 * Aceita objetos com 'timestamp' (number) ou 'date' (string)
 */
export function filterMeasurementsByPeriod<T extends { timestamp?: number; date?: string }>(
  measurements: T[],
  period: Period
): T[] {
  if (period === "all") {
    return measurements;
  }

  const now = new Date();
  const cutoffDate = new Date();

  switch (period) {
    case "week":
      cutoffDate.setDate(now.getDate() - 7);
      break;
    case "month":
      cutoffDate.setMonth(now.getMonth() - 1);
      break;
    case "quarter":
      cutoffDate.setMonth(now.getMonth() - 3);
      break;
    case "year":
      cutoffDate.setFullYear(now.getFullYear() - 1);
      break;
  }

  return measurements.filter((m) => {
    const measurementDate = m.timestamp ? new Date(m.timestamp) : m.date ? new Date(m.date) : null;
    return measurementDate && measurementDate >= cutoffDate;
  });
}
