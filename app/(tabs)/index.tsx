import { View, Text, Pressable, StyleSheet, Image, ScrollView } from "react-native";
import { router } from "expo-router";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { LinearGradient } from "expo-linear-gradient";

export default function HomeScreen() {
  const colors = useColors();

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    gradientHeader: {
      paddingTop: 80,
      paddingBottom: 60,
      alignItems: 'center',
    },
    logoContainer: {
      width: 120,
      height: 120,
      borderRadius: 30,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: 24,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 8,
    },
    logo: {
      width: 80,
      height: 80,
    },
    appName: {
      fontSize: 32,
      fontWeight: 'bold',
      color: '#ffffff',
      marginBottom: 8,
      letterSpacing: 0.5,
    },
    appTagline: {
      fontSize: 16,
      color: '#ffffff',
      opacity: 0.9,
    },
    menuContainer: {
      padding: 24,
      marginTop: -30,
      paddingBottom: 40,
    },
    menuCard: {
      backgroundColor: colors.surface,
      borderRadius: 20,
      padding: 28,
      marginBottom: 16,
      flexDirection: 'row',
      alignItems: 'center',
      borderWidth: 1,
      borderColor: colors.border,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 8,
      elevation: 3,
    },
    menuIconContainer: {
      width: 64,
      height: 64,
      borderRadius: 16,
      alignItems: 'center',
      justifyContent: 'center',
      marginRight: 20,
    },
    menuContent: {
      flex: 1,
    },
    menuTitle: {
      fontSize: 20,
      fontWeight: '600',
      color: colors.foreground,
      marginBottom: 6,
    },
    menuDescription: {
      fontSize: 14,
      color: colors.muted,
      lineHeight: 20,
    },
    chevronContainer: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      marginLeft: 12,
    },
  });

  const menuItems = [
    {
      title: "Dashboard",
      description: "Visão geral e estatísticas dos seus ativos",
      icon: "chart.bar.fill",
      gradient: ['#0a7ea4', '#0d9dc9'],
      route: "/(tabs)/overview",
    },
    {
      title: "Ativos",
      description: "Gerencie seus veículos e máquinas",
      icon: "car.fill",
      gradient: ['#22c55e', '#34d76e'],
      route: "/assets",
    },
    {
      title: "Análise",
      description: "Relatórios e comparações detalhadas",
      icon: "chart.xyaxis.line",
      gradient: ['#f59e0b', '#fbbf24'],
      route: "/(tabs)/analysis",
    },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <LinearGradient
        colors={['#0a7ea4', '#0d9dc9', '#0a7ea4']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientHeader}
      >
        <View style={styles.logoContainer}>
          <Image
            source={require('@/assets/images/icon.png')}
            style={styles.logo}
            resizeMode="contain"
          />
        </View>
        <Text style={styles.appName}>Fuel Manager</Text>
        <Text style={styles.appTagline}>Gestão inteligente de combustível</Text>
      </LinearGradient>

      <View style={styles.menuContainer}>
        {menuItems.map((item, index) => (
          <Pressable
            key={index}
            onPress={() => router.push(item.route as any)}
            style={({ pressed }) => [
              styles.menuCard,
              {
                opacity: pressed ? 0.7 : 1,
                transform: [{ scale: pressed ? 0.98 : 1 }],
              }
            ]}
          >
            <LinearGradient
              colors={item.gradient}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.menuIconContainer}
            >
              <IconSymbol name={item.icon as any} size={32} color="#ffffff" />
            </LinearGradient>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>{item.title}</Text>
              <Text style={styles.menuDescription}>{item.description}</Text>
            </View>
            <View style={styles.chevronContainer}>
              <IconSymbol name="chevron.right" size={18} color={colors.muted} />
            </View>
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}
