import { useEffect } from "react";
import { useRouter, useSegments } from "expo-router";
import { useAuthBackend } from "@/hooks/use-auth-backend";

/**
 * Componente que protege rotas e redireciona para login se não autenticado
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthBackend();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = 
      segments[0] === "(tabs)" || 
      segments[0] === "assets" || 
      segments[0] === "asset-form" || 
      segments[0] === "add-measurement" ||
      segments[0] === "manage-users";
      
    const inLoginScreen = segments[0] === "login" || segments[0] === "signup";

    if (!isAuthenticated && !inLoginScreen && inAuthGroup) {
      // Usuário não autenticado tentando acessar área protegida
      router.replace("/login");
    } else if (isAuthenticated && inLoginScreen) {
      // Usuário autenticado na tela de login/signup
      router.replace("/assets");
    }
  }, [isAuthenticated, isLoading, segments, router]);

  return <>{children}</>;
}
