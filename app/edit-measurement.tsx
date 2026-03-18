import { useState, useEffect } from "react";
import { View, Text, TextInput, ScrollView, Switch, Platform, Alert, Pressable, StyleSheet } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { useFuelMulti } from "@/lib/fuel-context-multi";
import { calculateConsumption, calculateConsumptionByAssetType } from "@/lib/calculations";
import type { FuelMeasurement } from "@/lib/types";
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

export default function EditMeasurementScreen() {
  const { measurements, updateMeasurement, assets } = useFuelMulti();
  const colors = useColors();
  const { user, isAuthenticated, isLoading: authLoading } = useAuthBackend();
  const params = useLocalSearchParams();
  const measurementId = params.id as string;

  const [kilometers, setKilometers] = useState("");
  const [liters, setLiters] = useState("");
  const [usedTecfuel, setUsedTecfuel] = useState(false);
  const [notes, setNotes] = useState("");
  const [weight, setWeight] = useState("");
  const [route, setRoute] = useState("");
  const [weatherConditions, setWeatherConditions] = useState("");
  const [historicalAverage, setHistoricalAverage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [measurement, setMeasurement] = useState<FuelMeasurement | null>(null);

  const [routeOptions, setRouteOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [weatherOptions, setWeatherOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [weightOptions, setWeightOptions] = useState<Array<{ label: string; value: string }>>([]);

  useEffect(() => {
    if (!authLoading) {
      loadOptions();
    }
  }, [authLoading, isAuthenticated]);

  useEffect(() => {
    if (measurementId && measurements.length > 0) {
      const found = measurements.find((m) => m.id === measurementId);
      if (found) {
        setMeasurement(found);
        setKilometers(found.kilometers.toString());
        setLiters(found.liters.toString());
        setUsedTecfuel(found.usedTecfuel);
        setNotes(found.notes || "");
        setWeight(found.weight || "");
        setRoute(found.route || "");
        setWeatherConditions(found.weatherConditions || "");
        setHistoricalAverage(found.historicalAverage ? found.historicalAverage.toString() : "");
        setIsLoading(false);
      } else {
        Alert.alert("Erro", "Medição não encontrada.");
        router.back();
      }
    }
  }, [measurementId, measurements]);

  const loadOptions = async () => {
    try {
      if (authLoading || !isAuthenticated || !user) {
        return;
      }

      await initializeDefaultMeasurementOptions();

      const [routes, weather, weights] = await Promise.all([
        loadRoutes(),
        loadWeatherConditions(),
        loadWeightCategories(),
      ]);

      const routeOpts = routes.map((r) => ({ label: r.name, value: r.name }));
      const weatherOpts = weather.map((w) => ({ label: w.name, value: w.name }));
      const weightOpts = weights.map((w) => ({ label: w.name, value: w.name }));

      setRouteOptions(routeOpts);
      setWeatherOptions(weatherOpts);
      setWeightOptions(weightOpts);
    } catch (error) {
      console.error("Erro ao carregar opções de medição:", error);
    }
  };

  const handleSave = async () => {
    if (!measurement) return;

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
      // Encontra o asset associado à medição
      const asset = assets.find(a => a.id === measurement?.assetId);
      if (!asset) {
        Alert.alert("Erro", "Ativo não encontrado.");
        return;
      }

      const consumption = calculateConsumptionByAssetType(km, lt, asset.type);

      if (route.trim()) {
        await saveRouteIfNew(route.trim());
      }

      // Normaliza vírgula para ponto antes de converter
      const normalizedHistAvg = historicalAverage.replace(',', '.');
      const histAvgValue = parseFloat(normalizedHistAvg);

      const updatedMeasurement: FuelMeasurement = {
        ...measurement,
        kilometers: km,
        liters: lt,
        consumption,
        usedTecfuel,
        notes: notes.trim() || undefined,
        weight: weight || undefined,
        route: route.trim() || undefined,
        weatherConditions: weatherConditions || undefined,
        historicalAverage: (historicalAverage.trim() !== "" && !isNaN(histAvgValue) && histAvgValue > 0) ? histAvgValue : undefined,
      };

      await updateMeasurement(updatedMeasurement);

      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      router.back();
    } catch (error) {
      console.error("Erro ao atualizar medição:", error);
      Alert.alert("Erro", "Não foi possível atualizar a medição. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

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
    loadingContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    loadingText: {
      fontSize: 16,
      color: colors.text,
      marginTop: 12,
    },
  });

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <ScrollView style={styles.scrollView} keyboardShouldPersistTaps="handled">
        <View style={styles.container}>
          <View style={styles.header}>
            <Text style={styles.title}>Editar Medição</Text>
            <Text style={styles.description}>Atualize os dados do abastecimento</Text>
          </View>

          <View style={styles.formContainer}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>
                {measurement && assets.find(a => a.id === measurement.assetId)?.type === "machine"
                  ? "Horas trabalhadas"
                  : measurement && assets.find(a => a.id === measurement.assetId)?.type === "other" && assets.find(a => a.id === measurement.assetId)?.customUnit
                  ? assets.find(a => a.id === measurement.assetId)?.customUnit
                  : "Kilometragem rodada (km)"}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 450"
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
              <Text style={styles.label}>Média Histórica (opcional)</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: 12.5 ou 12,5"
                placeholderTextColor={colors.icon}
                keyboardType="decimal-pad"
                value={historicalAverage}
                onChangeText={setHistoricalAverage}
                returnKeyType="next"
              />
            </View>

            <View style={styles.inputGroup}>
              <ComboPicker
                label="Peso da Operação (opcional)"
                value={weight}
                onValueChange={setWeight}
                options={weightOptions}
                placeholder="Selecione ou digite o peso"
                allowCustomValue={false}
              />
            </View>

            <View style={styles.inputGroup}>
              <ComboPicker
                label="Rota (opcional)"
                value={route}
                onValueChange={setRoute}
                options={routeOptions}
                placeholder="Selecione ou digite a rota"
                allowCustomValue={true}
              />
            </View>

            <View style={styles.inputGroup}>
              <ComboPicker
                label="Condições climáticas (opcional)"
                value={weatherConditions}
                onValueChange={setWeatherConditions}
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
                    Ative se este abastecimento utilizou a tecnologia TECFUEL
                  </Text>
                </View>
                <Switch
                  value={usedTecfuel}
                  onValueChange={setUsedTecfuel}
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
                {isSubmitting ? "Salvando..." : "Salvar Alterações"}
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
