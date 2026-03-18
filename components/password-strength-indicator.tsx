import { View, Text, StyleSheet } from "react-native";
import { usePasswordStrength } from "@/hooks/use-password-strength";
import { useColors } from "@/hooks/use-colors";

interface PasswordStrengthIndicatorProps {
  password: string;
  showSuggestions?: boolean;
}

/**
 * Componente que exibe a força da senha com barra de progresso e sugestões
 */
export function PasswordStrengthIndicator({
  password,
  showSuggestions = true,
}: PasswordStrengthIndicatorProps) {
  const colors = useColors();
  const { score, label, color, suggestions } = usePasswordStrength(password);

  const styles = StyleSheet.create({
    container: {
      gap: 8,
      marginTop: 8,
    },
    progressContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    progressBar: {
      flex: 1,
      height: 8,
      backgroundColor: 'rgba(255, 255, 255, 0.3)',
      borderRadius: 9999,
      overflow: 'hidden',
    },
    progressFill: {
      width: `${score}%`,
      backgroundColor: color,
      height: "100%",
      borderRadius: 9999,
    },
    label: {
      fontSize: 12,
      fontWeight: '500',
      color: color,
    },
    suggestionsContainer: {
      gap: 4,
    },
    suggestionText: {
      fontSize: 12,
      color: '#ffffff',
      opacity: 0.8,
    },
  });

  if (!password) {
    return null;
  }

  return (
    <View style={styles.container}>
      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={styles.progressFill} />
        </View>
        <Text style={styles.label}>
          {label}
        </Text>
      </View>

      {showSuggestions && suggestions.length > 0 && (
        <View style={styles.suggestionsContainer}>
          {suggestions.map((suggestion, index) => (
            <Text key={index} style={styles.suggestionText}>
              • {suggestion}
            </Text>
          ))}
        </View>
      )}
    </View>
  );
}
