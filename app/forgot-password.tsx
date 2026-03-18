import { useState } from "react";
import { View, Text, TextInput, Pressable, Platform, Alert, ActivityIndicator } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { supabase } from "@/lib/supabase-client";

export default function ForgotPasswordScreen() {
  const colors = useColors();

  const [email, setEmail] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleRequestReset = async () => {
    if (!email.trim() || !email.includes("@")) {
      Alert.alert("Erro", "Por favor, insira um e-mail válido.");
      return;
    }

    setIsSubmitting(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: 'fueltracker://user/reset-password',
      });

      if (error) {
        throw error;
      }

      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert(
        "E-mail Enviado",
        "Enviamos instruções para redefinir sua senha. Verifique sua caixa de entrada.",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error: any) {
      console.error("Request reset error:", error);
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
              <Text className="text-3xl font-bold text-foreground">Esqueci minha senha</Text>
              <Text className="text-base text-muted mt-2 text-center">
                Digite seu e-mail para receber instruções de recuperação
              </Text>
            </View>
          </View>

          {/* Formulário */}
          <View className="gap-4">
            <View>
              <Text className="text-sm font-medium text-foreground mb-2">E-mail *</Text>
              <TextInput
                className="bg-surface border border-border rounded-xl px-4 py-3 text-foreground text-base"
                placeholder="seu@email.com"
                placeholderTextColor="#9BA1A6"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                returnKeyType="done"
                onSubmitEditing={handleRequestReset}
                editable={!isSubmitting}
              />
            </View>
          </View>

          {/* Botão */}
          <Pressable
            onPress={handleRequestReset}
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
                Enviar Instruções
              </Text>
            )}
          </Pressable>

          {/* Link para Voltar */}
          <Pressable
            onPress={() => router.back()}
            disabled={isSubmitting}
            style={({ pressed }: { pressed: boolean }) => ({
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text className="text-sm text-muted text-center">
              Lembrou sua senha?{" "}
              <Text className="text-primary font-semibold">Fazer Login</Text>
            </Text>
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}
