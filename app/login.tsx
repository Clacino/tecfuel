import { useState, useEffect } from "react";
import { View, Text, TextInput, Pressable, Platform, Alert, ActivityIndicator, StyleSheet, ScrollView, Image } from "react-native";
import { router } from "expo-router";
import * as Haptics from "expo-haptics";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { DataPersistenceBanner } from "@/components/data-persistence-banner";
import { useColors } from "@/hooks/use-colors";
import { useCustomAuth } from "@/hooks/use-custom-auth";
import { useBiometricAuth } from "@/hooks/use-biometric-auth";
import { hasLocalData } from "@/lib/data-migration";

export default function LoginScreen() {
  const colors = useColors();
  const { login, migrationStatus } = useCustomAuth();
  const biometric = useBiometricAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isBiometricLogin, setIsBiometricLogin] = useState(false);
  const [hasData, setHasData] = useState(false);

  useEffect(() => {
    checkLocalData();
  }, []);

  const checkLocalData = async () => {
    const hasLocal = await hasLocalData();
    setHasData(hasLocal);
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#384883',
      padding: 24,
    },
    content: {
      flex: 1,
      justifyContent: 'center',
    },
    section: {
      gap: 32,
    },
    logoContainer: {
      alignItems: 'center',
      gap: 16,
    },
    logo: {
      width: 120,
      height: 120,
      borderRadius: 60,
    },
    titleContainer: {
      alignItems: 'center',
    },
    title: {
      fontSize: 30,
      fontWeight: 'bold',
      color: '#ffffff',
    },
    subtitle: {
      fontSize: 16,
      color: '#ffffff',
      opacity: 0.9,
      marginTop: 8,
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
    forgotPassword: {
      fontSize: 14,
      color: '#ffde59',
      fontWeight: '600',
      textAlign: 'right',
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
    biometricButton: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderWidth: 2,
      borderColor: 'rgba(255, 255, 255, 0.3)',
      borderRadius: 999,
      paddingVertical: 16,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 8,
    },
    biometricButtonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '600',
    },
    signupContainer: {
      fontSize: 14,
      color: '#ffffff',
      opacity: 0.9,
      textAlign: 'center',
    },
    signupLink: {
      color: '#ffde59',
      fontWeight: '600',
    },
    infoBox: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
      borderRadius: 16,
      padding: 16,
      borderWidth: 1,
      borderColor: 'rgba(255, 255, 255, 0.2)',
    },
    infoText: {
      fontSize: 12,
      color: '#ffffff',
      opacity: 0.8,
      lineHeight: 20,
      textAlign: 'center',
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

  useEffect(() => {
    if (biometric.isAvailable && biometric.isEnabled) {
      handleBiometricLogin();
    }
  }, [biometric.isAvailable, biometric.isEnabled]);

  const handleBiometricLogin = async () => {
    setIsBiometricLogin(true);
    try {
      const authenticated = await biometric.authenticate();
      if (authenticated) {
        const credentials = await biometric.getStoredCredentials();
        if (credentials) {
          await login(credentials.email, credentials.password);
          if (Platform.OS !== "web") {
            await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
          router.replace("/(tabs)");
        }
      }
    } catch (error) {
      console.error("Biometric login error:", error);
      Alert.alert("Erro", "Falha ao autenticar com biometria");
    } finally {
      setIsBiometricLogin(false);
    }
  };

  const handleLogin = async () => {
    if (!email.trim() || !email.includes("@")) {
      Alert.alert("Erro", "Por favor, insira um e-mail válido.");
      return;
    }

    if (!password) {
      Alert.alert("Erro", "Por favor, insira sua senha.");
      return;
    }

    setIsSubmitting(true);

    try {
      await login(email.trim(), password);

      if (Platform.OS !== "web") {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }

      if (biometric.isAvailable && !biometric.isEnabled) {
        Alert.alert(
          "Habilitar " + (biometric.biometricType || "Biometria") + "?",
          "Faça login mais rápido usando " + (biometric.biometricType || "biometria") + " nas próximas vezes.",
          [
            { text: "Agora não", style: "cancel", onPress: () => router.replace("/(tabs)") },
            {
              text: "Habilitar",
              onPress: async () => {
                try {
                  await biometric.enableBiometric(email.trim(), password);
                  Alert.alert("Sucesso!", (biometric.biometricType || "Biometria") + " habilitado com sucesso!");
                } catch (error: any) {
                  console.error("Enable biometric error:", error);
                } finally {
                  router.replace("/(tabs)");
                }
              },
            },
          ]
        );
      } else {
        router.replace("/(tabs)");
      }
    } catch (error: any) {
      console.error("Login error:", error);
      Alert.alert("Erro", error.message || "E-mail ou senha incorretos.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.section}>
          <View style={styles.logoContainer}>
            <Image
              source={require("@/assets/images/Amarelo copy.png")}
              style={styles.logo}
              resizeMode="contain"
            />
            <View style={styles.titleContainer}>
              <Text style={styles.title}>FuelTracker</Text>
              <Text style={styles.subtitle}>
                Tecnologia e inovação para sua frota
              </Text>
            </View>
          </View>

          {hasData && !migrationStatus.isMigrating && (
            <DataPersistenceBanner
              variant="info"
              message="Detectamos dados salvos localmente. Ao fazer login, seus dados serão automaticamente sincronizados com a nuvem."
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
                editable={!isSubmitting}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Senha *</Text>
              <View>
                <TextInput
                  style={[styles.input, styles.inputWithIcon]}
                  placeholder="Digite sua senha"
                  placeholderTextColor="#7891A8"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  returnKeyType="done"
                  onSubmitEditing={handleLogin}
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
            </View>
          </View>

          <Pressable
            onPress={() => router.push("/forgot-password")}
            disabled={isSubmitting}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <Text style={styles.forgotPassword}>
              Esqueci minha senha
            </Text>
          </Pressable>

          {biometric.isAvailable && biometric.isEnabled && (
            <Pressable
              onPress={handleBiometricLogin}
              disabled={isBiometricLogin}
              style={({ pressed }) => [
                styles.biometricButton,
                {
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  opacity: isBiometricLogin ? 0.6 : pressed ? 0.9 : 1,
                }
              ]}
            >
              {isBiometricLogin ? (
                <ActivityIndicator color="#ffffff" />
              ) : (
                <>
                  <IconSymbol name="lock.fill" size={20} color="#ffffff" />
                  <Text style={styles.biometricButtonText}>
                    Entrar com {biometric.biometricType}
                  </Text>
                </>
              )}
            </Pressable>
          )}

          <Pressable
            onPress={handleLogin}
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
                Entrar
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => router.push("/signup")}
            disabled={isSubmitting}
            style={({ pressed }) => ({ opacity: pressed ? 0.7 : 1 })}
          >
            <Text style={styles.signupContainer}>
              Não tem uma conta?{" "}
              <Text style={styles.signupLink}>Criar Conta</Text>
            </Text>
          </Pressable>

          <View style={styles.infoBox}>
            <Text style={styles.infoText}>
              🔒 Seus dados são protegidos com criptografia{"\n"}
              e compartilhados apenas com usuários da sua empresa
            </Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}
