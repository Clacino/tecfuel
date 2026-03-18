import { useState, useMemo } from "react";
import { View, Text, FlatList, TouchableOpacity, TextInput, Platform, StyleSheet } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useFuelMulti } from "@/lib/fuel-context-multi";
import { useColors } from "@/hooks/use-colors";
import { searchAssets, sortAssets } from "@/lib/calculations-multi";
import type { Asset, AssetSort } from "@/lib/types";
import { formatDateTime, formatConsumptionWithUnit } from "@/lib/calculations";
import { formatAssetBrandModel, formatTecfuelId, getAssetTypeLabel } from "@/lib/utils/asset-formatters";

export default function AssetsScreen() {
  const { assets, measurements, selectAsset } = useFuelMulti();
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<AssetSort>("name");

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      padding: 24,
      paddingBottom: 16,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
    },
    backButton: {
      padding: 8,
      marginLeft: -8,
    },
    headerContent: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 30,
      fontWeight: 'bold',
      color: colors.foreground,
    },
    headerSubtitle: {
      fontSize: 14,
      color: colors.muted,
      marginTop: 4,
    },
    searchContainer: {
      paddingHorizontal: 24,
      paddingBottom: 16,
    },
    searchBox: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      flexDirection: 'row',
      alignItems: 'center',
    },
    searchInput: {
      flex: 1,
      marginLeft: 8,
      fontSize: 16,
      color: colors.foreground,
    },
    assetCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 12,
    },
    assetHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      marginBottom: 8,
    },
    assetInfo: {
      flex: 1,
    },
    assetName: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.foreground,
    },
    assetCode: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 4,
    },
    assetPlate: {
      fontSize: 12,
      color: colors.muted,
    },
    assetDetails: {
      marginTop: 8,
      gap: 4,
    },
    assetDetailRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
    },
    assetDetailLabel: {
      fontSize: 11,
      color: colors.muted,
      fontWeight: '600',
    },
    assetDetailValue: {
      fontSize: 11,
      color: colors.foreground,
    },
    assetHeaderRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    assetTypeBadge: {
      backgroundColor: colors.primary + '1A',
      paddingHorizontal: 12,
      paddingVertical: 4,
      borderRadius: 999,
    },
    assetTypeText: {
      fontSize: 12,
      fontWeight: '500',
      color: colors.primary,
    },
    measurementRow: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginTop: 8,
      paddingTop: 8,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    measurementLabel: {
      fontSize: 12,
      color: colors.muted,
    },
    measurementValue: {
      fontSize: 14,
      fontWeight: '500',
      color: colors.foreground,
    },
    measurementRight: {
      alignItems: 'flex-end',
    },
    emptyContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 24,
    },
    emptyText: {
      fontSize: 14,
      color: colors.muted,
      textAlign: 'center',
      marginBottom: 16,
    },
    addButton: {
      backgroundColor: colors.primary,
      borderRadius: 999,
      paddingHorizontal: 24,
      paddingVertical: 12,
    },
    addButtonText: {
      color: '#ffffff',
      fontWeight: '600',
      fontSize: 14,
    },
    fab: {
      position: 'absolute',
      bottom: 24,
      right: 24,
      backgroundColor: colors.primary,
      width: 64,
      height: 64,
      borderRadius: 32,
      alignItems: 'center',
      justifyContent: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.3,
      shadowRadius: 8,
      elevation: 8,
    },
  });

  const filteredAndSortedAssets = useMemo(() => {
    const searched = searchAssets(assets, searchQuery);
    return sortAssets(searched, measurements, sortBy);
  }, [assets, measurements, searchQuery, sortBy]);

  const handleSelectAsset = async (asset: Asset) => {
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    await selectAsset(asset.id);
    router.push("/(tabs)/asset" as any);
  };

  const handleAddAsset = () => {
    router.push("/asset-form" as any);
  };

  const getLastMeasurement = (assetId: string) => {
    const assetMeasurements = measurements.filter((m) => m.assetId === assetId);
    if (assetMeasurements.length === 0) return null;
    return assetMeasurements.reduce((latest, m) => (m.timestamp > latest.timestamp ? m : latest));
  };

  const renderItem = ({ item }: { item: Asset }) => {
    const lastMeasurement = getLastMeasurement(item.id);
    const assetMeasurementCount = measurements.filter((m) => m.assetId === item.id).length;

    return (
      <TouchableOpacity
        onPress={() => handleSelectAsset(item)}
        style={[styles.assetCard, { opacity: 0.9 }]}
        activeOpacity={0.7}
      >
        <View style={styles.assetHeader}>
          <View style={styles.assetInfo}>
            <Text style={styles.assetName}>{item.name}</Text>
            <Text style={styles.assetCode}>{item.code}</Text>
            {item.plate && <Text style={styles.assetPlate}>Placa: {item.plate}</Text>}
          </View>
          <View style={styles.assetHeaderRight}>
            <View style={styles.assetTypeBadge}>
              <Text style={styles.assetTypeText}>{getAssetTypeLabel(item.type)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.assetDetails}>
          {item.subType && (
            <View style={styles.assetDetailRow}>
              <Text style={styles.assetDetailLabel}>Tipo:</Text>
              <Text style={styles.assetDetailValue}>{item.subType}</Text>
            </View>
          )}
          {(item.brand || item.model) && (
            <View style={styles.assetDetailRow}>
              <Text style={styles.assetDetailLabel}>Marca/Modelo:</Text>
              <Text style={styles.assetDetailValue}>{formatAssetBrandModel(item.brand, item.model)}</Text>
            </View>
          )}
          <View style={styles.assetDetailRow}>
            <Text style={styles.assetDetailLabel}>ID TECFUEL:</Text>
            <Text style={[styles.assetDetailValue, !item.tecfuelId && { fontStyle: 'italic', color: colors.muted }]}>
              {formatTecfuelId(item.tecfuelId)}
            </Text>
          </View>
        </View>

        {lastMeasurement ? (
          <View style={styles.measurementRow}>
            <View>
              <Text style={styles.measurementLabel}>Última medição</Text>
              <Text style={styles.measurementValue}>
                {formatConsumptionWithUnit(lastMeasurement.consumption, item.type, item.customUnit)}
              </Text>
            </View>
            <View style={styles.measurementRight}>
              <Text style={styles.measurementLabel}>{formatDateTime(lastMeasurement.timestamp)}</Text>
              <Text style={styles.measurementLabel}>{assetMeasurementCount} medições</Text>
            </View>
          </View>
        ) : (
          <View style={[styles.measurementRow, { justifyContent: 'flex-start' }]}>
            <Text style={styles.measurementLabel}>Nenhuma medição registrada</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <IconSymbol name="chevron.left" size={24} color={colors.primary} />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Ativos</Text>
          <Text style={styles.headerSubtitle}>{assets.length} cadastrados</Text>
        </View>
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBox}>
          <IconSymbol name="paperplane.fill" size={20} color={colors.muted} />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar por nome, código ou placa..."
            placeholderTextColor="#9BA1A6"
            value={searchQuery}
            onChangeText={setSearchQuery}
            returnKeyType="search"
          />
        </View>
      </View>

      {filteredAndSortedAssets.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>
            {searchQuery ? "Nenhum ativo encontrado." : "Nenhum ativo cadastrado ainda."}
          </Text>
          {!searchQuery && (
            <TouchableOpacity onPress={handleAddAsset} style={styles.addButton}>
              <Text style={styles.addButtonText}>Cadastrar Primeiro Ativo</Text>
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <FlatList
          data={filteredAndSortedAssets}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
          initialNumToRender={20}
          maxToRenderPerBatch={10}
          windowSize={5}
          removeClippedSubviews={true}
        />
      )}

      <TouchableOpacity
        onPress={handleAddAsset}
        style={styles.fab}
        activeOpacity={0.8}
      >
        <IconSymbol name="plus" size={32} color="#ffffff" />
      </TouchableOpacity>
    </View>
  );
}
