import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from "react-native";
import { useState, useEffect, useRef } from "react";
import { Picker } from "@react-native-picker/picker";
import { useFuelMulti } from "@/lib/fuel-context-multi";
import { useColors } from "@/hooks/use-colors";
import { ComparisonLineChart } from "@/components/comparison-line-chart";
import { loadRoutes, loadWeatherConditions, loadWeightCategories } from "@/lib/storage-measurement-options";
import { calculateSavingsPercentage as calculateSavings, getMeasurementsWithHistoricalComparison } from "@/lib/utils/savings-calculator";
import type { Route, WeatherConditionOption, WeightCategoryOption } from "@/lib/types";

interface ComparisonFilter {
  assetId: string;
  route?: string;
  weatherCondition?: string;
  weightCategory?: string;
}

interface ComparisonMeasurement {
  filter: ComparisonFilter;
  label: string;
  savingsPercentage: number;
}

export default function AnalysisScreen() {
  const { assets, measurements, settings } = useFuelMulti();
  const colors = useColors();
  const scrollViewRef = useRef<ScrollView>(null);

  const [showComparison, setShowComparison] = useState(false);
  const [comparisons, setComparisons] = useState<ComparisonMeasurement[]>([]);
  const [historicalComparisons, setHistoricalComparisons] = useState<Array<{ label: string; value: number }>>([]);
  const [currentFilter, setCurrentFilter] = useState<ComparisonFilter>({
    assetId: "",
    route: undefined,
    weatherCondition: undefined,
    weightCategory: undefined,
  });

  const [routes, setRoutes] = useState<Route[]>([]);
  const [weatherConditions, setWeatherConditions] = useState<WeatherConditionOption[]>([]);
  const [weightCategories, setWeightCategories] = useState<WeightCategoryOption[]>([]);

  useEffect(() => {
    loadOptions();
  }, []);

  // Carrega automaticamente as medições com média histórica
  useEffect(() => {
    const historicalData = getMeasurementsWithHistoricalComparison(measurements);
    if (historicalData.length > 0) {
      const chartData = historicalData.map((item, index) => ({
        label: new Date(item.measurement.timestamp).toLocaleDateString('pt-BR'),
        value: item.savingsPercentage,
      }));
      setHistoricalComparisons(chartData);
    } else {
      setHistoricalComparisons([]);
    }
  }, [measurements]);

  async function loadOptions() {
    const [routesData, weatherData, weightData] = await Promise.all([
      loadRoutes(),
      loadWeatherConditions(),
      loadWeightCategories(),
    ]);
    setRoutes(routesData);
    setWeatherConditions(weatherData);
    setWeightCategories(weightData);
  }

  function calculateSavingsPercentage(filter: ComparisonFilter): number {
    // Use the new utility function to calculate savings
    const result = calculateSavings(measurements, {
      assetId: filter.assetId,
      route: filter.route,
      weatherCondition: filter.weatherCondition as any,
      weightCategory: filter.weightCategory as any,
    });

    return result.savingsPercentage;
  }

  function createLabel(filter: ComparisonFilter): string {
    const asset = assets.find((a) => a.id === filter.assetId);
    const parts: string[] = [];

    if (asset) parts.push(asset.name);
    if (filter.weightCategory) parts.push(filter.weightCategory);
    if (filter.route) parts.push(filter.route);
    if (filter.weatherCondition) parts.push(filter.weatherCondition);

    return parts.join(" - ");
  }

  function addComparison() {
    if (!currentFilter.assetId) {
      Alert.alert("Atenção", "Selecione um ativo");
      return;
    }

    // Filtra medições com os critérios selecionados
    let filteredWithTecfuel = measurements.filter(
      (m) => m.assetId === currentFilter.assetId && m.usedTecfuel === true
    );
    let filteredWithoutTecfuel = measurements.filter(
      (m) => m.assetId === currentFilter.assetId && m.usedTecfuel === false
    );

    if (currentFilter.route) {
      filteredWithTecfuel = filteredWithTecfuel.filter((m) => m.route === currentFilter.route);
      filteredWithoutTecfuel = filteredWithoutTecfuel.filter((m) => m.route === currentFilter.route);
    }
    if (currentFilter.weatherCondition) {
      filteredWithTecfuel = filteredWithTecfuel.filter(
        (m) => m.weatherConditions === currentFilter.weatherCondition
      );
      filteredWithoutTecfuel = filteredWithoutTecfuel.filter(
        (m) => m.weatherConditions === currentFilter.weatherCondition
      );
    }
    if (currentFilter.weightCategory) {
      filteredWithTecfuel = filteredWithTecfuel.filter((m) => m.weight === currentFilter.weightCategory);
      filteredWithoutTecfuel = filteredWithoutTecfuel.filter(
        (m) => m.weight === currentFilter.weightCategory
      );
    }

    // Verifica se há medições suficientes
    if (filteredWithTecfuel.length === 0 && filteredWithoutTecfuel.length === 0) {
      Alert.alert(
        "Atenção",
        "Nenhuma medição encontrada com os filtros selecionados."
      );
      return;
    }

    if (filteredWithTecfuel.length === 0) {
      Alert.alert(
        "Atenção",
        `Foram encontradas ${filteredWithoutTecfuel.length} medição(ões) SEM TECFUEL, mas nenhuma medição COM TECFUEL com os filtros selecionados.\n\nPara calcular a economia percentual, é necessário ter medições em ambos os modos.`
      );
      return;
    }

    if (filteredWithoutTecfuel.length === 0) {
      Alert.alert(
        "Atenção",
        `Foram encontradas ${filteredWithTecfuel.length} medição(ões) COM TECFUEL, mas nenhuma medição SEM TECFUEL com os filtros selecionados.\n\nPara calcular a economia percentual, é necessário ter medições em ambos os modos.`
      );
      return;
    }

    const savingsPercentage = calculateSavingsPercentage(currentFilter);

    const newComparison: ComparisonMeasurement = {
      filter: { ...currentFilter },
      label: createLabel(currentFilter),
      savingsPercentage,
    };

    setComparisons([...comparisons, newComparison]);
    setShowComparison(true);

    // Limpa os campos após adicionar
    clearFields();

    // Rola a tela para o botão "Adicionar Medição"
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }

  function clearFields() {
    setCurrentFilter({
      assetId: "",
      route: undefined,
      weatherCondition: undefined,
      weightCategory: undefined,
    });
  }

  function resetAnalysis() {
    setComparisons([]);
    setShowComparison(false);
    setCurrentFilter({
      assetId: "",
      route: undefined,
      weatherCondition: undefined,
      weightCategory: undefined,
    });
  }

  const styles = StyleSheet.create({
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
    sectionSubtitle: {
      fontSize: 14,
      color: colors.muted,
      marginBottom: 16,
    },
    formContainer: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      marginTop: 16,
    },
    formLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 8,
      marginTop: 12,
    },
    pickerContainer: {
      backgroundColor: colors.background,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.border,
      overflow: 'hidden',
    },
    picker: {
      color: colors.foreground,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 20,
    },
    primaryButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
    secondaryButton: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 20,
      borderWidth: 2,
      borderColor: colors.primary,
    },
    secondaryButtonText: {
      color: colors.primary,
      fontSize: 16,
      fontWeight: '600',
    },
    resetButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      alignItems: 'center',
      marginTop: 20,
    },
    resetButtonText: {
      color: '#fff',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  if (measurements.length === 0) {
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Análise</Text>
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
      <ScrollView ref={scrollViewRef} contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Análise</Text>
          <Text style={styles.subtitle}>Relatórios e comparações detalhadas</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Análise Comparativa</Text>
          <Text style={styles.sectionSubtitle}>
            Compare economia percentual entre diferentes medições COM TECFUEL
          </Text>

          {historicalComparisons.length > 0 && (
            <ComparisonLineChart
              data={historicalComparisons}
              title="Evolução vs Média Histórica"
            />
          )}

          {comparisons.length > 0 && (
            <ComparisonLineChart
              data={comparisons.map((comp) => ({
                label: comp.label,
                value: comp.savingsPercentage,
              }))}
              title="Comparação de Economia Percentual"
            />
          )}

          {comparisons.length < 4 && (
            <View style={styles.formContainer}>
              <Text style={styles.formLabel}>Selecione o Ativo</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={currentFilter.assetId}
                  onValueChange={(value) =>
                    setCurrentFilter({ ...currentFilter, assetId: value })
                  }
                  style={styles.picker}
                >
                  <Picker.Item label="Selecione um ativo..." value="" />
                  {assets.map((asset) => (
                    <Picker.Item key={asset.id} label={asset.name} value={asset.id} />
                  ))}
                </Picker>
              </View>

              <Text style={styles.formLabel}>Categoria de Peso</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={currentFilter.weightCategory || ""}
                  onValueChange={(value) =>
                    setCurrentFilter({
                      ...currentFilter,
                      weightCategory: value || undefined,
                    })
                  }
                  style={styles.picker}
                >
                  <Picker.Item label="Selecione uma Categoria" value="" />
                  {weightCategories.map((category) => (
                    <Picker.Item
                      key={category.id}
                      label={category.name}
                      value={category.name}
                    />
                  ))}
                </Picker>
              </View>

              <Text style={styles.formLabel}>Rota</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={currentFilter.route || ""}
                  onValueChange={(value) =>
                    setCurrentFilter({ ...currentFilter, route: value || undefined })
                  }
                  style={styles.picker}
                >
                  <Picker.Item label="Selecione uma Rota" value="" />
                  {routes.map((route) => (
                    <Picker.Item key={route.id} label={route.name} value={route.name} />
                  ))}
                </Picker>
              </View>

              <Text style={styles.formLabel}>Condição Climática</Text>
              <View style={styles.pickerContainer}>
                <Picker
                  selectedValue={currentFilter.weatherCondition || ""}
                  onValueChange={(value) =>
                    setCurrentFilter({
                      ...currentFilter,
                      weatherCondition: value || undefined,
                    })
                  }
                  style={styles.picker}
                >
                  <Picker.Item label="Selecione uma Condição" value="" />
                  {weatherConditions.map((condition) => (
                    <Picker.Item
                      key={condition.id}
                      label={condition.name}
                      value={condition.name}
                    />
                  ))}
                </Picker>
              </View>

              <TouchableOpacity style={styles.primaryButton} onPress={addComparison}>
                <Text style={styles.primaryButtonText}>Calcular Economia</Text>
              </TouchableOpacity>

              <TouchableOpacity style={styles.secondaryButton} onPress={clearFields}>
                <Text style={styles.secondaryButtonText}>Adicionar Medição</Text>
              </TouchableOpacity>
            </View>
          )}

          {comparisons.length > 0 && (
            <TouchableOpacity style={styles.resetButton} onPress={resetAnalysis}>
              <Text style={styles.resetButtonText}>Nova Análise</Text>
            </TouchableOpacity>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
