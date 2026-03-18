import { useState, useEffect } from "react";
import * as LocalAuthentication from "expo-local-authentication";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

const BIOMETRIC_ENABLED_KEY = "biometric_auth_enabled";
const STORED_CREDENTIALS_KEY = "stored_credentials";

export interface BiometricAuthResult {
  isAvailable: boolean;
  isEnabled: boolean;
  biometricType: string | null;
  authenticate: () => Promise<boolean>;
  enableBiometric: (email: string, password: string) => Promise<void>;
  disableBiometric: () => Promise<void>;
  getStoredCredentials: () => Promise<{ email: string; password: string } | null>;
}

/**
 * Hook para gerenciar autenticação biométrica (Face ID/Touch ID)
 */
export function useBiometricAuth(): BiometricAuthResult {
  const [isAvailable, setIsAvailable] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [biometricType, setBiometricType] = useState<string | null>(null);

  useEffect(() => {
    checkBiometricAvailability();
    checkBiometricEnabled();
  }, []);

  const checkBiometricAvailability = async () => {
    // Biometria não funciona na web
    if (Platform.OS === "web") {
      setIsAvailable(false);
      return;
    }

    try {
      const compatible = await LocalAuthentication.hasHardwareAsync();
      const enrolled = await LocalAuthentication.isEnrolledAsync();
      const available = compatible && enrolled;
      
      setIsAvailable(available);

      if (available) {
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        if (types.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
          // iOS: Face ID, Android: Biometria
          setBiometricType(Platform.OS === "ios" ? "Face ID" : "Biometria");
        } else if (types.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
          // iOS: Touch ID, Android: Biometria
          setBiometricType(Platform.OS === "ios" ? "Touch ID" : "Biometria");
        } else {
          setBiometricType("Biometria");
        }
      }
    } catch (error) {
      console.error("Error checking biometric availability:", error);
      setIsAvailable(false);
    }
  };

  const checkBiometricEnabled = async () => {
    try {
      const enabled = await AsyncStorage.getItem(BIOMETRIC_ENABLED_KEY);
      setIsEnabled(enabled === "true");
    } catch (error) {
      console.error("Error checking biometric enabled:", error);
      setIsEnabled(false);
    }
  };

  const authenticate = async (): Promise<boolean> => {
    if (!isAvailable || !isEnabled) {
      return false;
    }

    try {
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Autentique-se para fazer login",
        fallbackLabel: "Usar senha",
        cancelLabel: "Cancelar",
      });

      return result.success;
    } catch (error) {
      console.error("Biometric authentication error:", error);
      return false;
    }
  };

  const enableBiometric = async (email: string, password: string): Promise<void> => {
    if (!isAvailable) {
      throw new Error("Autenticação biométrica não disponível neste dispositivo");
    }

    try {
      // Autenticar antes de habilitar
      const result = await LocalAuthentication.authenticateAsync({
        promptMessage: "Confirme sua identidade para habilitar autenticação biométrica",
        fallbackLabel: "Cancelar",
        cancelLabel: "Cancelar",
      });

      if (!result.success) {
        throw new Error("Autenticação biométrica cancelada");
      }

      // Armazenar credenciais (em produção, usar SecureStore ou criptografia)
      await AsyncStorage.setItem(
        STORED_CREDENTIALS_KEY,
        JSON.stringify({ email, password })
      );
      await AsyncStorage.setItem(BIOMETRIC_ENABLED_KEY, "true");
      setIsEnabled(true);
    } catch (error: any) {
      console.error("Error enabling biometric:", error);
      throw error;
    }
  };

  const disableBiometric = async (): Promise<void> => {
    try {
      await AsyncStorage.removeItem(STORED_CREDENTIALS_KEY);
      await AsyncStorage.removeItem(BIOMETRIC_ENABLED_KEY);
      setIsEnabled(false);
    } catch (error) {
      console.error("Error disabling biometric:", error);
      throw error;
    }
  };

  const getStoredCredentials = async (): Promise<{ email: string; password: string } | null> => {
    if (!isEnabled) {
      return null;
    }

    try {
      const stored = await AsyncStorage.getItem(STORED_CREDENTIALS_KEY);
      if (!stored) {
        return null;
      }
      return JSON.parse(stored);
    } catch (error) {
      console.error("Error getting stored credentials:", error);
      return null;
    }
  };

  return {
    isAvailable,
    isEnabled,
    biometricType,
    authenticate,
    enableBiometric,
    disableBiometric,
    getStoredCredentials,
  };
}
