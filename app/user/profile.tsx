import { useState, useEffect } from "react";
import {
  View,
  Text,
  Pressable,
  ScrollView,
  Alert,
  Switch,
  Image,
  Platform,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { router } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useCustomAuth } from "@/hooks/use-custom-auth";
import { supabase } from "@/lib/supabase-client";

export default function ProfileScreen() {
  const colors = useColors();
  const { user, company, logout } = useCustomAuth();

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Carregar configurações do perfil do Supabase
  useEffect(() => {
    async function loadProfileSettings() {
      if (!user?.id) return;

      try {
        setLoading(true);

        // Carregar perfil do usuário
        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        if (profile) {
          setProfileImage(profile.avatar_url || null);
          setTwoFactorEnabled(profile.two_factor_enabled || false);
          setBiometricEnabled(profile.biometric_enabled || false);
        }
      } catch (error) {
        console.error('Erro ao carregar perfil:', error);
      } finally {
        setLoading(false);
      }
    }

    loadProfileSettings();
  }, [user?.id]);

  const styles = StyleSheet.create({
    container: {
      padding: 24,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 24,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: "bold",
      color: colors.foreground,
    },
    profileContainer: {
      alignItems: "center",
      marginBottom: 32,
    },
    profileImageContainer: {
      position: "relative",
    },
    profileImage: {
      width: 128,
      height: 128,
      borderRadius: 64,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 4,
      backgroundColor: colors.surface,
      borderColor: colors.primary,
    },
    profileImageFull: {
      width: "100%",
      height: "100%",
      borderRadius: 64,
    },
    profileEmoji: {
      fontSize: 48,
    },
    cameraButton: {
      position: "absolute",
      bottom: 0,
      right: 0,
      width: 40,
      height: 40,
      borderRadius: 20,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      backgroundColor: colors.primary,
      borderColor: colors.background,
    },
    cameraEmoji: {
      fontSize: 20,
    },
    userName: {
      fontSize: 20,
      fontWeight: "bold",
      color: colors.foreground,
      marginTop: 16,
    },
    userEmail: {
      fontSize: 14,
      color: colors.muted,
    },
    section: {
      marginBottom: 24,
    },
    sectionTitle: {
      fontSize: 12,
      fontWeight: "600",
      color: colors.muted,
      textTransform: "uppercase",
      marginBottom: 12,
    },
    menuItem: {
      backgroundColor: colors.surface,
      borderRadius: 12,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    menuItemContent: {
      flexDirection: "row",
      alignItems: "center",
    },
    menuIconContainer: {
      width: 48,
      height: 48,
      borderRadius: 24,
      alignItems: "center",
      justifyContent: "center",
      marginRight: 16,
    },
    menuItemTextContainer: {
      flex: 1,
    },
    menuItemTitle: {
      fontSize: 16,
      fontWeight: "500",
      color: colors.foreground,
      marginBottom: 2,
    },
    menuItemSubtitle: {
      fontSize: 14,
      color: colors.muted,
    },
    logoutButton: {
      borderRadius: 24,
      paddingVertical: 16,
      marginBottom: 32,
      backgroundColor: colors.error,
    },
    logoutButtonText: {
      color: "#ffffff",
      textAlign: "center",
      fontWeight: "600",
      fontSize: 16,
    },
  });

  const handlePickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (status !== "granted") {
      Alert.alert("Permissão Negada", "Precisamos de permissão para acessar suas fotos.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      const imageUri = result.assets[0].uri;
      setProfileImage(imageUri);

      if (Platform.OS !== "web") {
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }

      // Salvar URL da imagem no Supabase (em produção, faria upload real)
      if (user?.id) {
        try {
          await supabase
            .from('user_profiles')
            .update({ avatar_url: imageUri })
            .eq('id', user.id);
        } catch (error) {
          console.error('Erro ao salvar foto:', error);
        }
      }
    }
  };

  const handleToggle2FA = async (value: boolean) => {
    setTwoFactorEnabled(value);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Salvar no Supabase
    if (user?.id) {
      try {
        await supabase
          .from('user_profiles')
          .update({ two_factor_enabled: value })
          .eq('id', user.id);

        if (value) {
          Alert.alert(
            "2FA Habilitado",
            "A partir de agora, você precisará inserir um código de verificação ao fazer login.",
            [{ text: "OK" }]
          );
        }
      } catch (error) {
        console.error('Erro ao atualizar 2FA:', error);
        setTwoFactorEnabled(!value); // Reverter em caso de erro
      }
    }
  };

  const handleToggleBiometric = async (value: boolean) => {
    setBiometricEnabled(value);
    if (Platform.OS !== "web") {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }

    // Salvar no Supabase
    if (user?.id) {
      try {
        await supabase
          .from('user_profiles')
          .update({ biometric_enabled: value })
          .eq('id', user.id);
      } catch (error) {
        console.error('Erro ao atualizar biometria:', error);
        setBiometricEnabled(!value); // Reverter em caso de erro
      }
    }
  };

  const handleChangePassword = () => {
    router.push("/change-password");
  };

  const handleViewLoginHistory = () => {
    router.push("/login-history");
  };

  const handleLogout = () => {
    Alert.alert("Sair", "Deseja realmente sair da sua conta?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Sair",
        style: "destructive",
        onPress: async () => {
          await logout();
          router.replace("/login");
        },
      },
    ]);
  };

  const MenuItem = ({
    icon,
    title,
    subtitle,
    onPress,
    showChevron = true,
    rightElement,
  }: {
    icon: string;
    title: string;
    subtitle?: string;
    onPress?: () => void;
    showChevron?: boolean;
    rightElement?: React.ReactNode;
  }) => (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      style={({ pressed }) => [
        styles.menuItem,
        {
          opacity: pressed ? 0.7 : 1,
        },
      ]}
    >
      <View style={styles.menuItemContent}>
        <View style={[styles.menuIconContainer, { backgroundColor: colors.primary + "20" }]}>
          <IconSymbol name={icon as any} size={24} color={colors.primary} />
        </View>
        <View style={styles.menuItemTextContainer}>
          <Text style={styles.menuItemTitle}>{title}</Text>
          {subtitle && <Text style={styles.menuItemSubtitle}>{subtitle}</Text>}
        </View>
        {rightElement || (showChevron && <IconSymbol name="chevron.right" size={20} color={colors.muted} />)}
      </View>
    </Pressable>
  );

  if (loading) {
    return (
      <ScreenContainer>
        <View style={[styles.container, { flex: 1, justifyContent: 'center', alignItems: 'center' }]}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ color: colors.muted, marginTop: 16 }}>Carregando perfil...</Text>
        </View>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => ({
              opacity: pressed ? 0.6 : 1,
            })}
          >
            <IconSymbol name="chevron.left" size={28} color={colors.foreground} />
          </Pressable>
          <Text style={styles.headerTitle}>Perfil</Text>
          <View style={{ width: 28 }} />
        </View>

        {/* Profile Picture */}
        <View style={styles.profileContainer}>
          <Pressable
            onPress={handlePickImage}
            style={({ pressed }) => ({
              transform: [{ scale: pressed ? 0.95 : 1 }],
            })}
          >
            <View style={styles.profileImageContainer}>
              <View style={styles.profileImage}>
                {profileImage ? (
                  <Image source={{ uri: profileImage }} style={styles.profileImageFull} />
                ) : (
                  <Text style={styles.profileEmoji}>👤</Text>
                )}
              </View>
              <View style={styles.cameraButton}>
                <Text style={styles.cameraEmoji}>📷</Text>
              </View>
            </View>
          </Pressable>
          <Text style={styles.userName}>{user?.name || "Usuário"}</Text>
          <Text style={styles.userEmail}>{user?.email || "email@exemplo.com"}</Text>
          {company && (
            <Text style={[styles.userEmail, { marginTop: 4 }]}>
              {company.name} • {company.role === 'admin' ? 'Admin' : company.role === 'member' ? 'Membro' : 'Visualizador'}
            </Text>
          )}
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Conta</Text>
          <MenuItem
            icon="person.fill"
            title="Editar Informações"
            subtitle="Nome, e-mail e telefone"
            onPress={() => Alert.alert("Em breve", "Funcionalidade em desenvolvimento")}
          />
          <MenuItem
            icon="lock.fill"
            title="Alterar Senha"
            subtitle="Crie uma nova senha segura"
            onPress={handleChangePassword}
          />
        </View>

        {/* Security Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Segurança</Text>
          <MenuItem
            icon="shield.fill"
            title="Autenticação de Dois Fatores"
            subtitle={twoFactorEnabled ? "Ativada" : "Desativada"}
            showChevron={false}
            rightElement={
              <Switch
                value={twoFactorEnabled}
                onValueChange={handleToggle2FA}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            }
          />
          <MenuItem
            icon="faceid"
            title="Autenticação Biométrica"
            subtitle={biometricEnabled ? "Ativada" : "Desativada"}
            showChevron={false}
            rightElement={
              <Switch
                value={biometricEnabled}
                onValueChange={handleToggleBiometric}
                trackColor={{ false: colors.border, true: colors.primary }}
                thumbColor="#ffffff"
              />
            }
          />
          <MenuItem
            icon="clock.fill"
            title="Histórico de Logins"
            subtitle="Veja seus acessos recentes"
            onPress={handleViewLoginHistory}
          />
        </View>

        {/* Logout */}
        <Pressable
          onPress={handleLogout}
          style={({ pressed }) => [
            styles.logoutButton,
            {
              transform: [{ scale: pressed ? 0.97 : 1 }],
              opacity: pressed ? 0.9 : 1,
            },
          ]}
        >
          <Text style={styles.logoutButtonText}>Sair da Conta</Text>
        </Pressable>
      </ScrollView>
    </ScreenContainer>
  );
}
