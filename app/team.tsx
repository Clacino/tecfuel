import { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Linking,
} from "react-native";
import { router } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useCustomAuth } from "@/hooks/use-custom-auth";
import { supabase } from "@/lib/supabase-client";

interface TeamMember {
  id: string;
  company_id: string;
  full_name: string;
  email?: string;
  phone?: string;
  cpf?: string;
  created_at: string;
}

export default function TeamScreen() {
  const colors = useColors();
  const { company } = useCustomAuth();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      padding: 24,
      paddingBottom: 16,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 16,
    },
    backButtonText: {
      fontSize: 16,
      color: colors.primary,
      fontWeight: "500",
    },
    headerContent: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    headerTitle: {
      fontSize: 28,
      fontWeight: "bold",
      color: colors.foreground,
    },
    addButton: {
      backgroundColor: colors.primary,
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
    },
    scrollContent: {
      padding: 24,
      gap: 16,
    },
    emptyContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      padding: 48,
      gap: 16,
    },
    emptyIcon: {
      width: 96,
      height: 96,
      borderRadius: 48,
      backgroundColor: colors.muted + "20",
      alignItems: "center",
      justifyContent: "center",
    },
    emptyTitle: {
      fontSize: 20,
      fontWeight: "600",
      color: colors.foreground,
      textAlign: "center",
    },
    emptyText: {
      fontSize: 16,
      color: colors.muted,
      textAlign: "center",
    },
    memberCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 20,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    memberHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
    },
    memberInfo: {
      flex: 1,
      gap: 4,
    },
    memberName: {
      fontSize: 18,
      fontWeight: "bold",
      color: colors.foreground,
    },
    memberDetail: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    memberDetailText: {
      fontSize: 14,
      color: colors.muted,
    },
    memberActions: {
      flexDirection: "row",
      gap: 8,
    },
    actionButton: {
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.background,
    },
    whatsappButton: {
      backgroundColor: "#25D366" + "20",
    },
    editButton: {
      backgroundColor: colors.primary + "20",
    },
    deleteButton: {
      backgroundColor: colors.destructive + "20",
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
  });

  useEffect(() => {
    loadData();
  }, [company?.id]);

  const loadData = async () => {
    if (!company?.id) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase
        .from('team_members_data')
        .select('*')
        .eq('company_id', company.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      setTeamMembers(data || []);
    } catch (error) {
      console.error("Erro ao carregar membros da equipe:", error);
      Alert.alert("Erro", "Não foi possível carregar os membros da equipe");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddMember = () => {
    router.push("/team-form");
  };

  const handleEditMember = (member: TeamMember) => {
    router.push({
      pathname: "/team-form",
      params: { memberId: member.id },
    });
  };

  const handleDeleteMember = (member: TeamMember) => {
    Alert.alert(
      "Remover Membro",
      `Tem certeza que deseja remover ${member.full_name} da equipe?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Remover",
          style: "destructive",
          onPress: () => confirmDelete(member.id),
        },
      ]
    );
  };

  const confirmDelete = async (id: string) => {
    setIsDeleting(id);
    try {
      const { error } = await supabase
        .from('team_members_data')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setTeamMembers((prev) => prev.filter((m) => m.id !== id));
      Alert.alert("Sucesso", "Membro removido com sucesso");
    } catch (error) {
      console.error("Erro ao remover membro:", error);
      Alert.alert("Erro", "Não foi possível remover o membro da equipe");
    } finally {
      setIsDeleting(null);
    }
  };

  const handleWhatsApp = (phone: string) => {
    const cleanPhone = phone.replace(/\D/g, "");
    const url = `https://wa.me/55${cleanPhone}`;
    Linking.openURL(url).catch(() => {
      Alert.alert("Erro", "Não foi possível abrir o WhatsApp");
    });
  };

  if (isLoading) {
    return (
      <ScreenContainer>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.container}>
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <IconSymbol name="chevron.left" size={20} color={colors.primary} />
            <Text style={styles.backButtonText}>Voltar</Text>
          </Pressable>

          <View style={styles.headerContent}>
            <Text style={styles.headerTitle}>Equipe</Text>
            <Pressable style={styles.addButton} onPress={handleAddMember}>
              <IconSymbol name="plus" size={24} color="#ffffff" />
            </Pressable>
          </View>
        </View>

        {teamMembers.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIcon}>
              <IconSymbol
                name="person.3.fill"
                size={48}
                color={colors.muted}
              />
            </View>
            <Text style={styles.emptyTitle}>Nenhum membro cadastrado</Text>
            <Text style={styles.emptyText}>
              Adicione membros da sua equipe para gerenciar o time
            </Text>
          </View>
        ) : (
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {teamMembers.map((member) => (
              <View key={member.id} style={styles.memberCard}>
                <View style={styles.memberHeader}>
                  <View style={styles.memberInfo}>
                    <Text style={styles.memberName}>
                      {member.full_name}
                    </Text>
                    {member.email && (
                      <View style={styles.memberDetail}>
                        <IconSymbol
                          name="envelope.fill"
                          size={14}
                          color={colors.muted}
                        />
                        <Text style={styles.memberDetailText}>
                          {member.email}
                        </Text>
                      </View>
                    )}
                    {member.phone && (
                      <View style={styles.memberDetail}>
                        <IconSymbol
                          name="phone.fill"
                          size={14}
                          color={colors.muted}
                        />
                        <Text style={styles.memberDetailText}>
                          {member.phone}
                        </Text>
                      </View>
                    )}
                    {member.cpf && (
                      <View style={styles.memberDetail}>
                        <IconSymbol
                          name="person.fill"
                          size={14}
                          color={colors.muted}
                        />
                        <Text style={styles.memberDetailText}>
                          CPF: {member.cpf}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={styles.memberActions}>
                    {member.phone && (
                      <Pressable
                        style={[styles.actionButton, styles.whatsappButton]}
                        onPress={() => handleWhatsApp(member.phone!)}
                      >
                        <IconSymbol
                          name="message.fill"
                          size={20}
                          color="#25D366"
                        />
                      </Pressable>
                    )}

                    <Pressable
                      style={[styles.actionButton, styles.editButton]}
                      onPress={() => handleEditMember(member)}
                    >
                      <IconSymbol
                        name="pencil"
                        size={20}
                        color={colors.primary}
                      />
                    </Pressable>

                    <Pressable
                      style={[styles.actionButton, styles.deleteButton]}
                      onPress={() => handleDeleteMember(member)}
                      disabled={isDeleting === member.id}
                    >
                      {isDeleting === member.id ? (
                        <ActivityIndicator size="small" color={colors.destructive} />
                      ) : (
                        <IconSymbol
                          name="trash.fill"
                          size={20}
                          color={colors.destructive}
                        />
                      )}
                    </Pressable>
                  </View>
                </View>
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </ScreenContainer>
  );
}
