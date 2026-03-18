import { useState, useEffect, useRef } from "react";
import { View, Text, TextInput, Pressable, Alert, ActivityIndicator, Platform } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { trpc } from "@/lib/trpc";

export default function Verify2FAScreen() {
  const colors = useColors();
  const params = useLocalSearchParams();
  const userId = params.userId as string;
  const email = params.email as string;

  const [code, setCode] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [demoCode, setDemoCode] = useState<string | null>(null);

  const inputRef = useRef<TextInput>(null);

  const generateMutation = trpc.twoFactor.generate.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        setCountdown(60);
        if (result.code) {
          setDemoCode(result.code);
          Alert.alert(
            "Código 2FA (Demo)",
            `Código: ${result.code}\n\nEm produção, este código seria enviado por e-mail.`,
            [{ text: "OK" }]
          );
        }
      }
    },
    onError: (error: any) => {
      Alert.alert("Erro", error.message || "Erro ao gerar código");
    },
  });

  const verifyMutation = trpc.twoFactor.verify.useMutation({
    onSuccess: (result) => {
      if (result.success) {
        if (Platform.OS !== "web") {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }
        Alert.alert("Sucesso!", "Código verificado com sucesso!", [
          {
            text: "OK",
            onPress: () => router.replace("/assets"),
          },
        ]);
      }
    },
    onError: (error: any) => {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      }
      Alert.alert("Erro", error.message || "Código inválido");
      setCode("");
    },
  });

  useEffect(() => {
    generateMutation.mutate({ userId });
    setTimeout(() => inputRef.current?.focus(), 500);
  }, []);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleResendCode = () => {
    if (countdown > 0) return;
    generateMutation.mutate({ userId });
  };

  const handleVerify = () => {
    if (code.length !== 6) {
      Alert.alert("Erro", "Por favor, insira o código de 6 dígitos");
      return;
    }
    verifyMutation.mutate({ userId, code });
  };

  const handleCodeChange = (text: string) => {
    // Apenas números
    const numericText = text.replace(/[^0-9]/g, "");
    setCode(numericText.slice(0, 6));
  };

  return (
    <ScreenContainer contentStyle={{ padding: 24 }}>
      <View className="flex-1 justify-center">
        <View className="gap-8">
          {/* Header */}
          <View className="items-center gap-4">
            <View
              className="w-24 h-24 rounded-3xl items-center justify-center"
              style={{ backgroundColor: colors.primary }}
            >
              <IconSymbol name="lock.fill" size={48} color="#ffffff" />
            </View>
            <View className="items-center">
              <Text className="text-3xl font-bold text-foreground mb-2" style={{ color: colors.foreground }}>
                Verificação 2FA
              </Text>
              <Text className="text-base text-muted text-center" style={{ color: colors.muted }}>
                Digite o código de 6 dígitos enviado para
              </Text>
              <Text className="text-sm font-semibold text-primary mt-1" style={{ color: colors.primary }}>
                {email}
              </Text>
            </View>
          </View>

          {/* Demo Code Display (apenas para demonstração) */}
          {demoCode && (
            <View
              className="bg-surface border-2 border-primary rounded-xl p-4"
              style={{ backgroundColor: colors.surface, borderColor: colors.primary }}
            >
              <Text className="text-sm text-muted text-center mb-2" style={{ color: colors.muted }}>
                Código de Demonstração:
              </Text>
              <Text
                className="text-3xl font-bold text-center tracking-widest"
                style={{ color: colors.primary }}
              >
                {demoCode}
              </Text>
            </View>
          )}

          {/* Code Input */}
          <View className="gap-2">
            <Text className="text-sm font-semibold text-foreground" style={{ color: colors.foreground }}>
              Código de Verificação
            </Text>
            <TextInput
              ref={inputRef}
              value={code}
              onChangeText={handleCodeChange}
              placeholder="000000"
              keyboardType="number-pad"
              maxLength={6}
              returnKeyType="done"
              onSubmitEditing={handleVerify}
              editable={!verifyMutation.isPending}
              className="bg-surface border border-border rounded-xl px-4 py-4 text-foreground text-2xl text-center tracking-widest font-bold"
              style={{
                backgroundColor: colors.surface,
                borderColor: colors.border,
                color: colors.foreground,
              }}
              placeholderTextColor={colors.muted}
            />
          </View>

          {/* Verify Button */}
          <Pressable
            onPress={handleVerify}
            disabled={verifyMutation.isPending || code.length !== 6}
            style={({ pressed }) => ({
              transform: [{ scale: pressed ? 0.97 : 1 }],
              opacity: verifyMutation.isPending || code.length !== 6 ? 0.6 : pressed ? 0.9 : 1,
            })}
            className="bg-primary rounded-full py-4"
          >
            {verifyMutation.isPending ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text className="text-white text-center font-semibold text-base">Verificar Código</Text>
            )}
          </Pressable>

          {/* Resend Code */}
          <View className="items-center gap-2">
            <Text className="text-sm text-muted" style={{ color: colors.muted }}>
              Não recebeu o código?
            </Text>
            <Pressable
              onPress={handleResendCode}
              disabled={generateMutation.isPending || countdown > 0}
              style={({ pressed }) => ({
                opacity: generateMutation.isPending || countdown > 0 ? 0.5 : pressed ? 0.7 : 1,
              })}
            >
              <Text className="text-sm font-semibold" style={{ color: colors.primary }}>
                {countdown > 0 ? `Reenviar em ${countdown}s` : generateMutation.isPending ? "Enviando..." : "Reenviar Código"}
              </Text>
            </Pressable>
          </View>

          {/* Cancel */}
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              opacity: pressed ? 0.7 : 1,
            })}
          >
            <Text className="text-sm text-muted text-center" style={{ color: colors.muted }}>
              Cancelar e voltar
            </Text>
          </Pressable>
        </View>
      </View>
    </ScreenContainer>
  );
}
