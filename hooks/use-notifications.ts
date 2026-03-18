import { useState, useEffect, useRef } from "react";
import { Platform } from "react-native";
import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import { router } from "expo-router";

// Configurar comportamento das notificações
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationData {
  type: "new_measurement" | "new_asset" | "user_invited";
  assetId?: string;
  measurementId?: string;
  message: string;
}

/**
 * Hook para gerenciar notificações push
 * 
 * @example
 * ```tsx
 * const { expoPushToken, sendNotification } = useNotifications({
 *   onNotificationReceived: (data) => {
 *     console.log("Notificação recebida:", data);
 *   },
 * });
 * ```
 */
export function useNotifications(options?: {
  onNotificationReceived?: (data: NotificationData) => void;
}) {
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [notification, setNotification] = useState<Notifications.Notification | null>(null);
  
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    registerForPushNotificationsAsync().then((token) => {
      if (token) {
        setExpoPushToken(token);
      }
    });

    // Listener para notificações recebidas enquanto o app está aberto
    notificationListener.current = Notifications.addNotificationReceivedListener((notification) => {
      setNotification(notification);
      
      const data = notification.request.content.data as NotificationData;
      if (options?.onNotificationReceived) {
        options.onNotificationReceived(data);
      }
    });

    // Listener para quando o usuário toca na notificação
    responseListener.current = Notifications.addNotificationResponseReceivedListener((response) => {
      const data = response.notification.request.content.data as NotificationData;
      
      // Navegar para a tela apropriada
      handleNotificationNavigation(data);
    });

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, [options]);

  /**
   * Navega para a tela apropriada baseado no tipo de notificação
   */
  const handleNotificationNavigation = (data: NotificationData) => {
    switch (data.type) {
      case "new_measurement":
        if (data.assetId) {
          router.push(`/(tabs)/asset?id=${data.assetId}` as any);
        }
        break;
      case "new_asset":
        router.push("/assets" as any);
        break;
      case "user_invited":
        router.push("/manage-users" as any);
        break;
    }
  };

  /**
   * Envia uma notificação local (para teste)
   */
  const sendLocalNotification = async (title: string, body: string, data?: NotificationData) => {
    await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data: data || {},
        sound: true,
      },
      trigger: null, // Envia imediatamente
    });
  };

  return {
    /**
     * Token do Expo Push Notifications
     */
    expoPushToken,
    
    /**
     * Última notificação recebida
     */
    notification,
    
    /**
     * Envia uma notificação local
     */
    sendLocalNotification,
  };
}

/**
 * Registra o dispositivo para receber notificações push
 */
async function registerForPushNotificationsAsync(): Promise<string | null> {
  let token: string | null = null;

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "default",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#FF231F7C",
    });
  }

  if (Device.isDevice) {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== "granted") {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    if (finalStatus !== "granted") {
      console.log("Permissão de notificação negada");
      return null;
    }
    
    try {
      const tokenData = await Notifications.getExpoPushTokenAsync({
        projectId: "your-project-id", // Será substituído pelo projectId real do app.config
      });
      token = tokenData.data;
    } catch (error) {
      console.error("Erro ao obter push token:", error);
    }
  } else {
    console.log("Notificações push só funcionam em dispositivos físicos");
  }

  return token;
}
