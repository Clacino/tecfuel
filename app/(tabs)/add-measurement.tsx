import { useState, useEffect, useCallback } from "react";
import { View, Text, TextInput, ScrollView, Switch, Platform, Alert, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import * as Haptics from "expo-haptics";
import { useFuelMulti } from "@/lib/fuel-context-multi";
import { calculateConsumption, calculateConsumptionByAssetType, generateId } from "@/lib/calculations";
import type { FuelMeasurement, WeightCategory, WeatherCondition } from "@/lib/types";
import { useColors } from "@/hooks/use-colors";
import { useAuthBackend } from "@/hooks/use-auth-backend";
import { ComboPicker } from "@/components/combo-picker";
import {
  loadRoutes,
  loadWeatherConditions,
  loadWeightCategories,
  saveRouteIfNew,
  initializeDefaultMeasurementOptions,
} from "@/lib/storage-measurement-options";

export default function AddMeasurementScreen() {
  const { addMeasurement, selectedAsset, updateAsset, updateSettings, settings } = useFuelMulti();
  const colors = useColors();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthBackend();
  const [historicalAverage, setHistoricalAverage] = useState("");
  const [kilometers, setKilometers] = useState("");
  const [liters, setLiters] = useState("");
  const [usedTecfuel, setUsedTecfuel] = useState(false);
  const [notes, setNotes] = useState("");
  const [weight, setWeight] = useState<WeightCategory | "">("");
  const [route, setRoute] = useState("");
  const [weatherConditions, setWeatherConditions] = useState<WeatherCondition | "">("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [routeOptions, setRouteOptions] = useState<Array<{ label: string; value: string }>>([
    { label: "Teste Rota 1", value: "Teste Rota 1" },
    { label: "Teste Rota 2", value: "Teste Rota 2" },
  ]);
  const [weatherOptions, setWeatherOptions] = useState<Array<{ label: string; value: string }>>([
    { label: "Teste Clima 1", value: "Teste Clima 1" },
    { label: "Teste Clima 2", value: "Teste Clima 2" },
  ]);
  const [weightOptions, setWeightOptions] = useState<Array<{ label: string; value: string }>>([
    { label: "Teste Peso 1", value: "Teste Peso 1" },
    { label: "Teste Peso 2", value: "Teste Peso 2" },
  ]);

  const clearAllFields = useCallback(() => {
    setHistoricalAverage("");
    setKilometers("");
    setLiters("");
    setUsedTecfuel(false);
    setNotes("");
    setWeight("");
    setRoute("");
    setWeatherConditions("");
  }, []);

  const loadOptions = useCallback(async () => {
    try {
      console.log("loadOptions - iniciando", { authLoading, isAuthenticated, user: !!user });

      if (authLoading || !isAuthenticated || !user) {
        console.log("loadOptions - saindo por causa de auth", { authLoading, isAuthenticated, user: !!user });
        return;
      }

      // Inicializa valores padrão se necessário
      await initializeDefaultMeasurementOptions();

      // Carrega as opções do banco de dados
      const [routes, weather, weights] = await Promise.all([
        loadRoutes(),
        loadWeatherConditions(),
        loadWeightCategories(),
      ]);

      console.log("loadOptions - dados carregados", {
        routes: routes.length,
        weather: weather.length,
        weights: weights.length,
      });

      const routeOpts = routes.map((r) => ({ label: r.name, value: r.name }));
      const weatherOpts = weather.map((w) => ({ label: w.name, value: w.name }));
      const weightOpts = weights.map((w) => ({ label: w.name, value: w.name }));

      console.log("loadOptions - opções mapeadas", {
        routeOpts: routeOpts.length,
        weatherOpts: weatherOpts.length,
        weightOpts: weightOpts.length,
      });

      setRouteOptions(routeOpts);
      setWeatherOptions(weatherOpts);
      setWeightOptions(weightOpts);
    } catch (error) {
      console.error("Erro ao carregar opções de medição:", error);
    }
  }, [authLoading, isAuthenticated, user]);

  useFocusEffect(
    useCallback(() => {
      clearAllFields();
      if (!authLoading) {
        loadOptions();
      }
      // Carrega a média histórica do ativo selecionado, se existir
      if (selectedAsset?.historicalAverage && selectedAsset.historicalAverage > 0) {
        setHistoricalAverage(selectedAsset.historicalAverage.toString());
      } else if (settings.historicalAverage && settings.historicalAverage > 0) {
        // Fallback para a média histórica global (compatibilidade com versão antiga)
        setHistoricalAverage(settings.historicalAverage.toString());
      }
    }, [authLoading, clearAllFields, loadOptions, selectedAsset, settings.historicalAverage])
  );

  useEffect(() => {
    const normalized = historicalAverage.replace(',', '.');
    const hasValue = historicalAverage.trim() !== "" && !isNaN(parseFloat(normalized)) && parseFloat(normalized) > 0;
    if (hasValue) {
      setUsedTecfuel(true);
    }
    // Nota: não desligamos automaticamente o TECFUEL se a média histórica for apagada
    // O usuário deve fazer isso manualmente se desejar
  }, [historicalAverage]);

  const handleRouteChange = (newRoute: string) => {
    setRoute(newRoute);
  };

  const handleHistoricalAverageChange = (text: string) => {
    // Permite números, vírgula e ponto
    // Substitui vírgula por ponto para padronização
    const normalized = text.replace(',', '.');
    // Valida que só contém números e no máximo um ponto decimal
    if (normalized === '' || /^\d*\.?\d*$/.test(normalized)) {
      setHistoricalAverage(text);
    }
  };

  // Adiciona a rota atual às opções quando o usuário termina de editar
  const handleRouteBlur = () => {
    if (route.trim()) {
      const trimmedRoute = route.trim();
      setRouteOptions(prev => {
        const exists = prev.find(opt => opt.value.toLowerCase() === trimmedRoute.toLowerCase());
        if (!exists) {
          console.log("Adicionando nova rota à lista:", trimmedRoute);
          return [...prev, { label: trimmedRoute, value: trimmedRoute }];
        }
        return prev;
      });
    }
  };

  const handleSave = async () => {
    const km = parseFloat(kilometers);
    const lt = parseFloat(liters);

    if (!kilometers || isNaN(km) || km <= 0) {
      Alert.alert("Erro", "Por favor, insira uma kilometragem válida.");
      return;
    }

    if (!liters || isNaN(lt) || lt <= 0) {
      Alert.alert("Erro", "Por favor, insira uma quantidade de litros válida.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (!selectedAsset) {
        Alert.alert("Erro", "Nenhum ativo selecionado. Por favor, selecione um ativo primeiro.");
        return;
      }

      const consumption = calculateConsumptionByAssetType(km, lt, selectedAsset.type);

      if (route.trim()) {
        await saveRouteIfNew(route.trim());
        // Recarrega as opções após salvar para garantir sincronização
        await loadOptions();
      }

      // Normaliza vírgula para ponto antes de converter
      const normalizedHistAvgForSave = historicalAverage.replace(',', '.');
      const histAvgValue = parseFloat(normalizedHistAvgForSave);

      const measurement: FuelMeasurement = {
        id: generateId(),
        assetId: selectedAsset.id,
        kilometers: km,
        liters: lt,
        consumption,
        usedTecfuel,
        timestamp: Date.now(),
        notes: notes.trim() || undefined,
        weight: weight === "" ? undefined : weight,
        route: route.trim() || undefined,
        weatherConditions: weatherConditions === "" ? undefined : weatherConditions,
        historicalAverage: (historicalAverage.trim() !== "" && !isNaN(histAvgValue) && histAvgValue > 0) ? histAvgValue : undefined,
      };

      await addMeasurement(measurement);

      // Salva a média histórica no ativo se foi preenchida
      // Normaliza vírgula para ponto antes de converter
      const normalizedHistAvg = historicalAverage.replace(',', '.');
      const histAvg = parseFloat(normalizedHistAvg);
      if (historicalAverage.trim() !== "" && !isNaN(histAvg) && histAvg > 0 && selectedAsset) {
        // Atualiza o ativo com a média histórica
        await updateAsset({
          ...selectedAsset,
          historicalAverage: histAvg,
        });
        console.log("✅ Média histórica salva no ativo:", histAvg);

        // Também salva nas configurações globais (para compatibilidade)
        await updateSettings({
          historicalAverage: histAvg,
          useHistoricalComparison: true,
        });
      }

      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      router.push("/(tabs)/asset" as any);
    } catch (error) {
      console.error("Erro ao salvar medição:", error);
      Alert.alert("Erro", "Não foi possível salvar a medição. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  const clearHistoricalAverage = async () => {
    setHistoricalAverage("");
    setUsedTecfuel(false);

    // Limpa a média histórica do ativo
    if (selectedAsset) {
      await updateAsset({
        ...selectedAsset,
        historicalAverage: undefined,
      });
      console.log("🗑️ Média histórica removida do ativo");
    }

    // Limpa a média histórica das configurações globais
    await updateSettings({
      historicalAverage: undefined,
      useHistoricalComparison: false,
    });
    console.log("🗑️ Média histórica removida das configurações");
  };

  const normalizedHistoricalAverage = historicalAverage.replace(',', '.');
  const hasHistoricalAverage = historicalAverage.trim() !== "" && !isNaN(parseFloat(normalizedHistoricalAverage)) && parseFloat(normalizedHistoricalAverage) > 0;

  const styles = StyleSheet.create({
    safeArea: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollView: {
      flex: 1,
      padding: 24,
    },
    container: {
      gap: 24,
    },
    header: {
      marginBottom: 8,
    },
    title: {
      fontSize: 32,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 8,
    },
    subtitle: {
      fontSize: 14,
      color: colors.icon,
      marginBottom: 4,
    },
    description: {
      fontSize: 12,
      color: colors.icon,
    },
    formContainer: {
      gap: 16,
    },
    inputGroup: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 8,
    },
    labelRow: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    inputWithButton: {
      flexDirection: 'row',
      gap: 8,
      alignItems: 'center',
    },
    inputWithClearButton: {
      flex: 1,
    },
    clearButton: {
      backgroundColor: colors.error || '#EF4444',
      borderRadius: 8,
      paddingHorizontal: 16,
      paddingVertical: 12,
    },
    clearButtonText: {
      color: '#ffffff',
      fontSize: 14,
      fontWeight: '600',
    },
    helperText: {
      fontSize: 12,
      color: colors.muted || colors.icon,
      marginTop: 4,
    },
    input: {
      backgroundColor: colors.surface || "#f5f5f5",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: colors.text,
    },
    inputMultiline: {
      minHeight: 80,
      textAlignVertical: "top",
    },
    pickerContainer: {
      backgroundColor: colors.surface || "#f5f5f5",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      overflow: "hidden",
    },
    picker: {
      color: colors.text,
      height: Platform.OS === "ios" ? 180 : 50,
    },
    switchContainer: {
      backgroundColor: colors.surface || "#f5f5f5",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
    },
    switchRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    switchTextContainer: {
      flex: 1,
      marginRight: 16,
    },
    switchLabel: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.text,
      marginBottom: 4,
    },
    switchDescription: {
      fontSize: 14,
      color: colors.icon,
    },
    buttonContainer: {
      gap: 12,
      marginTop: 16,
    },
    primaryButton: {
      backgroundColor: colors.tint,
      borderRadius: 24,
      paddingVertical: 16,
      alignItems: "center",
    },
    primaryButtonText: {
      color: "#ffffff",
      fontSize: 16,
      fontWeight: "600",
    },
    secondaryButton: {
      backgroundColor: colors.surface || "#f5f5f5",
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 24,
      paddingVertical: 16,
      alignItems: "center",
    },
    secondaryButtonText: {
      color: colors.text,
      fontSize: 16,
      fontWeight: "600",
    },
  });

  console.log("render - opções disponíveis:", {
    routeOptions: routeOptions.length,
    weatherOptions: weatherOptions.length,
    weightOptions: weightOptions.length,
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Nova Medição</Text>
            {selectedAsset && (
              <Text style={styles.subtitle}>
                {selectedAsset.name} ({selectedAsset.code})
              </Text>
            )}
            <Text style={styles.description}>Registre os dados do abastecimento</Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>Média Histórica (opcional)</Text>
              </View>
              <View style={styles.inputWithButton}>
                <TextInput
                  style={[styles.input, styles.inputWithClearButton]}
                  placeholder="Ex: 12.5 ou 12,5"
                  placeholderTextColor={colors.icon}
                  keyboardType="decimal-pad"
                  value={historicalAverage}
                  onChangeText={handleHistoricalAverageChange}
                  returnKeyType="next"
                />
                {hasHistoricalAverage && (
                  <Pressable
                    style={styles.clearButton}
                    onPress={clearHistoricalAverage}
                  >
                    <Text style={styles.clearButtonText}>Apagar</Text>
                  </Pressable>
                )}
              </View>
              {hasHistoricalAverage && (
                <Text style={styles.helperText}>
                  Usando média histórica. O botão "Usou TECFUEL?" está bloqueado.
                </Text>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {selectedAsset?.type === "machine"
                  ? "Horas trabalhadas"
                  : selectedAsset?.type === "other" && selectedAsset?.customUnit
                  ? selectedAsset.customUnit
                  : "Kilometragem rodada (km)"}
              </Text>
              <TextInput
                style={styles.input}
                placeholder={
                  selectedAsset?.type === "machine"
                    ? "Ex: 8.5"
                    : selectedAsset?.type === "other"
                    ? "Digite o valor"
                    : "Ex: 450"
                }
                placeholderTextColor={colors.icon}
                keyboardType="decimal-pad"
                value={kilometers}
                onChangeText={setKilometers}
                returnKeyType="next"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Litros abastecidos (L)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 35.5"
                placeholderTextColor={colors.icon}
                keyboardType="decimal-pad"
                value={liters}
                onChangeText={setLiters}
                returnKeyType="next"
              />
            </View>

            <View style={styles.inputGroup}>
              <ComboPicker
                label="Peso da Operação (opcional)"
                value={weight}
                onValueChange={(value) => setWeight(value as WeightCategory | "")}
                options={weightOptions}
                placeholder="Selecione ou digite o peso"
                allowCustomValue={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <ComboPicker
                label="Rota (opcional)"
                value={route}
                onValueChange={handleRouteChange}
                onBlur={handleRouteBlur}
                options={routeOptions}
                placeholder="Selecione ou digite a rota"
                allowCustomValue={true}
              />
            </View>

            <View style={styles.inputGroup}>
              <ComboPicker
                label="Condições climáticas (opcional)"
                value={weatherConditions}
                onValueChange={(value) => setWeatherConditions(value as WeatherCondition | "")}
                options={weatherOptions}
                placeholder="Selecione ou digite a condição"
                allowCustomValue={false}
              />
            </View>

            <View style={styles.switchContainer}>
              <View style={styles.switchRow}>
                <View style={styles.switchTextContainer}>
                  <Text style={styles.switchLabel}>Usou TECFUEL?</Text>
                  <Text style={styles.switchDescription}>
                    {hasHistoricalAverage
                      ? "Bloqueado enquanto média histórica estiver preenchida"
                      : "Ative se este abastecimento utilizou a tecnologia TECFUEL"}
                  </Text>
                </View>
                <Switch
                  value={usedTecfuel}
                  onValueChange={(value) => {
                    if (!hasHistoricalAverage) {
                      setUsedTecfuel(value);
                    }
                  }}
                  disabled={hasHistoricalAverage}
                  trackColor={{ false: colors.border, true: colors.tint }}
                  thumbColor="#ffffff"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Observações (opcional)</Text>
              <TextInput
                style={[styles.input, styles.inputMultiline]}
                placeholder="Ex: Viagem para a praia"
                placeholderTextColor={colors.icon}
                multiline
                numberOfLines={3}
                value={notes}
                onChangeText={setNotes}
                returnKeyType="done"
              />
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <Pressable
              onPress={handleSave}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.primaryButton,
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: isSubmitting ? 0.6 : 1,
                },
              ]}
            >
              <Text style={styles.primaryButtonText}>
                {isSubmitting ? "Salvando..." : "Salvar Medição"}
              </Text>
            </Pressable>

            <Pressable
              onPress={handleCancel}
              disabled={isSubmitting}
              style={({ pressed }) => [
                styles.secondaryButton,
                {
                  opacity: pressed ? 0.7 : isSubmitting ? 0.6 : 1,
                },
              ]}
            >
              <Text style={styles.secondaryButtonText}>Cancelar</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
