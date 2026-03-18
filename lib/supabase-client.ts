import { createClient } from "@supabase/supabase-js";
import "react-native-url-polyfill/auto";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

const TIMEOUT_MS = 15000;
const STORAGE_DEBUG = __DEV__;

const memoryStorage = new Map<string, string>();

const logStorage = (action: string, key: string, error?: any) => {
  if (STORAGE_DEBUG) {
    console.log(`[Supabase Storage] ${action}: ${key}`, error || "");
  }
};

const isValidValue = (value: string): boolean => {
  if (!value || typeof value !== "string") return false;
  try {
    JSON.parse(value);
    return true;
  } catch {
    return false;
  }
};

const customStorage = {
  getItem: async (key: string): Promise<string | null> => {
    try {
      let result: string | null = null;

      if (Platform.OS === "web") {
        try {
          result = localStorage.getItem(key);
        } catch (webError) {
          logStorage("getItem (web failed, using memory)", key, webError);
          result = memoryStorage.get(key) || null;
        }
      } else {
        try {
          result = await SecureStore.getItemAsync(key);
        } catch (nativeError) {
          logStorage("getItem (native failed, using memory)", key, nativeError);
          result = memoryStorage.get(key) || null;
        }
      }

      if (result && !isValidValue(result)) {
        logStorage("getItem (invalid value, clearing)", key);
        await customStorage.removeItem(key);
        return null;
      }

      return result;
    } catch (error) {
      logStorage("getItem (critical error)", key, error);
      return memoryStorage.get(key) || null;
    }
  },

  setItem: async (key: string, value: string): Promise<void> => {
    try {
      if (!isValidValue(value)) {
        logStorage("setItem (invalid value, skipping)", key);
        return;
      }

      memoryStorage.set(key, value);

      if (Platform.OS === "web") {
        try {
          localStorage.setItem(key, value);
        } catch (webError) {
          logStorage("setItem (web failed, memory only)", key, webError);
        }
      } else {
        try {
          await SecureStore.setItemAsync(key, value);
        } catch (nativeError) {
          logStorage("setItem (native failed, memory only)", key, nativeError);
        }
      }
    } catch (error) {
      logStorage("setItem (critical error, memory only)", key, error);
    }
  },

  removeItem: async (key: string): Promise<void> => {
    try {
      memoryStorage.delete(key);

      if (Platform.OS === "web") {
        try {
          localStorage.removeItem(key);
        } catch (webError) {
          logStorage("removeItem (web failed)", key, webError);
        }
      } else {
        try {
          await SecureStore.deleteItemAsync(key);
        } catch (nativeError) {
          logStorage("removeItem (native failed)", key, nativeError);
        }
      }
    } catch (error) {
      logStorage("removeItem (critical error)", key, error);
    }
  },
};

const fetchWithRetry = async (
  url: RequestInfo | URL,
  options: RequestInit = {},
  retries = 2
): Promise<Response> => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);

    if (retries > 0 && error instanceof Error && error.name !== "AbortError") {
      if (STORAGE_DEBUG) {
        console.log(`[Supabase Fetch] Retrying... (${retries} attempts left)`);
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
      return fetchWithRetry(url, options, retries - 1);
    }

    throw error;
  }
};

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: customStorage,
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
  global: {
    fetch: fetchWithRetry,
  },
});
