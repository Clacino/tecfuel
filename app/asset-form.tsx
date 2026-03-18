import { useState } from "react";
import { View, Text, TextInput, Pressable, ScrollView, Platform, Alert, StyleSheet } from "react-native";
import { Picker } from "@react-native-picker/picker";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { useFuelMulti } from "@/lib/fuel-context-multi";
import { useColors } from "@/hooks/use-colors";
import { generateAssetId, generateAssetCode } from "@/lib/calculations-multi";
import { assetCodeExists } from "@/lib/storage-multi";
import type { Asset, AssetType } from "@/lib/types";
import { getBrandsByType } from "@/constants/brands";

const MACHINE_TYPES = [
  "Escavadeira", "Retroescavadeira", "Pá Carregadeira", "Motoniveladora",
  "Rolo Compactador", "Trator de Esteiras", "Caminhão Basculante", "Guindaste",
  "Empilhadeira", "Plataforma Elevatória", "Compressor", "Gerador", "Outros"
];

const VEHICLE_TYPES = ["Caminhão", "Ônibus", "Automóvel", "Outros"];

export default function AssetFormScreen() {
  const { assets, addAsset, updateAsset } = useFuelMulti();
  const colors = useColors();
  const params = useLocalSearchParams();
  const isEditing = !!params.id;

  const existingAsset = isEditing ? assets.find((a) => a.id === params.id) : null;

  const [name, setName] = useState(existingAsset?.name || "");
  const [tecfuelId, setTecfuelId] = useState(existingAsset?.tecfuelId || "");
  const [type, setType] = useState<AssetType>(existingAsset?.type || "vehicle");
  const [subType, setSubType] = useState(existingAsset?.subType || "");
  const [customUnit, setCustomUnit] = useState(existingAsset?.customUnit || "");
  const [brand, setBrand] = useState(existingAsset?.brand || "");
  const [model, setModel] = useState(existingAsset?.model || "");
  const [plate, setPlate] = useState(existingAsset?.plate || "");
  const [notes, setNotes] = useState(existingAsset?.notes || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    title: {
      fontSize: 30,
      fontWeight: 'bold',
      color: colors.foreground,
    },
    subtitle: {
      fontSize: 14,
      color: colors.muted,
      marginTop: 4,
    },
    form: {
      gap: 16,
    },
    inputGroup: {
      marginBottom: 16,
    },
    label: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.foreground,
      marginBottom: 8,
    },
    input: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: colors.foreground,
    },
    inputMultiline: {
      minHeight: 80,
      textAlignVertical: 'top',
    },
    helperText: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 4,
    },
    typeButtonRow: {
      flexDirection: 'row',
      gap: 8,
    },
    typeButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: 'center',
    },
    typeButtonInactive: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    typeButtonActive: {
      backgroundColor: colors.primary,
    },
    typeButtonText: {
      fontWeight: '500',
      fontSize: 14,
    },
    typeButtonTextInactive: {
      color: colors.foreground,
    },
    typeButtonTextActive: {
      color: '#ffffff',
    },
    pickerContainer: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      overflow: 'hidden',
    },
    picker: {
      color: colors.foreground,
    },
    row: {
      flexDirection: 'row',
      gap: 12,
    },
    rowItem: {
      flex: 1,
    },
    buttonContainer: {
      gap: 12,
      marginTop: 16,
    },
    primaryButton: {
      backgroundColor: colors.primary,
      borderRadius: 999,
      paddingVertical: 16,
      alignItems: 'center',
    },
    primaryButtonText: {
      color: '#ffffff',
      fontWeight: '600',
      fontSize: 16,
    },
    secondaryButton: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 999,
      paddingVertical: 16,
      alignItems: 'center',
    },
    secondaryButtonText: {
      color: colors.foreground,
      fontWeight: '600',
      fontSize: 16,
    },
  });

  const handleSave = async () => {
    // Validação
    if (!name.trim()) {
      Alert.alert("Erro", "Por favor, insira o nome do ativo.");
      return;
    }

    const finalCode = generateAssetCode(assets);

    setIsSubmitting(true);

    try {
      const asset: Asset = {
        id: existingAsset?.id || generateAssetId(),
        clientId: "default", // TODO: usar client.id do contexto
        name: name.trim(),
        code: finalCode,
        tecfuelId: tecfuelId.trim() || undefined,
        type,
        subType: subType.trim() || undefined,
        customUnit: customUnit.trim() || undefined,
        brand: brand.trim() || undefined,
        model: model.trim() || undefined,
        plate: plate.trim() || undefined,
        notes: notes.trim() || undefined,
        createdAt: existingAsset?.createdAt || Date.now(),
      };

      if (isEditing) {
        await updateAsset(asset);
      } else {
        await addAsset(asset);
      }

      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      router.back();
    } catch (error) {
      console.error("Erro ao salvar ativo:", error);
      Alert.alert("Erro", "Não foi possível salvar o ativo. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    router.back();
  };

  return (
    <View style={styles.container}>
      <ScrollView style={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text style={styles.title}>
            {isEditing ? "Editar Ativo" : "Novo Ativo"}
          </Text>
          <Text style={styles.subtitle}>Preencha os dados do veículo ou máquina</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>ID do Ativo *</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Caminhão Mercedes 2024"
              placeholderTextColor="#9BA1A6"
              value={name}
              onChangeText={setName}
              returnKeyType="next"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>ID TECFUEL</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: TF-2024-001"
              placeholderTextColor="#9BA1A6"
              value={tecfuelId}
              onChangeText={setTecfuelId}
              returnKeyType="next"
            />
            <Text style={styles.helperText}>
              Identificador alternativo para integração com sistema TECFUEL
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Tipo de Ativo</Text>
            <View style={styles.typeButtonRow}>
              {(["vehicle", "machine", "other"] as AssetType[]).map((t) => (
                <Pressable
                  key={t}
                  onPress={() => setType(t)}
                  style={[
                    styles.typeButton,
                    type === t ? styles.typeButtonActive : styles.typeButtonInactive
                  ]}
                >
                  <Text
                    style={[
                      styles.typeButtonText,
                      type === t ? styles.typeButtonTextActive : styles.typeButtonTextInactive
                    ]}
                  >
                    {t === "vehicle" ? "Veículo" : t === "machine" ? "Máquina" : "Outro"}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          {type === "machine" && (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tipo de Máquina</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={MACHINE_TYPES.filter(t => t !== "Outros").includes(subType) ? subType : "Outros"}
                    onValueChange={(value) => {
                      if (value === "Outros") {
                        // Se o valor atual não está na lista padrão, mantém (é customizado)
                        if (!MACHINE_TYPES.filter(t => t !== "Outros").includes(subType)) {
                          return; // Mantém o valor customizado
                        }
                        setSubType(""); // Limpa para permitir digitação
                      } else {
                        setSubType(value);
                      }
                    }}
                    style={styles.picker}
                  >
                    <Picker.Item label="Selecione..." value="" />
                    {MACHINE_TYPES.map((machine) => (
                      <Picker.Item key={machine} label={machine} value={machine} />
                    ))}
                  </Picker>
                </View>
              </View>
              {!MACHINE_TYPES.filter(t => t !== "Outros").includes(subType) && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Especifique o tipo</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Digite o tipo de máquina"
                    placeholderTextColor="#9BA1A6"
                    value={subType}
                    onChangeText={setSubType}
                    returnKeyType="next"
                  />
                </View>
              )}
            </>
          )}

          {type === "vehicle" && (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Tipo de Veículo</Text>
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={VEHICLE_TYPES.filter(t => t !== "Outros").includes(subType) ? subType : "Outros"}
                    onValueChange={(value) => {
                      if (value === "Outros") {
                        // Se o valor atual não está na lista padrão, mantém (é customizado)
                        if (!VEHICLE_TYPES.filter(t => t !== "Outros").includes(subType)) {
                          return; // Mantém o valor customizado
                        }
                        setSubType(""); // Limpa para permitir digitação
                      } else {
                        setSubType(value);
                      }
                    }}
                    style={styles.picker}
                  >
                    <Picker.Item label="Selecione..." value="" />
                    {VEHICLE_TYPES.map((vehicle) => (
                      <Picker.Item key={vehicle} label={vehicle} value={vehicle} />
                    ))}
                  </Picker>
                </View>
              </View>
              {!VEHICLE_TYPES.filter(t => t !== "Outros").includes(subType) && (
                <View style={styles.inputGroup}>
                  <Text style={styles.label}>Especifique o tipo</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Digite o tipo de veículo"
                    placeholderTextColor="#9BA1A6"
                    value={subType}
                    onChangeText={setSubType}
                    returnKeyType="next"
                  />
                </View>
              )}
            </>
          )}

          {type === "other" && (
            <>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>Qual?</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Descreva o tipo de equipamento"
                  placeholderTextColor="#9BA1A6"
                  value={subType}
                  onChangeText={setSubType}
                  returnKeyType="next"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Unidade de Medida</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ex: horas, km, ciclos, etc"
                  placeholderTextColor="#9BA1A6"
                  value={customUnit}
                  onChangeText={setCustomUnit}
                  returnKeyType="next"
                />
                <Text style={styles.helperText}>
                  Defina como o consumo será interpretado (ex: km/L, L/hora, L/ciclo)
                </Text>
              </View>
            </>
          )}

          <View style={styles.row}>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Marca</Text>
              {type !== "other" ? (
                <View style={styles.pickerContainer}>
                  <Picker
                    selectedValue={brand}
                    onValueChange={(value) => setBrand(value)}
                    style={styles.picker}
                  >
                    <Picker.Item label="Selecione..." value="" />
                    {getBrandsByType(type).map((brandName) => (
                      <Picker.Item key={brandName} label={brandName} value={brandName} />
                    ))}
                  </Picker>
                </View>
              ) : (
                <TextInput
                  style={styles.input}
                  placeholder="Digite a marca"
                  placeholderTextColor="#9BA1A6"
                  value={brand}
                  onChangeText={setBrand}
                  returnKeyType="next"
                />
              )}
            </View>
            <View style={styles.rowItem}>
              <Text style={styles.label}>Modelo</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Actros"
                placeholderTextColor="#9BA1A6"
                value={model}
                onChangeText={setModel}
                returnKeyType="next"
              />
            </View>
          </View>

          {type === "vehicle" && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Placa</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: ABC-1234"
                placeholderTextColor="#9BA1A6"
                value={plate}
                onChangeText={setPlate}
                autoCapitalize="characters"
                returnKeyType="next"
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Observações</Text>
            <TextInput
              style={[styles.input, styles.inputMultiline]}
              placeholder="Ex: Uso exclusivo para entregas urbanas"
              placeholderTextColor="#9BA1A6"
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
                opacity: pressed ? 0.9 : 1,
              }
            ]}
          >
            <Text style={styles.primaryButtonText}>
              {isSubmitting ? "Salvando..." : isEditing ? "Atualizar Ativo" : "Cadastrar Ativo"}
            </Text>
          </Pressable>

          <Pressable
            onPress={handleCancel}
            disabled={isSubmitting}
            style={({ pressed }) => [
              styles.secondaryButton,
              { opacity: pressed ? 0.7 : 1 }
            ]}
          >
            <Text style={styles.secondaryButtonText}>Cancelar</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}
