import { createTRPCReact } from "@trpc/react-query";
import { httpBatchLink } from "@trpc/client";
import superjson from "superjson";
import type { AppRouter } from "@/server/routers";
import { getApiBaseUrl } from "@/constants/oauth";
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/**
 * tRPC React client for type-safe API calls.
 *
 * IMPORTANT (tRPC v11): The `transformer` must be inside `httpBatchLink`,
 * NOT at the root createClient level. This ensures client and server
 * use the same serialization format (superjson).
 */
export const trpc = createTRPCReact<AppRouter>();

/**
 * Gets the Supabase access token from SecureStore (native) or session (web)
 */
async function getSupabaseToken(): Promise<string | null> {
  try {
    if (Platform.OS === 'web') {
      // On web, try to get token from Supabase session
      // This will be handled by credentials: "include" for cookies
      return null;
    }

    // On native, get token from SecureStore
    const token = await SecureStore.getItemAsync('accessToken');
    return token;
  } catch (error) {
    console.error('[tRPC] Error getting token:', error);
    return null;
  }
}

/**
 * Creates the tRPC client with proper configuration.
 * Call this once in your app's root layout.
 */
export function createTRPCClient() {
  return trpc.createClient({
    links: [
      httpBatchLink({
        url: `${getApiBaseUrl()}/api/trpc`,
        // tRPC v11: transformer MUST be inside httpBatchLink, not at root
        transformer: superjson,
        async headers() {
          const token = await getSupabaseToken();
          return token ? { Authorization: `Bearer ${token}` } : {};
        },
        // Custom fetch to include credentials for cookie-based auth
        fetch(url, options) {
          return fetch(url, {
            ...options,
            credentials: "include",
          });
        },
      }),
    ],
  });
}
