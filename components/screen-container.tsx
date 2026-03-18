import { View, type ViewProps, StyleSheet, type ViewStyle } from "react-native";
import { SafeAreaView, type Edge } from "react-native-safe-area-context";
import { useColors } from "@/hooks/use-colors";

export interface ScreenContainerProps extends ViewProps {
  /**
   * SafeArea edges to apply. Defaults to ["top", "left", "right"].
   * Bottom is typically handled by Tab Bar.
   */
  edges?: Edge[];
  /**
   * Additional style for the content area.
   */
  contentStyle?: ViewStyle;
  /**
   * Additional style for the outer container (background layer).
   */
  containerStyle?: ViewStyle;
  /**
   * Additional style for the SafeAreaView (content layer).
   */
  safeAreaStyle?: ViewStyle;
}

/**
 * A container component that properly handles SafeArea and background colors.
 *
 * The outer View extends to full screen (including status bar area) with the background color,
 * while the inner SafeAreaView ensures content is within safe bounds.
 *
 * Usage:
 * ```tsx
 * <ScreenContainer contentStyle={{ padding: 16 }}>
 *   <Text style={{ fontSize: 24, fontWeight: 'bold' }}>
 *     Welcome
 *   </Text>
 * </ScreenContainer>
 * ```
 */
export function ScreenContainer({
  children,
  edges = ["top", "left", "right"],
  contentStyle,
  containerStyle,
  safeAreaStyle,
  style,
  ...props
}: ScreenContainerProps) {
  const colors = useColors();

  const styles = StyleSheet.create({
    outerContainer: {
      flex: 1,
      backgroundColor: colors.background,
    },
    safeArea: {
      flex: 1,
    },
    contentContainer: {
      flex: 1,
    },
  });

  return (
    <View
      style={[styles.outerContainer, containerStyle]}
      {...props}
    >
      <SafeAreaView
        edges={edges}
        style={[styles.safeArea, safeAreaStyle, style]}
      >
        <View style={[styles.contentContainer, contentStyle]}>
          {children}
        </View>
      </SafeAreaView>
    </View>
  );
}
