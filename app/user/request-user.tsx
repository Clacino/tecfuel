import { useState } from "react";
import {
  View,
  Text,
  Pressable,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  ScrollView,
} from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useAuthBackend } from "@/hooks/use-auth-backend";
import { trpc } from "@/lib/trpc";

export default function RequestUserScreen() {
  const colors = useColors();
  const { user: currentUser } = useAuthBackend();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [requestEmail, setRequestEmail] = useState("");
  const [requestName, setRequestName] = useState("");
  const [requestRole, setRequestRole] = useState<"admin" | "member" | "viewer">("member");

  const handleSubmitRequest = async () => {
    if (!requestEmail.trim() || !requestEmail.includes("@")) {
      Alert.alert("Erro", "Por favor, insira um e-mail válido.");
      return;
    }

    if (!requestName.trim()) {
      Alert.alert("Erro", "Por favor, insira o nome do usuário.");
      return;
    }

    if (!currentUser?.companyId || !currentUser?.id) {
      Alert.alert("Erro", "Usuário não autenticado.");
      return;
    }

    setIsSubmitting(true);

    try {
      await trpc.userRequests.create.mutate({
        companyId: currentUser.companyId,
        requestedBy: currentUser.id,
        email: requestEmail.trim(),
        name: requestName.trim(),
        role: requestRole,
      });

      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert(
        "Sucesso!",
        "Solicitação enviada ao administrador. Você será notificado quando for aprovada.",
        [{ text: "OK", onPress: () => router.back() }]
      );
      
      setRequestEmail("");
      setRequestName("");
      setRequestRole("member");
    } catch (error: any) {
      console.error("Error submitting request:", error);
      Alert.alert("Erro", error.message || "Não foi possível enviar a solicitação.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin":
        return "Admin";
      case "member":
        return "Membro";
      case "viewer":
        return "Visualizador";
      default:
        return role;
    }
  };

  return (
    <ScreenContainer>
      <ScrollView className="flex-1" contentContainerStyle={{ paddingBottom: 24 }}>
        <View className="p-6">
          {/* Header */}
          <View className="flex-row items-center justify-between mb-6">
            <Pressable
              onPress={() => router.back()}
              style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
            >
              <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
            </Pressable>
            <Text className="text-xl font-bold text-foreground">Solicitar Usuário</Text>
            <View style={{ width: 28 }} />
          </View>

          {/* Company Info */}
          <View className="bg-surface rounded-2xl p-4 mb-4 border border-border">
            <Text className="text-sm text-muted mb-1">Empresa</Text>
            <Text className="text-lg font-semibold text-foreground">{currentUser?.companyName}</Text>
          </View>

          {/* Info Card */}
          <View className="bg-primary/10 rounded-2xl p-4 mb-6 border border-primary/30">
            <Text className="text-sm text-foreground leading-relaxed">
              ℹ️ Sua solicitação será enviada ao administrador da empresa para aprovação. 
              Você receberá uma notificação quando a solicitação for processada.
            </Text>
          </View>

          {/* Request Form */}
          <View className="bg-surface rounded-2xl p-4 mb-4 border border-border">
            <Text className="text-base font-semibold text-foreground mb-3">Dados do Novo Usuário</Text>
            
            <View className="gap-3">
              <View>
                <Text className="text-sm font-medium text-foreground mb-2">Nome completo</Text>
                <TextInput
                  className="bg-background border border-border rounded-xl px-4 py-3 text-foreground"
                  placeholder="Digite o nome completo"
                  placeholderTextColor="#9BA1A6"
                  value={requestName}
                  onChangeText={setRequestName}
                  editable={!isSubmitting}
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-foreground mb-2">E-mail</Text>
                <TextInput
                  className="bg-background border border-border rounded-xl px-4 py-3 text-foreground"
                  placeholder="Digite o e-mail"
                  placeholderTextColor="#9BA1A6"
                  value={requestEmail}
                  onChangeText={setRequestEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  editable={!isSubmitting}
                />
              </View>

              <View>
                <Text className="text-sm font-medium text-foreground mb-2">Permissão</Text>
                <View className="flex-row gap-2">
                  {(["member", "viewer", "admin"] as const).map((role) => (
                    <Pressable
                      key={role}
                      onPress={() => setRequestRole(role)}
                      style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
                      className={`flex-1 py-2 rounded-lg border ${
                        requestRole === role
                          ? "bg-primary border-primary"
                          : "bg-background border-border"
                      }`}
                    >
                      <Text
                        className={`text-center text-sm font-medium ${
                          requestRole === role ? "text-white" : "text-foreground"
                        }`}
                      >
                        {getRoleLabel(role)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            </View>
          </View>

          {/* Action Buttons */}
          <View className="flex-row gap-2">
            <Pressable
              onPress={() => router.back()}
              disabled={isSubmitting}
              style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
              className="flex-1 py-3 rounded-xl bg-surface border border-border"
            >
              <Text className="text-center font-medium text-foreground">Cancelar</Text>
            </Pressable>

            <Pressable
              onPress={handleSubmitRequest}
              disabled={isSubmitting}
              style={({ pressed }) => ({ opacity: isSubmitting ? 0.6 : pressed ? 0.9 : 1 })}
              className="flex-1 py-3 rounded-xl bg-primary"
            >
              {isSubmitting ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <Text className="text-center font-semibold text-white">Enviar Solicitação</Text>
              )}
            </Pressable>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
