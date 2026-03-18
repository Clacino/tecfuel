import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  Platform,
  StyleSheet,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import {
  addTeamMember,
  updateTeamMember,
  getTeamMemberById,
  checkCPFExists,
} from "@/lib/storage-team";
import {
  validateEmail,
  validatePhone,
  validateCPF,
  formatPhone,
  formatCPF,
  cleanCPF,
  cleanPhone,
} from "@/lib/validators";
import type { TeamMember } from "@/lib/types";

export default function TeamFormScreen() {
  const colors = useColors();
  const params = useLocalSearchParams();
  const memberId = params.memberId as string | undefined;
  const isEditing = !!memberId;

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [cpf, setCpf] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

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
    headerTitle: {
      fontSize: 28,
      fontWeight: "bold",
      color: colors.foreground,
    },
    scrollContent: {
      padding: 24,
      gap: 20,
    },
    inputGroup: {
      gap: 8,
    },
    label: {
      fontSize: 16,
      fontWeight: "600",
      color: colors.foreground,
    },
    required: {
      color: colors.destructive,
    },
    input: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 16,
      fontSize: 16,
      color: colors.foreground,
    },
    inputError: {
      borderColor: colors.destructive,
    },
    helperText: {
      fontSize: 13,
      color: colors.muted,
      marginTop: 4,
    },
    errorText: {
      fontSize: 13,
      color: colors.destructive,
      marginTop: 4,
    },
    submitButton: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 16,
      alignItems: "center",
      marginTop: 8,
    },
    submitButtonDisabled: {
      opacity: 0.5,
    },
    submitButtonText: {
      color: "#ffffff",
      fontSize: 16,
      fontWeight: "600",
    },
    loadingContainer: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
    },
  });

  useEffect(() => {
    if (isEditing) {
      loadMemberData();
    }
  }, [memberId]);

  const loadMemberData = async () => {
    setIsLoading(true);
    try {
      const member = await getTeamMemberById(memberId!);
      if (member) {
        setFullName(member.fullName);
        setEmail(member.email);
        setPhone(formatPhone(member.phone));
        setCpf(formatCPF(member.cpf));
      } else {
        Alert.alert("Erro", "Membro não encontrado");
        router.back();
      }
    } catch (error) {
      console.error("Erro ao carregar dados do membro:", error);
      Alert.alert("Erro", "Não foi possível carregar os dados");
      router.back();
    } finally {
      setIsLoading(false);
    }
  };

  const handlePhoneChange = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    setPhone(formatPhone(cleaned));
  };

  const handleCpfChange = (text: string) => {
    const cleaned = text.replace(/\D/g, "");
    if (cleaned.length <= 11) {
      setCpf(formatCPF(cleaned));
    }
  };

  const validateForm = async (): Promise<string | null> => {
    if (!fullName.trim()) {
      return "Nome completo é obrigatório";
    }

    if (fullName.trim().split(" ").length < 2) {
      return "Digite o nome completo (nome e sobrenome)";
    }

    if (!email.trim()) {
      return "E-mail é obrigatório";
    }

    if (!validateEmail(email)) {
      return "E-mail inválido";
    }

    if (!phone.trim()) {
      return "Telefone é obrigatório";
    }

    if (!validatePhone(phone)) {
      return "Telefone inválido";
    }

    if (!cpf.trim()) {
      return "CPF é obrigatório";
    }

    if (!validateCPF(cpf)) {
      return "CPF inválido";
    }

    const cpfExists = await checkCPFExists(cleanCPF(cpf), memberId);
    if (cpfExists) {
      return "Este CPF já está cadastrado na equipe";
    }

    return null;
  };

  const handleSubmit = async () => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    const validationError = await validateForm();
    if (validationError) {
      Alert.alert("Erro de Validação", validationError);
      return;
    }

    setIsSubmitting(true);

    try {
      const memberData: TeamMember = {
        id: memberId || `team-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        companyId: "",
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: cleanPhone(phone),
        cpf: cleanCPF(cpf),
        createdBy: "",
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      if (isEditing) {
        await updateTeamMember(memberData);
      } else {
        await addTeamMember(memberData);
      }

      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      Alert.alert(
        "Sucesso",
        isEditing
          ? "Membro atualizado com sucesso"
          : "Membro adicionado com sucesso",
        [{ text: "OK", onPress: () => router.back() }]
      );
    } catch (error) {
      console.error("Erro ao salvar membro:", error);
      Alert.alert(
        "Erro",
        isEditing
          ? "Não foi possível atualizar o membro"
          : "Não foi possível adicionar o membro"
      );
    } finally {
      setIsSubmitting(false);
    }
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

          <Text style={styles.headerTitle}>
            {isEditing ? "Editar Membro" : "Novo Membro"}
          </Text>
        </View>

        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Nome Completo <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={fullName}
              onChangeText={setFullName}
              placeholder="Ex: João Silva"
              placeholderTextColor={colors.muted}
              autoCapitalize="words"
              autoCorrect={false}
            />
            <Text style={styles.helperText}>
              Digite o nome completo do membro
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              E-mail <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="exemplo@email.com"
              placeholderTextColor={colors.muted}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
            />
            <Text style={styles.helperText}>
              E-mail para contato
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              Telefone (WhatsApp) <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={phone}
              onChangeText={handlePhoneChange}
              placeholder="(11) 98888-8888"
              placeholderTextColor={colors.muted}
              keyboardType="phone-pad"
            />
            <Text style={styles.helperText}>
              Telefone com DDD para contato via WhatsApp
            </Text>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>
              CPF <Text style={styles.required}>*</Text>
            </Text>
            <TextInput
              style={styles.input}
              value={cpf}
              onChangeText={handleCpfChange}
              placeholder="000.000.000-00"
              placeholderTextColor={colors.muted}
              keyboardType="number-pad"
              maxLength={14}
            />
            <Text style={styles.helperText}>
              CPF do membro (somente números)
            </Text>
          </View>

          <Pressable
            style={[
              styles.submitButton,
              isSubmitting && styles.submitButtonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <ActivityIndicator color="#ffffff" />
            ) : (
              <Text style={styles.submitButtonText}>
                {isEditing ? "Atualizar Membro" : "Adicionar Membro"}
              </Text>
            )}
          </Pressable>
        </ScrollView>
      </View>
    </ScreenContainer>
  );
}
