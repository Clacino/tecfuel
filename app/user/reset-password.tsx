import { useState } from "react";
import { View, Text, TextInput, Pressable, Platform, Alert, ActivityIndicator } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";
import { PasswordStrengthIndicator } from "@/components/password-strength-indicator";

export default function ResetPasswordScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{ token?: string }>();
  
  const [token, setToken] = useState(params.token || "");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const resetPasswordMutation = trpc.passwordReset.resetPassword.useMutation();

  const handleResetPassword = async () => {
    if (!token.trim()) {
      Alert.alert("Erro", "Token de recuperação não fornecido.");
      return;
    }

    if (!newPassword || newPassword.length < 6) {
      Alert.alert("Erro", "A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Erro", "As senhas não coincidem.");
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await resetPasswordMutation.mutateAsync({
        token: token.trim(),
        newPassword,
      });

      if (result.success) {
        if (Platform.OS !== "web") {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        
        Alert.alert(
          "Sucesso!",
          "Sua senha foi redefinida com sucesso. Faça login com sua nova senha.",
          [
            {
              text: "OK",
              onPress: () => router.replace("/login"),
            },
          ]
        );
      }
    } catch (error: any) {
      console.error("Reset password error:", error);
      Alert.alert("Erro", error.message || "Ocorreu um erro inesperado. Tente novamente.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScreenContainer contentStyle={{ padding: 24 }}>
      <View className="flex-1 justify-center">
        <View className="gap-8">
          {/* Header */}
          <View className="items-center gap-4">
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => ({
                position: 'absolute',
                left: 0,
                top: 0,
                opacity: pressed ? 0.6 : 1,
              })}
            >
              <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
            </Pressable>
            
            <View className="w-24 h-24 bg-primary rounded-3xl items-center justify-center">
              <IconSymbol name="lock.fill" size={48} color="#ffffff" />
            </View>
            <View className="items-center">
              <Text className="text-3xl font-bold text-foreground">Redefinir Senha</Text>
              <Text className="text-base text-muted mt-2 text-center">
                Digite sua nova senha
              </Text>
            </View>
          </View>

          {/* Formulário */}
          <View className="gap-4">
            {!params.token && (
              <View>
                <Text className="text-sm font-medium text-foreground mb-2">Token de Recuperação *</Text>
                <TextInput
                  className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground text-base"
                  placeholder="Cole o token aqui"
                  placeholderTextColor="#9BA1A6"
                  value={token}
                  onChangeText={setToken}
                  autoCapitalize="none"
                  returnKeyType="next"
                  editable={!isSubmitting}
                />
              </View>
            )}

            <View>
              <Text className="text-sm font-medium text-foreground mb-2">Nova Senha *</Text>
              <View className="relative">
                <TextInput
                  className="bg-surface border border-border rounded-xl px-4 py-3 pr-12 text-foreground text-base"
                  placeholder="Mínimo 6 caracteres"
                  placeholderTextColor="#9BA1A6"
                  value={newPassword}
                  onChangeText={setNewPassword}
                  secureTextEntry={!showPassword}
                  returnKeyType="next"
                  editable={!isSubmitting}
                />
                <Pressable
                  onPress={() => setShowPassword(!showPassword)}
                  style={({ pressed }) => ({
                    position: 'absolute',
                    right: 12,
                    top: 12,
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <IconSymbol
                    name={showPassword ? "eye.slash" : "eye"}
                    size={24}
                    color={colors.muted}
                  />
                </Pressable>
              </View>
              <PasswordStrengthIndicator password={newPassword} />
            </View>

            <View>
              <Text className="text-sm font-medium text-foreground mb-2">Confirmar Nova Senha *</Text>
              <View className="relative">
                <TextInput
                  className="bg-surface border border-border rounded-xl px-4 py-3 pr-12 text-foreground text-base"
                  placeholder="Digite a senha novamente"
                  placeholderTextColor="#9BA1A6"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showConfirmPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleResetPassword}
                  editable={!isSubmitting}
                />
                <Pressable
                  onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                  style={({ pressed }) => ({
                    position: 'absolute',
                    right: 12,
                    top: 12,
                    opacity: pressed ? 0.6 : 1,
                  })}
                >
                  <IconSymbol
                    name={showConfirmPassword ? "eye.slash" : "eye"}
                    size={24}
                    color={colors.muted}
                  />
                </Pressable>
              </View>
            </View>
          </View>

          {/* Botão */}
          <Pressable
            onPress={handleResetPassword}
            disabled={isSubmitting}
            style={({ pressed }: { pressed: boolean }) => ({
              transform: [{ scale: pressed ? 0.97 : 1 }],
              opacity: isSubmitting ? 0.6 : pressed ? 0.9 : 1,
            })}
            className="bg-primary rounded-full py-4"
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white text-center font-semibold text-base">
                Redefinir Senha
              </Text>
            )}
          </Pressable>

          {/* Info */}
          <View className="bg-surface rounded-2xl p-4 border border-border">
            <Text className="text-xs text-muted leading-relaxed text-center">
              🔒 Sua nova senha será criptografada{"\n"}
              e você poderá fazer login imediatamente
            </Text>
          </View>
        </View>
      </View>
    </ScreenContainer>
  );
}
