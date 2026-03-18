import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  Alert,
  ActivityIndicator,
  Platform,
} from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useAuthBackend } from "@/hooks/use-auth-backend";
import { trpc } from "@/lib/trpc";

interface UserRequest {
  id: string;
  email: string;
  name: string;
  role: string;
  status: string;
  createdAt: Date;
  requestedBy: string;
}

export default function PendingRequestsScreen() {
  const colors = useColors();
  const { user: currentUser } = useAuthBackend();

  const [processingId, setProcessingId] = useState<string | null>(null);

  const { data: requests, isLoading, refetch } = trpc.userRequests.listPending.useQuery(
    { companyId: currentUser?.companyId || "" },
    { enabled: !!currentUser?.companyId }
  );

  const approveMutation = trpc.userRequests.approve.useMutation({
    onSuccess: () => {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      Alert.alert("Sucesso!", "Solicitação aprovada e convite enviado.");
      refetch();
      setProcessingId(null);
    },
    onError: (error: any) => {
      console.error("Error approving request:", error);
      Alert.alert("Erro", error.message || "Não foi possível aprovar a solicitação.");
      setProcessingId(null);
    },
  });

  const rejectMutation = trpc.userRequests.reject.useMutation({
    onSuccess: () => {
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      Alert.alert("Solicitação recusada.");
      refetch();
      setProcessingId(null);
    },
    onError: (error: any) => {
      console.error("Error rejecting request:", error);
      Alert.alert("Erro", error.message || "Não foi possível recusar a solicitação.");
      setProcessingId(null);
    },
  });

  const handleApprove = async (requestId: string, userName: string) => {
    if (!currentUser?.id) return;

    Alert.alert(
      "Aprovar Solicitação",
      `Deseja aprovar a solicitação de ${userName}? Um convite será enviado automaticamente.`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Aprovar",
          onPress: () => {
            setProcessingId(requestId);
            approveMutation.mutate({
              requestId,
              reviewedBy: currentUser.id,
            });
          },
        },
      ]
    );
  };

  const handleReject = async (requestId: string, userName: string) => {
    if (!currentUser?.id) return;

    Alert.alert(
      "Recusar Solicitação",
      `Deseja recusar a solicitação de ${userName}?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Recusar",
          style: "destructive",
          onPress: () => {
            setProcessingId(requestId);
            rejectMutation.mutate({
              requestId,
              reviewedBy: currentUser.id,
            });
          },
        },
      ]
    );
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

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case "admin":
        return "bg-error/20 border-error/40";
      case "member":
        return "bg-primary/20 border-primary/40";
      case "viewer":
        return "bg-muted/20 border-muted/40";
      default:
        return "bg-surface border-border";
    }
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("pt-BR", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const renderRequest = ({ item }: { item: UserRequest }) => {
    const isProcessing = processingId === item.id;

    return (
      <View className="bg-surface rounded-2xl p-4 mb-3 border border-border">
        <View className="mb-3">
          <View className="flex-row items-center gap-2 mb-1">
            <Text className="text-base font-semibold text-foreground">{item.name}</Text>
            <View className={`px-2 py-1 rounded-full border ${getRoleBadgeColor(item.role)}`}>
              <Text className="text-xs font-medium text-foreground">
                {getRoleLabel(item.role)}
              </Text>
            </View>
          </View>
          <Text className="text-sm text-muted">{item.email}</Text>
          <Text className="text-xs text-muted mt-1">
            Solicitado em {formatDate(item.createdAt)}
          </Text>
        </View>

        <View className="flex-row gap-2">
          <Pressable
            onPress={() => handleReject(item.id, item.name)}
            disabled={isProcessing}
            style={({ pressed }) => ({ opacity: isProcessing ? 0.5 : pressed ? 0.7 : 1 })}
            className="flex-1 py-3 rounded-xl bg-error/10 border border-error/30"
          >
            {isProcessing ? (
              <ActivityIndicator color={colors.error} size="small" />
            ) : (
              <Text className="text-center font-semibold text-error">Recusar</Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => handleApprove(item.id, item.name)}
            disabled={isProcessing}
            style={({ pressed }) => ({ opacity: isProcessing ? 0.5 : pressed ? 0.9 : 1 })}
            className="flex-1 py-3 rounded-xl bg-primary"
          >
            {isProcessing ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <Text className="text-center font-semibold text-white">Aprovar</Text>
            )}
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <ScreenContainer contentStyle={{ padding: 24 }}>
      {/* Header */}
      <View className="flex-row items-center justify-between mb-6">
        <Pressable
          onPress={() => router.back()}
          style={({ pressed }) => ({ opacity: pressed ? 0.6 : 1 })}
        >
          <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
        </Pressable>
        <Text className="text-xl font-bold text-foreground">Solicitações Pendentes</Text>
        <View style={{ width: 28 }} />
      </View>

      {/* Company Info */}
      <View className="bg-surface rounded-2xl p-4 mb-4 border border-border">
        <Text className="text-sm text-muted mb-1">Empresa</Text>
        <Text className="text-lg font-semibold text-foreground">{currentUser?.companyName}</Text>
      </View>

      {/* Requests List */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        <FlatList
          data={requests}
          renderItem={renderRequest}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingBottom: 20 }}
          ListEmptyComponent={
            <View className="items-center py-12">
              <Text className="text-lg font-semibold text-foreground mb-2">
                Nenhuma solicitação pendente
              </Text>
              <Text className="text-muted text-center">
                Quando membros da equipe solicitarem novos usuários, eles aparecerão aqui.
              </Text>
            </View>
          }
        />
      )}
    </ScreenContainer>
  );
}
