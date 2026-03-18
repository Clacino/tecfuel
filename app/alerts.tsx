import { useState, useMemo } from "react";
import { View, Text, ScrollView, Pressable, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import {
  generateAllAlerts,
  filterAlertsByType,
  markAlertAsRead,
  markAllAlertsAsRead,
  countUnreadAlerts,
  DEFAULT_ALERT_SETTINGS,
  type Alert,
  type AlertType,
} from "@/lib/alerts";

export default function AlertsScreen() {
  const colors = useColors();
  const [selectedFilter, setSelectedFilter] = useState<AlertType | "all">("all");
  const [readAlerts, setReadAlerts] = useState<Set<string>>(new Set());

  // Buscar assets e measurements do Supabase via tRPC
  const { data: assetsData, isLoading: isLoadingAssets } = trpc.assets.list.useQuery();
  const { data: measurementsData, isLoading: isLoadingMeasurements } = trpc.measurements.list.useQuery();

  const assets = useMemo(() => {
    return (assetsData || []).map((asset: any) => ({
      id: asset.id,
      name: asset.name,
      code: asset.code,
      type: asset.type,
      brand: asset.brand,
      model: asset.model,
      year: asset.year,
      plate: asset.plate,
      serialNumber: asset.serial_number,
      notes: asset.notes,
      companyId: asset.company_id,
      createdBy: asset.created_by,
      createdAt: new Date(asset.created_at).getTime(),
      updatedAt: new Date(asset.updated_at).getTime(),
    }));
  }, [assetsData]);

  const measurements = useMemo(() => {
    return (measurementsData || []).map((measurement: any) => ({
      id: measurement.id,
      assetId: measurement.asset_id,
      kilometers: measurement.kilometers,
      liters: measurement.liters,
      consumption: measurement.consumption,
      usedTecfuel: measurement.used_tecfuel,
      notes: measurement.notes,
      weight: measurement.weight,
      route: measurement.route,
      weatherConditions: measurement.weather_conditions,
      timestamp: new Date(measurement.timestamp).getTime(),
      createdBy: measurement.created_by,
      createdAt: new Date(measurement.created_at).getTime(),
      updatedAt: new Date(measurement.updated_at).getTime(),
    }));
  }, [measurementsData]);

  const isLoading = isLoadingAssets || isLoadingMeasurements;

  const styles = StyleSheet.create({
    scrollContainer: {
      flex: 1,
    },
    scrollContent: {
      paddingBottom: 100,
    },
    container: {
      padding: 24,
      gap: 24,
    },
    header: {
      marginBottom: 8,
    },
    title: {
      fontSize: 28,
      fontWeight: "bold",
      color: colors.foreground,
    },
    subtitle: {
      fontSize: 14,
      color: colors.muted,
      marginTop: 4,
    },
    filtersContainer: {
      flexDirection: "row",
      gap: 8,
    },
    filterButton: {
      flex: 1,
      paddingVertical: 8,
      paddingHorizontal: 12,
      borderRadius: 8,
      borderWidth: 1,
    },
    filterButtonInactive: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    filterButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    filterText: {
      fontSize: 12,
      fontWeight: "600",
      textAlign: "center",
    },
    filterTextInactive: {
      color: colors.muted,
    },
    filterTextActive: {
      color: "#ffffff",
    },
    markAllButton: {
      alignSelf: "flex-end",
    },
    markAllButtonText: {
      color: colors.primary,
      fontSize: 14,
      fontWeight: "500",
    },
    emptyContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
      paddingVertical: 48,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.foreground,
      marginTop: 16,
    },
    emptyText: {
      fontSize: 14,
      color: colors.muted,
      textAlign: "center",
      marginTop: 8,
    },
    alertsList: {
      gap: 12,
    },
    alertCard: {
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    alertCardRead: {
      backgroundColor: colors.surface + "80",
    },
    alertCardUnread: {
      backgroundColor: colors.surface,
    },
    alertContent: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: 12,
    },
    alertIconContainer: {
      padding: 8,
      borderRadius: 20,
    },
    alertIconCritical: {
      backgroundColor: colors.error + "20",
    },
    alertIconWarning: {
      backgroundColor: colors.warning + "20",
    },
    alertIconInfo: {
      backgroundColor: colors.primary + "20",
    },
    alertBody: {
      flex: 1,
    },
    alertHeader: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 4,
    },
    alertTitle: {
      fontSize: 16,
      fontWeight: "600",
    },
    alertTitleRead: {
      color: colors.muted,
    },
    alertTitleUnread: {
      color: colors.foreground,
    },
    unreadBadge: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.primary,
    },
    alertDescription: {
      fontSize: 14,
      marginBottom: 8,
    },
    alertDescriptionRead: {
      color: colors.muted + "B3",
    },
    alertDescriptionUnread: {
      color: colors.muted,
    },
    alertFooter: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    alertAssetName: {
      fontSize: 12,
      color: colors.muted,
    },
    alertAction: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    alertActionText: {
      fontSize: 12,
      fontWeight: "500",
      color: colors.primary,
    },
  });

  // Gera alertas
  const allAlerts = useMemo(() => {
    const alerts = generateAllAlerts(assets, measurements, DEFAULT_ALERT_SETTINGS);
    // Marca alertas como lidos se estiverem no set
    return alerts.map((alert) => ({
      ...alert,
      read: readAlerts.has(alert.id),
    }));
  }, [assets, measurements, readAlerts]);

  // Filtra alertas
  const filteredAlerts = useMemo(() => {
    return filterAlertsByType(allAlerts, selectedFilter);
  }, [allAlerts, selectedFilter]);

  const unreadCount = countUnreadAlerts(allAlerts);

  const handleMarkAsRead = (alertId: string) => {
    setReadAlerts((prev) => new Set([...prev, alertId]));
  };

  const handleMarkAllAsRead = () => {
    const allIds = allAlerts.map((a) => a.id);
    setReadAlerts(new Set(allIds));
  };

  const handleAlertPress = (alert: Alert) => {
    // Marca como lido
    handleMarkAsRead(alert.id);

    // Navega para o ativo relacionado
    router.push(`/(tabs)/assets?assetId=${alert.assetId}` as any);
  };

  const getAlertIcon = (type: AlertType) => {
    switch (type) {
      case "critical":
        return "exclamationmark.triangle.fill";
      case "warning":
        return "exclamationmark.circle.fill";
      case "info":
        return "info.circle.fill";
    }
  };

  const getAlertColor = (type: AlertType) => {
    switch (type) {
      case "critical":
        return colors.error;
      case "warning":
        return colors.warning;
      case "info":
        return colors.primary;
    }
  };

  const getAlertBgStyle = (type: AlertType) => {
    switch (type) {
      case "critical":
        return styles.alertIconCritical;
      case "warning":
        return styles.alertIconWarning;
      case "info":
        return styles.alertIconInfo;
    }
  };

  const filters: { value: AlertType | "all"; label: string }[] = [
    { value: "all", label: "Todos" },
    { value: "critical", label: "Críticos" },
    { value: "warning", label: "Avisos" },
    { value: "info", label: "Info" },
  ];

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.muted, marginTop: 16 }}>Carregando alertas...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.scrollContent}>
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.title}>Alertas</Text>
            <Text style={styles.subtitle}>
              {unreadCount > 0 ? `${unreadCount} não lido${unreadCount > 1 ? "s" : ""}` : "Nenhum alerta novo"}
            </Text>
          </View>

          {/* Filtros */}
          <View style={styles.filtersContainer}>
            {filters.map((filter) => {
              const isSelected = selectedFilter === filter.value;
              return (
                <Pressable
                  key={filter.value}
                  onPress={() => setSelectedFilter(filter.value)}
                  style={({ pressed }) => [
                    styles.filterButton,
                    isSelected ? styles.filterButtonActive : styles.filterButtonInactive,
                    {
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text style={[styles.filterText, isSelected ? styles.filterTextActive : styles.filterTextInactive]}>
                    {filter.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* Botão Marcar Todos como Lidos */}
          {unreadCount > 0 && (
            <TouchableOpacity onPress={handleMarkAllAsRead} style={styles.markAllButton}>
              <Text style={styles.markAllButtonText}>Marcar todos como lidos</Text>
            </TouchableOpacity>
          )}

          {/* Lista de Alertas */}
          {filteredAlerts.length === 0 ? (
            <View style={styles.emptyContainer}>
              <IconSymbol name="checkmark.circle.fill" size={64} color={colors.success} />
              <Text style={styles.emptyTitle}>Tudo certo!</Text>
              <Text style={styles.emptyText}>
                {selectedFilter === "all"
                  ? "Nenhum alerta no momento"
                  : `Nenhum alerta do tipo "${filters.find((f) => f.value === selectedFilter)?.label}"`}
              </Text>
            </View>
          ) : (
            <View style={styles.alertsList}>
              {filteredAlerts.map((alert) => (
                <Pressable
                  key={alert.id}
                  onPress={() => handleAlertPress(alert)}
                  style={({ pressed }) => [
                    styles.alertCard,
                    alert.read ? styles.alertCardRead : styles.alertCardUnread,
                    {
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <View style={styles.alertContent}>
                    {/* Ícone */}
                    <View style={[styles.alertIconContainer, getAlertBgStyle(alert.type)]}>
                      <IconSymbol name={getAlertIcon(alert.type)} size={24} color={getAlertColor(alert.type)} />
                    </View>

                    {/* Conteúdo */}
                    <View style={styles.alertBody}>
                      <View style={styles.alertHeader}>
                        <Text style={[styles.alertTitle, alert.read ? styles.alertTitleRead : styles.alertTitleUnread]}>
                          {alert.title}
                        </Text>
                        {!alert.read && <View style={styles.unreadBadge} />}
                      </View>

                      <Text
                        style={[
                          styles.alertDescription,
                          alert.read ? styles.alertDescriptionRead : styles.alertDescriptionUnread,
                        ]}
                      >
                        {alert.description}
                      </Text>

                      <View style={styles.alertFooter}>
                        <Text style={styles.alertAssetName}>{alert.assetName}</Text>
                        {alert.actionable && (
                          <View style={styles.alertAction}>
                            <Text style={styles.alertActionText}>Ver ativo</Text>
                            <IconSymbol name="chevron.right" size={12} color={colors.primary} />
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
