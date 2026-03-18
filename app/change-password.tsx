import { useState } from "react";
import { View, Text, TextInput, Pressable, Alert, ActivityIndicator, Platform } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { PasswordStrengthIndicator } from "@/components/password-strength-indicator";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { usePasswordStrength } from "@/hooks/use-password-strength";

export default function ChangePasswordScreen() {
  const colors = useColors();
  const { user } = useAuth();
  
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const passwordStrength = usePasswordStrength(newPassword);

  const handleChangePassword = async () => {
    // Validações
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Erro", "Por favor, preencha todos os campos");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Erro", "As senhas não coincidem");
      return;
    }

    if (newPassword.length < 6) {
      Alert.alert("Erro", "A nova senha deve ter no mínimo 6 caracteres");
      return;
    }

    if (passwordStrength.strength === "weak") {
      Alert.alert(
        "Senha Fraca",
        "Sua senha é muito fraca. Por favor, escolha uma senha mais forte.",
        [{ text: "OK" }]
      );
      return;
    }

    setIsLoading(true);
    try {
      // Simular chamada à API (implementar com tRPC)
      await new Promise((resolve) => setTimeout(resolve, 1500));
      
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert("Sucesso!", "Senha alterada com sucesso!", [
        {
          text: "OK",
          onPress: () => router.back(),
        },
      ]);
    } catch (error: any) {
      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      Alert.alert("Erro", error.message || "Erro ao alterar senha");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer contentStyle={{ padding: 24 }}>
      <View className="flex-1">
        {/* Header */}
        <View className="flex-row items-center gap-4 mb-8">
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
          </Pressable>
          <View className="flex-1">
            <Text className="text-2xl font-bold text-foreground" style={{ color: colors.foreground }}>
              Alterar Senha
            </Text>
            <Text className="text-sm text-muted" style={{ color: colors.muted }}>
              Crie uma nova senha segura
            </Text>
          </View>
        </View>

        {/* Form */}
        <View className="gap-6">
          {/* Current Password */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground" style={{ color: colors.foreground }}>
              Senha Atual *
            </Text>
            <View className="relative">
              <TextInput
                value={currentPassword}
                onChangeText={setCurrentPassword}
                placeholder="Digite sua senha atual"
                secureTextEntry={!showCurrentPassword}
                autoCapitalize="none"
                returnKeyType="next"
                className="bg-surface border border-border rounded-xl px-4 py-4 pr-12 text-foreground"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.foreground,
                }}
                placeholderTextColor={colors.muted}
              />
              <Pressable
                onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                  position: "absolute",
                  right: 12,
                  top: 16,
                })}
              >
                <IconSymbol
                  name={showCurrentPassword ? "eye.slash" : "eye"}
                  size={24}
                  color={colors.muted}
                />
              </Pressable>
            </View>
          </View>

          {/* New Password */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground" style={{ color: colors.foreground }}>
              Nova Senha *
            </Text>
            <View className="relative">
              <TextInput
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Digite sua nova senha"
                secureTextEntry={!showNewPassword}
                autoCapitalize="none"
                returnKeyType="next"
                className="bg-surface border border-border rounded-xl px-4 py-4 pr-12 text-foreground"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.foreground,
                }}
                placeholderTextColor={colors.muted}
              />
              <Pressable
                onPress={() => setShowNewPassword(!showNewPassword)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                  position: "absolute",
                  right: 12,
                  top: 16,
                })}
              >
                <IconSymbol
                  name={showNewPassword ? "eye.slash" : "eye"}
                  size={24}
                  color={colors.muted}
                />
              </Pressable>
            </View>
            {newPassword.length > 0 && <PasswordStrengthIndicator password={newPassword} />}
          </View>

          {/* Confirm Password */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground" style={{ color: colors.foreground }}>
              Confirmar Nova Senha *
            </Text>
            <View className="relative">
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Digite novamente sua nova senha"
                secureTextEntry={!showConfirmPassword}
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleChangePassword}
                className="bg-surface border border-border rounded-xl px-4 py-4 pr-12 text-foreground"
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.foreground,
                }}
                placeholderTextColor={colors.muted}
              />
              <Pressable
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                style={({ pressed }) => ({
                  opacity: pressed ? 0.6 : 1,
                  position: "absolute",
                  right: 12,
                  top: 16,
                })}
              >
                <IconSymbol
                  name={showConfirmPassword ? "eye.slash" : "eye"}
                  size={24}
                  color={colors.muted}
                />
              </Pressable>
            </View>
            {confirmPassword.length > 0 && newPassword !== confirmPassword && (
              <Text className="text-xs" style={{ color: colors.error }}>
                As senhas não coincidem
              </Text>
            )}
          </View>

          {/* Submit Button */}
          <Pressable
            onPress={handleChangePassword}
            disabled={isLoading}
            style={({ pressed }) => ({
              transform: [{ scale: pressed ? 0.97 : 1 }],
              opacity: isLoading ? 0.6 : pressed ? 0.9 : 1,
            })}
            className="bg-primary rounded-full py-4 mt-4"
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white text-center font-semibold text-base">Alterar Senha</Text>
            )}
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}
