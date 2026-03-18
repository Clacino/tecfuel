import { Tabs } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { HapticTab } from "@/components/haptic-tab";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { Platform } from "react-native";
import { useColors } from "@/hooks/use-colors";

export default function TabLayout() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const bottomPadding = Platform.OS === "web" ? 12 : Math.max(insets.bottom, 8);
  const tabBarHeight = 56 + bottomPadding;

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: colors.tint,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarStyle: {
          paddingTop: 8,
          paddingBottom: bottomPadding,
          height: tabBarHeight,
          backgroundColor: colors.background,
          borderTopColor: colors.border,
          borderTopWidth: 0.5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="house.fill" color={color} />,
          href: "/",
        }}
      />
      <Tabs.Screen
        name="assets"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="add-measurement"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="asset"
        options={{
          title: "Ativos",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="car.fill" color={color} />,
          href: "/(tabs)/assets",
        }}
      />
      <Tabs.Screen
        name="overview"
        options={{
          title: "Dashboard",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="chart.bar.fill" color={color} />,
          href: "/(tabs)/overview",
        }}
      />
      <Tabs.Screen
        name="analysis"
        options={{
          title: "Análise",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="chart.line.uptrend.xyaxis" color={color} />,
          href: "/(tabs)/analysis",
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: "Configurações",
          tabBarIcon: ({ color }) => <IconSymbol size={28} name="gearshape.fill" color={color} />,
          href: "/(tabs)/settings",
        }}
      />
      <Tabs.Screen
        name="overview-test"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="overview-backup"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
