import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  TextInput,
  Modal,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  loadRoutes,
  loadWeatherConditions,
  loadWeightCategories,
  addRoute,
  addWeatherCondition,
  addWeightCategory,
  updateRoute,
  updateWeatherCondition,
  updateWeightCategory,
  deleteRoute,
  deleteWeatherCondition,
  deleteWeightCategory,
  initializeDefaultMeasurementOptions,
} from "@/lib/storage-measurement-options";
import type { Route, WeatherConditionOption, WeightCategoryOption } from "@/lib/types";

type OptionType = "route" | "weather" | "weight";

export default function MeasurementOptionsScreen() {
  const colors = useColors();
  const [activeTab, setActiveTab] = useState<OptionType>("route");
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const [routes, setRoutes] = useState<Route[]>([]);
  const [weatherConditions, setWeatherConditions] = useState<WeatherConditionOption[]>([]);
  const [weightCategories, setWeightCategories] = useState<WeightCategoryOption[]>([]);

  const [modalVisible, setModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      padding: 24,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 16,
    },
    backButtonText: {
      fontSize: 16,
      color: colors.primary,
      fontWeight: "500",
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: "bold",
      color: colors.foreground,
      marginBottom: 8,
    },
    headerSubtitle: {
      fontSize: 14,
      color: colors.muted,
    },
    tabContainer: {
      flexDirection: "row",
      padding: 16,
      gap: 8,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    tab: {
      flex: 1,
      paddingVertical: 12,
      paddingHorizontal: 16,
      borderRadius: 12,
      backgroundColor: colors.card,
      alignItems: "center",
    },
    tabActive: {
      backgroundColor: colors.primary,
    },
    tabText: {
      fontSize: 14,
      fontWeight: "600",
      color: colors.foreground,
    },
    tabTextActive: {
      color: "#ffffff",
    },
    scrollContent: {
      padding: 24,
      gap: 16,
    },
    addButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginBottom: 8,
    },
    addButtonText: {
      color: "#ffffff",
      fontSize: 16,
      fontWeight: "600",
    },
    itemCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    itemInfo: {
      flex: 1,
      gap: 4,
    },
    itemName: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
    },
    itemDescription: {
      fontSize: 14,
      color: colors.muted,
    },
    itemActions: {
      flexDirection: "row",
      gap: 8,
    },
    actionButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },
    editButton: {
      backgroundColor: colors.primary + "20",
    },
    deleteButton: {
      backgroundColor: colors.destructive + "20",
    },
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 48,
      gap: 16,
    },
    emptyIcon: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.muted + "20",
      alignItems: "center",
      justifyContent: "center",
    },
    emptyText: {
      fontSize: 16,
      color: colors.muted,
      textAlign: "center",
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: "rgba(0, 0, 0, 0.5)",
      justifyContent: "center",
      padding: 24,
    },
    modalContent: {
      backgroundColor: colors.background,
      borderRadius: 24,
      padding: 24,
      gap: 20,
    },
    modalTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.foreground,
    },
    inputGroup: {
      gap: 8,
    },
    label: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
    },
    input: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
      color: colors.foreground,
    },
    inputMultiline: {
      minHeight: 80,
      textAlignVertical: "top",
    },
    modalButtons: {
      flexDirection: "row",
      gap: 12,
    },
    modalButton: {
      flex: 1,
      padding: 16,
      borderRadius: 12,
      alignItems: "center",
    },
    modalButtonPrimary: {
      backgroundColor: colors.primary,
    },
    modalButtonSecondary: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    modalButtonTextPrimary: {
      color: "#ffffff",
      fontSize: 16,
      fontWeight: "600",
    },
    modalButtonTextSecondary: {
      color: colors.foreground,
      fontSize: 16,
      fontWeight: "600",
    },
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Inicializa valores padrão se necessário (primeira vez)
      await initializeDefaultMeasurementOptions();

      // Carrega os dados do banco
      const [routesData, weatherData, weightData] = await Promise.all([
        loadRoutes(),
        loadWeatherConditions(),
        loadWeightCategories(),
      ]);
      setRoutes(routesData);
      setWeatherConditions(weatherData);
      setWeightCategories(weightData);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    setFormName("");
    setFormDescription("");
    setModalVisible(true);
  };

  const handleEdit = (item: any) => {
    setEditingItem(item);
    setFormName(item.name);
    setFormDescription(item.description || "");
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formName.trim()) {
      Alert.alert("Erro", "O nome é obrigatório");
      return;
    }

    setIsSaving(true);
    try {
      if (activeTab === "route") {
        if (editingItem) {
          await updateRoute({
            ...editingItem,
            name: formName.trim(),
            description: formDescription.trim() || undefined,
          });
        } else {
          await addRoute({
            name: formName.trim(),
            description: formDescription.trim() || undefined,
          });
        }
      } else if (activeTab === "weather") {
        if (editingItem) {
          await updateWeatherCondition({
            ...editingItem,
            name: formName.trim(),
            description: formDescription.trim() || undefined,
          });
        } else {
          await addWeatherCondition({
            name: formName.trim(),
            description: formDescription.trim() || undefined,
          });
        }
      } else if (activeTab === "weight") {
        if (editingItem) {
          await updateWeightCategory({
            ...editingItem,
            name: formName.trim(),
            description: formDescription.trim() || undefined,
          });
        } else {
          await addWeightCategory({
            name: formName.trim(),
            description: formDescription.trim() || undefined,
          });
        }
      }

      await loadData();
      setModalVisible(false);
      setFormName("");
      setFormDescription("");
    } catch (error) {
      console.error("Erro ao salvar:", error);
      Alert.alert("Erro", "Não foi possível salvar o item");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = (item: any) => {
    Alert.alert(
      "Confirmar Exclusão",
      `Tem certeza que deseja remover "${item.name}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: () => confirmDelete(item.id),
        },
      ]
    );
  };

  const confirmDelete = async (id: string) => {
    setIsDeleting(id);
    try {
      if (activeTab === "route") {
        await deleteRoute(id);
      } else if (activeTab === "weather") {
        await deleteWeatherCondition(id);
      } else if (activeTab === "weight") {
        await deleteWeightCategory(id);
      }

      await loadData();
    } catch (error) {
      console.error("Erro ao remover:", error);
      Alert.alert("Erro", "Não foi possível remover o item");
    } finally {
      setIsDeleting(null);
    }
  };

  const getCurrentItems = () => {
    if (activeTab === "route") return routes;
    if (activeTab === "weather") return weatherConditions;
    if (activeTab === "weight") return weightCategories;
    return [];
  };

  const getTabLabel = () => {
    if (activeTab === "route") return "Rota";
    if (activeTab === "weather") return "Condição Climática";
    if (activeTab === "weight") return "Categoria de Peso";
    return "";
  };

  const getEmptyMessage = () => {
    if (activeTab === "route") return "Nenhuma rota cadastrada. Adicione rotas para facilitar o registro de medições.";
    if (activeTab === "weather") return "Nenhuma condição climática cadastrada. Adicione condições para facilitar o registro de medições.";
    if (activeTab === "weight") return "Nenhuma categoria de peso cadastrada. Adicione categorias para facilitar o registro de medições.";
    return "";
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  const currentItems = getCurrentItems();

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <IconSymbol name="chevron.left" size={20} color={colors.primary} />
            <Text style={styles.backButtonText}>Voltar</Text>
          </Pressable>

          <Text style={styles.headerTitle}>Opções de Medição</Text>
          <Text style={styles.headerSubtitle}>
            Gerencie rotas, condições climáticas e pesos
          </Text>
        </View>

        <View style={styles.tabContainer}>
          <Pressable
            style={[styles.tab, activeTab === "route" && styles.tabActive]}
            onPress={() => setActiveTab("route")}
          >
            <Text style={[styles.tabText, activeTab === "route" && styles.tabTextActive]}>
              Rotas
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tab, activeTab === "weather" && styles.tabActive]}
            onPress={() => setActiveTab("weather")}
          >
            <Text style={[styles.tabText, activeTab === "weather" && styles.tabTextActive]}>
              Clima
            </Text>
          </Pressable>

          <Pressable
            style={[styles.tab, activeTab === "weight" && styles.tabActive]}
            onPress={() => setActiveTab("weight")}
          >
            <Text style={[styles.tabText, activeTab === "weight" && styles.tabTextActive]}>
              Pesos
            </Text>
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <Pressable style={styles.addButton} onPress={handleAdd}>
            <IconSymbol name="plus" size={20} color="#ffffff" />
            <Text style={styles.addButtonText}>Adicionar {getTabLabel()}</Text>
          </Pressable>

          {currentItems.length === 0 ? (
            <View style={styles.emptyContainer}>
              <View style={styles.emptyIcon}>
                <IconSymbol name="doc.text.fill" size={48} color={colors.muted} />
              </View>
              <Text style={styles.emptyText}>{getEmptyMessage()}</Text>
            </View>
          ) : (
            currentItems.map((item) => (
              <View key={item.id} style={styles.itemCard}>
                <View style={styles.itemInfo}>
                  <Text style={styles.itemName}>{item.name}</Text>
                  {item.description && (
                    <Text style={styles.itemDescription}>{item.description}</Text>
                  )}
                </View>

                <View style={styles.itemActions}>
                  <Pressable
                    style={[styles.actionButton, styles.editButton]}
                    onPress={() => handleEdit(item)}
                  >
                    <IconSymbol name="pencil" size={20} color={colors.primary} />
                  </Pressable>

                  <Pressable
                    style={[styles.actionButton, styles.deleteButton]}
                    onPress={() => handleDelete(item)}
                    disabled={isDeleting === item.id}
                  >
                    {isDeleting === item.id ? (
                      <ActivityIndicator size="small" color={colors.destructive} />
                    ) : (
                      <IconSymbol name="trash.fill" size={20} color={colors.destructive} />
                    )}
                  </Pressable>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        <Modal
          visible={modalVisible}
          transparent
          animationType="fade"
          onRequestClose={() => setModalVisible(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setModalVisible(false)}
          >
            <Pressable
              style={styles.modalContent}
              onPress={(e) => e.stopPropagation()}
            >
              <Text style={styles.modalTitle}>
                {editingItem ? `Editar ${getTabLabel()}` : `Nova ${getTabLabel()}`}
              </Text>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Nome *</Text>
                <TextInput
                  style={styles.input}
                  value={formName}
                  onChangeText={setFormName}
                  placeholder={`Ex: ${activeTab === "route" ? "Lisboa - Porto" : activeTab === "weather" ? "Chuvoso" : "Muito Pesado"}`}
                  placeholderTextColor={colors.muted}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.label}>Descrição (opcional)</Text>
                <TextInput
                  style={[styles.input, styles.inputMultiline]}
                  value={formDescription}
                  onChangeText={setFormDescription}
                  placeholder="Adicione uma descrição se necessário"
                  placeholderTextColor={colors.muted}
                  multiline
                  numberOfLines={3}
                />
              </View>

              <View style={styles.modalButtons}>
                <Pressable
                  style={[styles.modalButton, styles.modalButtonSecondary]}
                  onPress={() => setModalVisible(false)}
                  disabled={isSaving}
                >
                  <Text style={styles.modalButtonTextSecondary}>Cancelar</Text>
                </Pressable>

                <Pressable
                  style={[styles.modalButton, styles.modalButtonPrimary]}
                  onPress={handleSave}
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <ActivityIndicator color="#ffffff" />
                  ) : (
                    <Text style={styles.modalButtonTextPrimary}>Salvar</Text>
                  )}
                </Pressable>
              </View>
            </Pressable>
          </Pressable>
        </Modal>
      </View>
    </ScreenContainer>
  );
}
