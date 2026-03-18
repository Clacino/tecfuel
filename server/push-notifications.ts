import { getDb } from "./db";
import { pushTokens } from "../drizzle/schema";
import { eq } from "drizzle-orm";

interface PushNotification {
  to: string;
  title: string;
  body: string;
  data?: Record<string, any>;
}

/**
 * Send push notification to a specific Expo push token
 */
async function sendPushNotification(notification: PushNotification) {
  const message = {
    to: notification.to,
    sound: "default",
    title: notification.title,
    body: notification.body,
    data: notification.data || {},
  };

  try {
    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(message),
    });

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error sending push notification:", error);
    return null;
  }
}

/**
 * Send push notification to all devices of a user
 */
export async function sendPushToUser(userId: string, title: string, body: string, data?: Record<string, any>) {
  const db = await getDb();
  if (!db) return;

  const tokens = await db.select().from(pushTokens).where(eq(pushTokens.userId, userId));

  const promises = tokens.map((tokenRecord) =>
    sendPushNotification({
      to: tokenRecord.token,
      title,
      body,
      data,
    })
  );

  await Promise.all(promises);
}

/**
 * Send push notification to multiple users
 */
export async function sendPushToUsers(userIds: string[], title: string, body: string, data?: Record<string, any>) {
  const promises = userIds.map((userId) => sendPushToUser(userId, title, body, data));
  await Promise.all(promises);
}
