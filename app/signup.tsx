import { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, Platform, Alert, ScrollView, ActivityIndicator, StyleSheet, Image } from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { DataPersistenceBanner } from "@/components/data-persistence-banner";
import { useColors } from "@/hooks/use-colors";
import { useCustomAuth } from "@/hooks/use-custom-auth";
import { PasswordStrengthIndicator } from "@/components/password-strength-indicator";
import { hasLocalData } from "@/lib/data-migration";
import { validateInviteToken, acceptInvite } from "@/lib/invite-service";
import { supabase } from "@/lib/supabase-client";

export default function SignupScreen() {
  const colors = useColors();
  const { signup, migrationStatus } = useCustomAuth();
  const { invite: inviteToken } = useLocalSearchParams<{ invite?: string }>();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasData, setHasData] = useState(false);
  const [inviteData, setInviteData] = useState<{ companyId: string; companyName: string; role: string } | null>(null);

  useEffect(() => {
    checkLocalData();
    if (inviteToken) {
      validateInvite();
    }
  }, [inviteToken]);

  const checkLocalData = async () => {
    const hasLocal = await hasLocalData();
    setHasData(hasLocal);
  };

  const validateInvite = async () => {
    if (!inviteToken) return;

    const validation = await validateInviteToken(inviteToken);
    if (validation.valid && validation.invite) {
      const { data: company } = await supabase
        .from('companies')
        .select('name')
        .eq('id', validation.invite.company_id)
        .single();

      setInviteData({
        companyId: validation.invite.company_id,
        companyName: company?.name || 'Empresa',
        role: validation.invite.role,
      });

      setEmail(validation.invite.email);
      setCompanyName('');
    } else {
      Alert.alert('Convite Inválido', validation.error || 'Este convite não é válido ou expirou.');
      router.replace('/signup');
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#384883',
      padding: 24,
    },
    scrollContent: {
      paddingBottom: 40,
    },
    section: {
      paddingVertical: 32,
      gap: 24,
    },
    logoContainer: {
      alignItems: 'center',
      gap: 12,
    },
    logo: {
      width: 100,
      height: 100,
      borderRadius: 50,
    },
    titleContainer: {
      alignItems: 'center',
    },
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#ffffff',
    },
    subtitle: {
      fontSize: 14,
      color: '#ffffff',
      opacity: 0.9,
      marginTop: 4,
      textAlign: 'center',
    },
    form: {
      gap: 16,
    },
    inputGroup: {
      gap: 8,
    },
    label: {
      fontSize: 14,
      fontWeight: '500',
      color: '#ffffff',
    },
    input: {
      backgroundColor: '#ffffff',
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.3)',
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 12,
      fontSize: 16,
      color: '#384883',
    },
    inputWithIcon: {
      paddingRight: 48,
    },
    inputIconButton: {
      position: 'absolute',
      right: 12,
      top: 12,
    },
    button: {
      backgroundColor: '#ffffff',
      borderRadius: 999,
      paddingVertical: 16,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonText: {
      color: '#384883',
      fontSize: 16,
      fontWeight: '600',
    },
    loginContainer: {
      fontSize: 14,
      color: '#ffffff',
      opacity: 0.9,
      textAlign: 'center',
    },
    loginLink: {
      color: '#ffde59',
      fontWeight: '600',
    },
    migrationBox: {
      backgroundColor: 'rgba(255, 255, 255, 0.15)',
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.3)',
      gap: 12,
    },
    migrationHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 8,
    },
    migrationTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: '#ffde59',
    },
    migrationText: {
      fontSize: 13,
      color: '#ffffff',
      lineHeight: 20,
    },
    migrationError: {
      backgroundColor: '#ef444415',
      borderColor: '#ef444430',
    },
    migrationErrorText: {
      color: '#ef4444',
    },
  });

  const validateForm = () => {
    if (!name.trim()) {
      Alert.alert("Erro", "Por favor, insira seu nome.");
      return false;
    }

    if (!email.trim() || !email.includes("@")) {
      Alert.alert("Erro", "Por favor, insira um e-mail válido.");
      return false;
    }

    if (!password || password.length < 6) {
      Alert.alert("Erro", "A senha deve ter pelo menos 6 caracteres.");
      return false;
    }

    if (password !== confirmPassword) {
      Alert.alert("Erro", "As senhas não coincidem.");
      return false;
    }

    if (!inviteData && !companyName.trim()) {
      Alert.alert("Erro", "Por favor, insira o nome da empresa.");
      return false;
    }

    return true;
  };

  const handleSignup = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);

    try {
      if (inviteData) {
        await signup({
          name: name.trim(),
          email: email.trim(),
          password,
          companyName: inviteData.companyName,
          skipCompanyCreation: true,
        });

        const { data: { user } } = await supabase.auth.getUser();
        if (user && inviteToken) {
          const result = await acceptInvite(inviteToken, user.id);

          if (!result.success) {
            Alert.alert("Aviso", result.error || "Conta criada, mas houve erro ao aceitar o convite.");
          }
        }

        if (Platform.OS !== "web") {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

        Alert.alert(
          "Bem-vindo!",
          `Conta criada com sucesso! Você foi adicionado à equipe como ${inviteData.role === 'admin' ? 'Administrador' : inviteData.role === 'member' ? 'Membro' : 'Visualizador'}.`,
          [
            {
              text: "OK",
              onPress: () => router.replace("/(tabs)"),
            },
          ]
        );
      } else {
        await signup({
          name: name.trim(),
          email: email.trim(),
          password,
          companyName: companyName.trim()
        });

        if (Platform.OS !== "web") {
          await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        }

        Alert.alert(
          "Sucesso!",
          "Conta criada com sucesso. Vamos configurar o perfil da sua empresa.",
          [
            {
              text: "OK",
              onPress: () => router.replace("/company/onboarding"),
            },
          ]
        );
      }
    } catch (error: any) {
      console.error("Signup error:", error);
      Alert.alert("Erro", error.message || "Não foi possível criar a conta.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.section}>
        <View style={styles.logoContainer}>
          <Image
            source={require("@/assets/images/Amarelo copy.png")}
            style={styles.logo}
            resizeMode="contain"
          />
          <View style={styles.titleContainer}>
            <Text style={styles.title}>Criar Conta</Text>
            <Text style={styles.subtitle}>
              {inviteData
                ? `Você foi convidado para ${inviteData.companyName}`
                : 'Preencha os dados para começar'}
            </Text>
          </View>
        </View>

        {inviteData && (
          <View style={styles.migrationBox}>
            <View style={styles.migrationHeader}>
              <IconSymbol name="envelope.fill" size={20} color="#ffde59" />
              <Text style={styles.migrationTitle}>Convite Aceito!</Text>
            </View>
            <Text style={styles.migrationText}>
              Você está criando sua conta para fazer parte de {inviteData.companyName} como {inviteData.role === 'admin' ? 'Administrador' : inviteData.role === 'member' ? 'Membro' : 'Visualizador'}.
            </Text>
          </View>
        )}

        {hasData && !migrationStatus.isMigrating && (
          <DataPersistenceBanner
            variant="info"
            message="Detectamos dados salvos localmente. Ao criar sua conta, esses dados serão automaticamente sincronizados com a nuvem."
          />
        )}

        {migrationStatus.isMigrating && (
          <View style={styles.migrationBox}>
            <View style={styles.migrationHeader}>
              <ActivityIndicator size="small" color="#ffde59" />
              <Text style={styles.migrationTitle}>Sincronizando dados...</Text>
            </View>
            <Text style={styles.migrationText}>
              Seus dados locais estão sendo transferidos para a nuvem. Aguarde um momento.
            </Text>
          </View>
        )}

        {!migrationStatus.isMigrating && (migrationStatus.assets > 0 || migrationStatus.measurements > 0) && (
          <View style={styles.migrationBox}>
            <View style={styles.migrationHeader}>
              <IconSymbol name="checkmark.circle.fill" size={20} color="#ffde59" />
              <Text style={styles.migrationTitle}>Sincronização concluída!</Text>
            </View>
            <Text style={styles.migrationText}>
              {migrationStatus.assets} ativo(s) e {migrationStatus.measurements} medição(ões) foram sincronizados com sucesso.
            </Text>
          </View>
        )}

        {migrationStatus.error && (
          <View style={[styles.migrationBox, styles.migrationError]}>
            <View style={styles.migrationHeader}>
              <IconSymbol name="exclamationmark.triangle.fill" size={20} color="#ef4444" />
              <Text style={[styles.migrationTitle, styles.migrationErrorText]}>Erro na sincronização</Text>
            </View>
            <Text style={styles.migrationText}>
              {migrationStatus.error}
            </Text>
          </View>
        )}

        <View style={styles.form}>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nome Completo *</Text>
            <TextInput
              style={styles.input}
              placeholder="João Silva"
              placeholderTextColor="#7891A8"
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              returnKeyType="next"
              editable={!isSubmitting}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>E-mail *</Text>
            <TextInput
              style={styles.input}
              placeholder="seu@email.com"
              placeholderTextColor="#7891A8"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              editable={!isSubmitting && !inviteData}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Senha *</Text>
            <View>
              <TextInput
                style={[styles.input, styles.inputWithIcon]}
                placeholder="Mínimo 6 caracteres"
                placeholderTextColor="#7891A8"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                returnKeyType="next"
                editable={!isSubmitting}
              />
              <Pressable
                onPress={() => setShowPassword(!showPassword)}
                style={({ pressed }) => [
                  styles.inputIconButton,
                  { opacity: pressed ? 0.6 : 1 }
                ]}
              >
                <IconSymbol
                  name={showPassword ? "eye.slash" : "eye"}
                  size={24}
                  color="#384883"
                />
              </Pressable>
            </View>
            <PasswordStrengthIndicator password={password} />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Confirmar Senha *</Text>
            <View>
              <TextInput
                style={[styles.input, styles.inputWithIcon]}
                placeholder="Digite a senha novamente"
                placeholderTextColor="#7891A8"
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                secureTextEntry={!showConfirmPassword}
                returnKeyType="next"
                editable={!isSubmitting}
              />
              <Pressable
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                style={({ pressed }) => [
                  styles.inputIconButton,
                  { opacity: pressed ? 0.6 : 1 }
                ]}
              >
                <IconSymbol
                  name={showConfirmPassword ? "eye.slash" : "eye"}
                  size={24}
                  color="#384883"
                />
              </Pressable>
            </View>
          </View>

          {!inviteData && (
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Nome da Empresa *</Text>
              <TextInput
                style={styles.input}
                placeholder="Ex: Transportadora ABC"
                placeholderTextColor="#7891A8"
                value={companyName}
                onChangeText={setCompanyName}
                autoCapitalize="words"
                returnKeyType="done"
                onSubmitEditing={handleSignup}
                editable={!isSubmitting}
              />
            </View>
          )}
        </View>

        <Pressable
          onPress={handleSignup}
          disabled={isSubmitting}
          style={({ pressed }) => [
            styles.button,
            {
              transform: [{ scale: pressed ? 0.97 : 1 }],
              opacity: isSubmitting ? 0.6 : pressed ? 0.9 : 1,
            }
          ]}
        >
          {isSubmitting ? (
            <ActivityIndicator color="#384883" />
          ) : (
            <Text style={styles.buttonText}>
              Criar Conta
            </Text>
          )}
        </Pressable>

        <Pressable
          onPress={() => router.push("/login")}
          disabled={isSubmitting}
          style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
        >
          <Text style={styles.loginContainer}>
            Já tem uma conta?{" "}
            <Text style={styles.loginLink}>Fazer Login</Text>
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
