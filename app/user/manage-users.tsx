import { useState, useEffect } from "react";
import {
  View,
  Text,
  FlatList,
  Pressable,
  TextInput,
  Alert,
  ActivityIndicator,
  Platform,
  StyleSheet,
} from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useCustomAuth } from "@/hooks/use-custom-auth";
import { supabase } from "@/lib/supabase-client";
import { createInvite } from "@/lib/invite-service";
import * as Clipboard from 'expo-clipboard';

interface CompanyUser {
  id: string;
  name: string;
  email: string;
  role: string;
  joinedAt: Date;
}

export default function ManageUsersScreen() {
  const colors = useColors();
  const { user: currentUser, company } = useCustomAuth();

  const [users, setUsers] = useState<CompanyUser[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showInviteForm, setShowInviteForm] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<"admin" | "member" | "viewer">("member");
  const [inviting, setInviting] = useState(false);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      padding: 24,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 24,
    },
    backButton: {
      width: 28,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.foreground,
    },
    spacer: {
      width: 28,
    },
    companyCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    companyLabel: {
      fontSize: 12,
      color: colors.muted,
      marginBottom: 4,
    },
    companyName: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.foreground,
    },
    inviteButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingVertical: 12,
      marginBottom: 16,
    },
    inviteButtonText: {
      color: "#ffffff",
      textAlign: "center",
      fontWeight: "600",
    },
    inviteForm: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    formTitle: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
      marginBottom: 4,
    },
    input: {
      backgroundColor: colors.background,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 14,
      color: colors.foreground,
    },
    roleSelector: {
      flexDirection: "row",
      gap: 8,
    },
    roleButton: {
      flex: 1,
      paddingVertical: 8,
      borderRadius: 8,
      borderWidth: 1,
    },
    roleButtonInactive: {
      backgroundColor: colors.background,
      borderColor: colors.border,
    },
    roleButtonActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    roleText: {
      textAlign: "center",
      fontSize: 12,
      fontWeight: "500",
    },
    roleTextInactive: {
      color: colors.foreground,
    },
    roleTextActive: {
      color: "#ffffff",
    },
    formButtons: {
      flexDirection: "row",
      gap: 8,
    },
    formButton: {
      flex: 1,
      paddingVertical: 12,
      borderRadius: 12,
      alignItems: "center",
    },
    cancelButton: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cancelButtonText: {
      color: colors.foreground,
      fontWeight: "500",
    },
    submitButton: {
      backgroundColor: colors.primary,
    },
    submitButtonText: {
      color: "#ffffff",
      fontWeight: "600",
    },
    userCard: {
      backgroundColor: colors.surface,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    userCardContent: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
    },
    userInfo: {
      flex: 1,
    },
    userNameRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 4,
    },
    userName: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
    },
    roleBadge: {
      paddingHorizontal: 8,
      paddingVertical: 2,
      borderRadius: 12,
      borderWidth: 1,
    },
    roleBadgeAdmin: {
      backgroundColor: colors.error + "20",
      borderColor: colors.error + "40",
    },
    roleBadgeMember: {
      backgroundColor: colors.primary + "20",
      borderColor: colors.primary + "40",
    },
    roleBadgeViewer: {
      backgroundColor: colors.muted + "20",
      borderColor: colors.muted + "40",
    },
    roleBadgeText: {
      fontSize: 10,
      fontWeight: "500",
      color: colors.foreground,
    },
    userEmail: {
      fontSize: 12,
      color: colors.muted,
    },
    userActions: {
      flexDirection: "row",
      gap: 8,
    },
    actionButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
    },
    editButton: {
      backgroundColor: colors.primary + "20",
    },
    deleteButton: {
      backgroundColor: colors.error + "20",
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
    loadingText: {
      color: colors.muted,
      marginTop: 16,
    },
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      paddingVertical: 48,
    },
    emptyTitle: {
      fontSize: 18,
      fontWeight: "600",
      color: colors.foreground,
      marginTop: 16,
    },
    emptyText: {
      fontSize: 14,
      color: colors.muted,
      marginTop: 8,
      textAlign: "center",
    },
  });

  useEffect(() => {
    loadUsers();
  }, [company?.id]);

  const loadUsers = async () => {
    if (!company?.id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('company_members')
        .select(`
          user_id,
          role,
          joined_at,
          user_profiles (
            name,
            email
          )
        `)
        .eq('company_id', company.id);

      if (error) throw error;

      const formattedUsers = (data || []).map((item: any) => ({
        id: item.user_id,
        name: item.user_profiles?.name || 'Nome não disponível',
        email: item.user_profiles?.email || 'Email não disponível',
        role: item.role,
        joinedAt: new Date(item.joined_at),
      }));

      setUsers(formattedUsers);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      Alert.alert('Erro', 'Não foi possível carregar os usuários');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInviteUser = async () => {
    if (!inviteEmail.trim() || !inviteEmail.includes("@")) {
      Alert.alert("Erro", "Por favor, insira um e-mail válido.");
      return;
    }

    if (!company?.id || !currentUser?.id) return;

    setInviting(true);
    try {
      const result = await createInvite(
        company.id,
        inviteEmail.trim(),
        inviteRole,
        currentUser.id
      );

      if (!result.success) {
        Alert.alert("Erro", result.error || "Não foi possível enviar o convite.");
        setInviting(false);
        return;
      }

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert(
        "Convite Criado!",
        "O link do convite foi copiado para sua área de transferência. Compartilhe com o usuário.",
        [
          {
            text: "Ver Link",
            onPress: () => {
              Alert.alert("Link do Convite", result.link || "");
            },
          },
          {
            text: "Ver Histórico",
            onPress: () => router.push("/invite-history"),
          },
          { text: "OK" },
        ]
      );

      if (result.link) {
        await Clipboard.setStringAsync(result.link);
      }

      setInviteEmail("");
      setInviteName("");
      setInviteRole("member");
      setShowInviteForm(false);
      loadUsers();
    } catch (error: any) {
      console.error("Erro ao enviar convite:", error);
      Alert.alert("Erro", error.message || "Não foi possível enviar o convite.");
    } finally {
      setInviting(false);
    }
  };

  const handleChangeRole = async (userId: string, currentRole: string) => {
    const roles = ["admin", "member", "viewer"];
    const roleLabels = { admin: "Administrador", member: "Membro", viewer: "Visualizador" };
    const isCurrentUser = userId === currentUser?.id;

    Alert.alert(
      "Alterar Permissão",
      isCurrentUser ? "Alterar sua própria permissão:" : "Selecione a nova permissão:",
      roles.map((role) => ({
        text: roleLabels[role as keyof typeof roleLabels],
        onPress: async () => {
          if (role === currentRole) return;

          try {
            const { error } = await supabase
              .from('company_members')
              .update({ role })
              .eq('company_id', company?.id)
              .eq('user_id', userId);

            if (error) throw error;

            if (Platform.OS !== "web") {
              Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            }
            Alert.alert("Sucesso!", "Permissão alterada com sucesso.");
            loadUsers();
          } catch (error: any) {
            console.error("Erro ao alterar permissão:", error);
            Alert.alert("Erro", error.message || "Não foi possível alterar a permissão.");
          }
        },
      })).concat([{ text: "Cancelar", style: "cancel" }])
    );
  };

  const handleRemoveUser = async (userId: string, userName: string) => {
    if (!company?.id) return;

    Alert.alert(
      "Remover Usuário",
      `Tem certeza que deseja remover ${userName} da empresa?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: async () => {
            try {
              const { error } = await supabase
                .from('company_members')
                .delete()
                .eq('company_id', company.id)
                .eq('user_id', userId);

              if (error) throw error;

              if (Platform.OS !== "web") {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              }
              loadUsers();
            } catch (error: any) {
              console.error("Erro ao remover usuário:", error);
              Alert.alert("Erro", "Não foi possível remover o usuário.");
            }
          },
        },
      ]
    );
  };

  const getRoleBadgeStyle = (role: string) => {
    switch (role) {
      case "admin":
        return styles.roleBadgeAdmin;
      case "member":
        return styles.roleBadgeMember;
      case "viewer":
        return styles.roleBadgeViewer;
      default:
        return styles.roleBadgeViewer;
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

  const renderUser = ({ item }: { item: CompanyUser }) => {
    const isCurrentUser = item.id === currentUser?.id;
    const canManage = company?.role === "admin";

    return (
      <View style={styles.userCard}>
        <View style={styles.userCardContent}>
          <View style={styles.userInfo}>
            <View style={styles.userNameRow}>
              <Text style={styles.userName}>
                {item.name}
                {isCurrentUser && " (Você)"}
              </Text>
              <View style={[styles.roleBadge, getRoleBadgeStyle(item.role)]}>
                <Text style={styles.roleBadgeText}>{getRoleLabel(item.role)}</Text>
              </View>
            </View>
            <Text style={styles.userEmail}>{item.email}</Text>
          </View>

          {canManage && (
            <View style={styles.userActions}>
              <Pressable
                onPress={() => handleChangeRole(item.id, item.role)}
                style={({ pressed }) => [
                  styles.actionButton,
                  styles.editButton,
                  { opacity: pressed ? 0.6 : 1 },
                ]}
              >
                <IconSymbol name="pencil" size={18} color={colors.primary} />
              </Pressable>

              {!isCurrentUser && (
                <Pressable
                  onPress={() => handleRemoveUser(item.id, item.name)}
                  style={({ pressed }) => [
                    styles.actionButton,
                    styles.deleteButton,
                    { opacity: pressed ? 0.6 : 1 },
                  ]}
                >
                  <IconSymbol name="trash" size={18} color={colors.error} />
                </Pressable>
              )}
            </View>
          )}
        </View>
      </View>
    );
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Carregando usuários...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [styles.backButton, { opacity: pressed ? 0.6 : 1 }]}
          >
            <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
          </Pressable>
          <Text style={styles.headerTitle}>Usuários</Text>
          <View style={styles.spacer} />
        </View>

        {/* Company Info */}
        <View style={styles.companyCard}>
          <Text style={styles.companyLabel}>Empresa</Text>
          <Text style={styles.companyName}>{company?.name}</Text>
        </View>

        {/* Invite Button */}
        {company?.role === "admin" && !showInviteForm && (
          <Pressable
            onPress={() => setShowInviteForm(true)}
            style={({ pressed }) => [
              styles.inviteButton,
              { opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <Text style={styles.inviteButtonText}>+ Convidar Usuário</Text>
          </Pressable>
        )}

        {/* Invite Form */}
        {showInviteForm && (
          <View style={styles.inviteForm}>
            <Text style={styles.formTitle}>Convidar Novo Usuário</Text>

            <TextInput
              style={styles.input}
              placeholder="Nome completo"
              placeholderTextColor={colors.muted}
              value={inviteName}
              onChangeText={setInviteName}
              editable={!inviting}
            />

            <TextInput
              style={styles.input}
              placeholder="E-mail"
              placeholderTextColor={colors.muted}
              value={inviteEmail}
              onChangeText={setInviteEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              editable={!inviting}
            />

            <View style={styles.roleSelector}>
              {(["member", "viewer", "admin"] as const).map((role) => (
                <Pressable
                  key={role}
                  onPress={() => setInviteRole(role)}
                  style={({ pressed }) => [
                    styles.roleButton,
                    inviteRole === role ? styles.roleButtonActive : styles.roleButtonInactive,
                    { opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <Text
                    style={[
                      styles.roleText,
                      inviteRole === role ? styles.roleTextActive : styles.roleTextInactive,
                    ]}
                  >
                    {getRoleLabel(role)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.formButtons}>
              <Pressable
                onPress={() => {
                  setShowInviteForm(false);
                  setInviteEmail("");
                  setInviteName("");
                  setInviteRole("member");
                }}
                disabled={inviting}
                style={({ pressed }) => [
                  styles.formButton,
                  styles.cancelButton,
                  { opacity: pressed ? 0.7 : 1 },
                ]}
              >
                <Text style={styles.cancelButtonText}>Cancelar</Text>
              </Pressable>

              <Pressable
                onPress={handleInviteUser}
                disabled={inviting}
                style={({ pressed }) => [
                  styles.formButton,
                  styles.submitButton,
                  { opacity: inviting ? 0.6 : pressed ? 0.9 : 1 },
                ]}
              >
                {inviting ? (
                  <ActivityIndicator color="#ffffff" />
                ) : (
                  <Text style={styles.submitButtonText}>Enviar Convite</Text>
                )}
              </Pressable>
            </View>
          </View>
        )}

        {/* Users List */}
        {users.length === 0 ? (
          <View style={styles.emptyContainer}>
            <IconSymbol name="person.2" size={48} color={colors.muted} />
            <Text style={styles.emptyTitle}>Nenhum usuário encontrado</Text>
            <Text style={styles.emptyText}>Convide membros para sua equipe</Text>
          </View>
        ) : (
          <FlatList
            data={users}
            renderItem={renderUser}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
