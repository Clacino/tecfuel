import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { router } from "expo-router";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useFuelMulti } from "@/lib/fuel-context-multi";
import { useColors } from "@/hooks/use-colors";
import { formatDateTime, formatConsumption, formatConsumptionWithUnit } from "@/lib/calculations";
import { useState } from "react";

interface GroupedMeasurements {
  year: number;
  months: {
    month: number;
    monthName: string;
    weeks: {
      weekNumber: number;
      weekLabel: string;
      measurements: any[];
    }[];
  }[];
}

export default function MeasurementHistoryScreen() {
  const { selectedAsset, selectedAssetMeasurements, settings } = useFuelMulti();
  const colors = useColors();
  const [expandedYears, setExpandedYears] = useState<Set<number>>(new Set());
  const [expandedMonths, setExpandedMonths] = useState<Set<string>>(new Set());

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    scrollContent: {
      paddingBottom: 24,
    },
    content: {
      padding: 24,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 24,
    },
    backButton: {
      marginRight: 12,
    },
    headerInfo: {
      flex: 1,
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: 'bold',
      color: colors.foreground,
    },
    headerSubtitle: {
      fontSize: 14,
      color: colors.muted,
      marginTop: 4,
    },
    statsCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 24,
      flexDirection: 'row',
      justifyContent: 'space-around',
    },
    statItem: {
      alignItems: 'center',
    },
    statValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.foreground,
      marginBottom: 4,
    },
    statLabel: {
      fontSize: 12,
      color: colors.muted,
    },
    section: {
      marginBottom: 24,
    },
    yearHeader: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 12,
    },
    yearHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    yearIcon: {
      marginRight: 12,
    },
    yearTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.foreground,
    },
    yearStats: {
      fontSize: 12,
      color: colors.muted,
      marginTop: 2,
    },
    chevronIcon: {
      marginLeft: 8,
    },
    monthContainer: {
      marginLeft: 16,
      marginBottom: 12,
    },
    monthHeader: {
      backgroundColor: colors.background,
      borderRadius: 12,
      padding: 12,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderColor: colors.border,
      marginBottom: 8,
    },
    monthHeaderLeft: {
      flexDirection: 'row',
      alignItems: 'center',
      flex: 1,
    },
    monthIcon: {
      marginRight: 10,
    },
    monthTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: colors.foreground,
    },
    monthStats: {
      fontSize: 11,
      color: colors.muted,
      marginTop: 2,
    },
    weekContainer: {
      marginLeft: 16,
      marginBottom: 8,
    },
    weekHeader: {
      paddingVertical: 8,
      paddingHorizontal: 12,
      marginBottom: 6,
    },
    weekTitle: {
      fontSize: 13,
      fontWeight: '600',
      color: colors.muted,
    },
    measurementsList: {
      marginLeft: 8,
    },
    measurementCard: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 12,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    measurementLeft: {
      flex: 1,
    },
    measurementRight: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    editButton: {
      padding: 8,
      borderRadius: 8,
      backgroundColor: colors.primary + '1A',
    },
    measurementValue: {
      fontSize: 18,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 4,
    },
    measurementDetails: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: 4,
    },
    measurementDetail: {
      fontSize: 11,
      color: colors.muted,
      marginRight: 12,
    },
    measurementDate: {
      fontSize: 11,
      color: colors.muted,
    },
    measurementBadge: {
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 999,
    },
    measurementBadgeTecfuel: {
      backgroundColor: colors.success + '33',
    },
    measurementBadgeStandard: {
      backgroundColor: colors.muted + '33',
    },
    measurementBadgeText: {
      fontSize: 11,
      fontWeight: '600',
    },
    measurementBadgeTextTecfuel: {
      color: colors.success,
    },
    measurementBadgeTextStandard: {
      color: colors.muted,
    },
    simpleList: {
      marginTop: 8,
    },
    emptyState: {
      alignItems: 'center',
      paddingVertical: 48,
    },
    emptyIcon: {
      width: 96,
      height: 96,
      backgroundColor: colors.primary + '1A',
      borderRadius: 48,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 16,
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.foreground,
      marginBottom: 8,
    },
    emptyText: {
      fontSize: 14,
      color: colors.muted,
      textAlign: 'center',
    },
  });

  if (!selectedAsset) {
    return (
      <View style={styles.container}>
        <View style={[styles.content, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
          <View style={styles.emptyState}>
            <View style={styles.emptyIcon}>
              <IconSymbol name="exclamationmark.triangle" size={48} color={colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Nenhum ativo selecionado</Text>
            <Text style={styles.emptyText}>Selecione um ativo para ver o histórico</Text>
          </View>
        </View>
      </View>
    );
  }

  const measurements = [...selectedAssetMeasurements].sort(
    (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
  );

  const shouldGroupByTime = measurements.length >= 10;

  // Função para obter o número da semana do ano
  const getWeekNumber = (date: Date): number => {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
    const dayNum = d.getUTCDay() || 7;
    d.setUTCDate(d.getUTCDate() + 4 - dayNum);
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
    return Math.ceil((((d.getTime() - yearStart.getTime()) / 86400000) + 1) / 7);
  };

  // Função para obter o intervalo de datas da semana
  const getWeekDateRange = (year: number, month: number, weekNumber: number): string => {
    const firstMeasurement = measurements.find(m => {
      const d = new Date(m.timestamp);
      return d.getFullYear() === year && d.getMonth() === month && getWeekNumber(d) === weekNumber;
    });

    if (!firstMeasurement) return '';

    const measurementsInWeek = measurements.filter(m => {
      const d = new Date(m.timestamp);
      return d.getFullYear() === year && d.getMonth() === month && getWeekNumber(d) === weekNumber;
    });

    const dates = measurementsInWeek.map(m => new Date(m.timestamp)).sort((a, b) => a.getTime() - b.getTime());
    const firstDay = dates[0].getDate();
    const lastDay = dates[dates.length - 1].getDate();

    if (firstDay === lastDay) {
      return `Dia ${firstDay}`;
    }
    return `${firstDay} a ${lastDay}`;
  };

  // Agrupar por ano, mês e semana
  const groupedMeasurements: GroupedMeasurements[] = shouldGroupByTime
    ? measurements.reduce((acc: GroupedMeasurements[], measurement) => {
        const date = new Date(measurement.timestamp);
        const year = date.getFullYear();
        const month = date.getMonth();
        const weekNumber = getWeekNumber(date);

        let yearGroup = acc.find(y => y.year === year);
        if (!yearGroup) {
          yearGroup = { year, months: [] };
          acc.push(yearGroup);
        }

        let monthGroup = yearGroup.months.find(m => m.month === month);
        if (!monthGroup) {
          const monthNames = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                             'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
          monthGroup = {
            month,
            monthName: monthNames[month],
            weeks: []
          };
          yearGroup.months.push(monthGroup);
        }

        let weekGroup = monthGroup.weeks.find(w => w.weekNumber === weekNumber);
        if (!weekGroup) {
          weekGroup = {
            weekNumber,
            weekLabel: getWeekDateRange(year, month, weekNumber),
            measurements: []
          };
          monthGroup.weeks.push(weekGroup);
        }

        weekGroup.measurements.push(measurement);
        return acc;
      }, [])
    : [];

  const toggleYear = (year: number) => {
    const newExpanded = new Set(expandedYears);
    if (newExpanded.has(year)) {
      newExpanded.delete(year);
    } else {
      newExpanded.add(year);
    }
    setExpandedYears(newExpanded);
  };

  const toggleMonth = (yearMonth: string) => {
    const newExpanded = new Set(expandedMonths);
    if (newExpanded.has(yearMonth)) {
      newExpanded.delete(yearMonth);
    } else {
      newExpanded.add(yearMonth);
    }
    setExpandedMonths(newExpanded);
  };

  const calculateGroupStats = (measurements: any[]) => {
    const withTecfuel = measurements.filter(m => m.usedTecfuel);
    const avgConsumption = measurements.reduce((sum, m) => sum + m.consumption, 0) / measurements.length;
    return {
      count: measurements.length,
      withTecfuel: withTecfuel.length,
      avgConsumption
    };
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.content}>
          <View style={styles.header}>
            <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
              <IconSymbol name="chevron.left" size={28} color={colors.primary} />
            </TouchableOpacity>
            <View style={styles.headerInfo}>
              <Text style={styles.headerTitle}>Histórico de Medições</Text>
              <Text style={styles.headerSubtitle}>{selectedAsset.name}</Text>
            </View>
          </View>

          {measurements.length > 0 ? (
            <>
              <View style={styles.statsCard}>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>{measurements.length}</Text>
                  <Text style={styles.statLabel}>Total</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {measurements.filter(m => m.usedTecfuel).length}
                  </Text>
                  <Text style={styles.statLabel}>Com TECFUEL</Text>
                </View>
                <View style={styles.statItem}>
                  <Text style={styles.statValue}>
                    {measurements.filter(m => !m.usedTecfuel).length}
                  </Text>
                  <Text style={styles.statLabel}>Sem TECFUEL</Text>
                </View>
              </View>

              {shouldGroupByTime ? (
                // Visualização agrupada por ano/mês/semana
                <View>
                  {groupedMeasurements.map((yearGroup) => {
                    const yearStats = calculateGroupStats(
                      yearGroup.months.flatMap(m => m.weeks.flatMap(w => w.measurements))
                    );
                    const isYearExpanded = expandedYears.has(yearGroup.year);

                    return (
                      <View key={yearGroup.year} style={styles.section}>
                        <TouchableOpacity
                          onPress={() => toggleYear(yearGroup.year)}
                          style={styles.yearHeader}
                        >
                          <View style={styles.yearHeaderLeft}>
                            <View style={styles.yearIcon}>
                              <IconSymbol
                                name="calendar"
                                size={24}
                                color={colors.primary}
                              />
                            </View>
                            <View>
                              <Text style={styles.yearTitle}>{yearGroup.year}</Text>
                              <Text style={styles.yearStats}>
                                {yearStats.count} medições • {yearStats.withTecfuel} com TECFUEL
                              </Text>
                            </View>
                          </View>
                          <View style={styles.chevronIcon}>
                            <IconSymbol
                              name={isYearExpanded ? "chevron.up" : "chevron.down"}
                              size={20}
                              color={colors.muted}
                            />
                          </View>
                        </TouchableOpacity>

                        {isYearExpanded && yearGroup.months.map((monthGroup) => {
                          const monthStats = calculateGroupStats(
                            monthGroup.weeks.flatMap(w => w.measurements)
                          );
                          const monthKey = `${yearGroup.year}-${monthGroup.month}`;
                          const isMonthExpanded = expandedMonths.has(monthKey);

                          return (
                            <View key={monthKey} style={styles.monthContainer}>
                              <TouchableOpacity
                                onPress={() => toggleMonth(monthKey)}
                                style={styles.monthHeader}
                              >
                                <View style={styles.monthHeaderLeft}>
                                  <View style={styles.monthIcon}>
                                    <IconSymbol
                                      name="clock"
                                      size={18}
                                      color={colors.primary}
                                    />
                                  </View>
                                  <View style={{ flex: 1 }}>
                                    <Text style={styles.monthTitle}>{monthGroup.monthName}</Text>
                                    <Text style={styles.monthStats}>
                                      {monthStats.count} medições • Média: {formatConsumptionWithUnit(
                                        monthStats.avgConsumption,
                                        selectedAsset!.type,
                                        selectedAsset!.customUnit,
                                        settings.unit
                                      )}
                                    </Text>
                                  </View>
                                </View>
                                <View style={styles.chevronIcon}>
                                  <IconSymbol
                                    name={isMonthExpanded ? "chevron.up" : "chevron.down"}
                                    size={18}
                                    color={colors.muted}
                                  />
                                </View>
                              </TouchableOpacity>

                              {isMonthExpanded && monthGroup.weeks.map((weekGroup) => (
                                <View key={`${monthKey}-${weekGroup.weekNumber}`} style={styles.weekContainer}>
                                  <View style={styles.weekHeader}>
                                    <Text style={styles.weekTitle}>
                                      Semana {weekGroup.weekNumber} • {weekGroup.weekLabel}
                                    </Text>
                                  </View>
                                  <View style={styles.measurementsList}>
                                    {weekGroup.measurements.map((measurement) => (
                                      <View key={measurement.id} style={styles.measurementCard}>
                                        <View style={styles.measurementLeft}>
                                          <Text style={styles.measurementValue}>
                                            {formatConsumptionWithUnit(
                                              measurement.consumption,
                                              selectedAsset!.type,
                                              selectedAsset!.customUnit,
                                              settings.unit
                                            )}
                                          </Text>
                                          <Text style={styles.measurementDate}>
                                            {formatDateTime(measurement.timestamp)}
                                          </Text>
                                          {(measurement.kilometers || measurement.liters) && (
                                            <View style={styles.measurementDetails}>
                                              {measurement.kilometers && (
                                                <Text style={styles.measurementDetail}>
                                                  {measurement.kilometers.toFixed(0)} km
                                                </Text>
                                              )}
                                              {measurement.liters && (
                                                <Text style={styles.measurementDetail}>
                                                  {measurement.liters.toFixed(1)} L
                                                </Text>
                                              )}
                                            </View>
                                          )}
                                        </View>
                                        <View style={styles.measurementRight}>
                                          <TouchableOpacity
                                            onPress={() => router.push(`/edit-measurement?id=${measurement.id}`)}
                                            style={styles.editButton}
                                          >
                                            <IconSymbol name="pencil" size={16} color={colors.primary} />
                                          </TouchableOpacity>
                                          <View
                                            style={[
                                              styles.measurementBadge,
                                              measurement.usedTecfuel
                                                ? styles.measurementBadgeTecfuel
                                                : styles.measurementBadgeStandard
                                            ]}
                                          >
                                            <Text
                                              style={[
                                                styles.measurementBadgeText,
                                                measurement.usedTecfuel
                                                  ? styles.measurementBadgeTextTecfuel
                                                  : styles.measurementBadgeTextStandard
                                              ]}
                                            >
                                              {measurement.usedTecfuel ? "TECFUEL" : "Padrão"}
                                            </Text>
                                          </View>
                                        </View>
                                      </View>
                                    ))}
                                  </View>
                                </View>
                              ))}
                            </View>
                          );
                        })}
                      </View>
                    );
                  })}
                </View>
              ) : (
                // Visualização simples (lista cronológica)
                <View style={styles.simpleList}>
                  {measurements.map((measurement) => (
                    <View key={measurement.id} style={styles.measurementCard}>
                      <View style={styles.measurementLeft}>
                        <Text style={styles.measurementValue}>
                          {formatConsumptionWithUnit(
                            measurement.consumption,
                            selectedAsset!.type,
                            selectedAsset!.customUnit,
                            settings.unit
                          )}
                        </Text>
                        <Text style={styles.measurementDate}>
                          {formatDateTime(measurement.timestamp)}
                        </Text>
                        {(measurement.kilometers || measurement.liters) && (
                          <View style={styles.measurementDetails}>
                            {measurement.kilometers && (
                              <Text style={styles.measurementDetail}>
                                {measurement.kilometers.toFixed(0)} km
                              </Text>
                            )}
                            {measurement.liters && (
                              <Text style={styles.measurementDetail}>
                                {measurement.liters.toFixed(1)} L
                              </Text>
                            )}
                          </View>
                        )}
                      </View>
                      <View style={styles.measurementRight}>
                        <TouchableOpacity
                          onPress={() => router.push(`/edit-measurement?id=${measurement.id}`)}
                          style={styles.editButton}
                        >
                          <IconSymbol name="pencil" size={16} color={colors.primary} />
                        </TouchableOpacity>
                        <View
                          style={[
                            styles.measurementBadge,
                            measurement.usedTecfuel
                              ? styles.measurementBadgeTecfuel
                              : styles.measurementBadgeStandard
                          ]}
                        >
                          <Text
                            style={[
                              styles.measurementBadgeText,
                              measurement.usedTecfuel
                                ? styles.measurementBadgeTextTecfuel
                                : styles.measurementBadgeTextStandard
                            ]}
                          >
                            {measurement.usedTecfuel ? "TECFUEL" : "Padrão"}
                          </Text>
                        </View>
                      </View>
                    </View>
                  ))}
                </View>
              )}
            </>
          ) : (
            <View style={styles.emptyState}>
              <View style={styles.emptyIcon}>
                <IconSymbol name="chart.bar" size={48} color={colors.primary} />
              </View>
              <Text style={styles.emptyTitle}>Nenhuma medição</Text>
              <Text style={styles.emptyText}>
                Adicione medições para visualizar o histórico
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}
