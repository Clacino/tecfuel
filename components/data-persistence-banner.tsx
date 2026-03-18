import { View, Text, StyleSheet } from "react-native";
import { IconSymbol } from "./ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";

interface DataPersistenceBannerProps {
  variant?: "info" | "warning" | "success";
  message?: string;
}

export function DataPersistenceBanner({
  variant = "info",
  message
}: DataPersistenceBannerProps) {
  const colors = useColors();

  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: 'rgba(255, 255, 255, 0.15)',
      borderLeftWidth: 4,
      borderLeftColor:
        variant === "warning" ? '#ffde59' :
        variant === "success" ? '#35b729' :
        '#ffde59',
      borderRadius: 12,
      padding: 16,
      marginBottom: 16,
    },
    iconContainer: {
      marginRight: 12,
      marginTop: 2,
    },
    content: {
      flex: 1,
    },
    title: {
      fontSize: 14,
      fontWeight: '600',
      color: '#ffffff',
      marginBottom: 4,
    },
    description: {
      fontSize: 13,
      color: '#ffffff',
      opacity: 0.9,
      lineHeight: 18,
    },
  });

  const defaultMessages = {
    info: "Para manter seus dados salvos entre atualizações, crie uma conta ou faça login.",
    warning: "Seus dados estão salvos apenas neste dispositivo e serão perdidos em atualizações do app.",
    success: "Seus dados estão sendo sincronizados com a nuvem e permanecerão salvos.",
  };

  const icons = {
    info: "info.circle.fill",
    warning: "exclamationmark.triangle.fill",
    success: "checkmark.circle.fill",
  };

  const iconColors = {
    info: '#ffde59',
    warning: '#ffde59',
    success: '#35b729',
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <IconSymbol
          name={icons[variant]}
          size={20}
          color={iconColors[variant]}
        />
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>
          {variant === "warning" && "Dados Locais"}
          {variant === "success" && "Dados Sincronizados"}
          {variant === "info" && "Persistência de Dados"}
        </Text>
        <Text style={styles.description}>
          {message || defaultMessages[variant]}
        </Text>
      </View>
    </View>
  );
}
