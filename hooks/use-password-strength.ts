import { useMemo } from "react";

export type PasswordStrength = "weak" | "medium" | "strong";

export interface PasswordStrengthResult {
  strength: PasswordStrength;
  score: number; // 0-100
  label: string;
  color: string;
  suggestions: string[];
}

/**
 * Hook para calcular a força de uma senha
 * Critérios:
 * - Comprimento mínimo: 6 caracteres
 * - Comprimento recomendado: 8+ caracteres
 * - Contém letras minúsculas
 * - Contém letras maiúsculas
 * - Contém números
 * - Contém caracteres especiais
 */
export function usePasswordStrength(password: string): PasswordStrengthResult {
  return useMemo(() => {
    if (!password) {
      return {
        strength: "weak",
        score: 0,
        label: "Muito fraca",
        color: "#E5E7EB",
        suggestions: ["Digite uma senha"],
      };
    }

    let score = 0;
    const suggestions: string[] = [];

    // Comprimento (0-40 pontos)
    if (password.length >= 6) score += 20;
    if (password.length >= 8) score += 10;
    if (password.length >= 12) score += 10;
    if (password.length < 8) {
      suggestions.push("Use pelo menos 8 caracteres");
    }

    // Letras minúsculas (15 pontos)
    if (/[a-z]/.test(password)) {
      score += 15;
    } else {
      suggestions.push("Adicione letras minúsculas");
    }

    // Letras maiúsculas (15 pontos)
    if (/[A-Z]/.test(password)) {
      score += 15;
    } else {
      suggestions.push("Adicione letras maiúsculas");
    }

    // Números (15 pontos)
    if (/[0-9]/.test(password)) {
      score += 15;
    } else {
      suggestions.push("Adicione números");
    }

    // Caracteres especiais (15 pontos)
    if (/[^A-Za-z0-9]/.test(password)) {
      score += 15;
    } else {
      suggestions.push("Adicione caracteres especiais (!@#$%...)");
    }

    // Determinar força e cor
    let strength: PasswordStrength;
    let label: string;
    let color: string;

    if (score < 40) {
      strength = "weak";
      label = "Fraca";
      color = "#EF4444"; // error color
    } else if (score < 70) {
      strength = "medium";
      label = "Média";
      color = "#F59E0B"; // warning color
    } else {
      strength = "strong";
      label = "Forte";
      color = "#22C55E"; // success color
    }

    return {
      strength,
      score,
      label,
      color,
      suggestions: suggestions.slice(0, 2), // Mostrar no máximo 2 sugestões
    };
  }, [password]);
}
