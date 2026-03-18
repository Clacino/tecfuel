/**
 * Funções de persistência para opções de medição (rotas, condições climáticas, pesos) usando Supabase
 */

import { supabase } from "./supabase-client";
import type { Route, WeatherConditionOption, WeightCategoryOption } from "./types";

// Valores padrão para condições climáticas
const DEFAULT_WEATHER_CONDITIONS = [
  { name: "Seco", description: "Tempo seco" },
  { name: "Húmido", description: "Tempo húmido" },
  { name: "Molhado", description: "Tempo molhado/chuvoso" },
];

// Valores padrão para categorias de peso
const DEFAULT_WEIGHT_CATEGORIES = [
  { name: "Leve", description: "Operação leve" },
  { name: "Médio", description: "Operação média" },
  { name: "Pesado", description: "Operação pesada" },
  { name: "Muito Pesado", description: "Operação muito pesada" },
];

/**
 * Obtém o company_id do usuário atual
 */
async function getCurrentCompanyId(): Promise<string | null> {
  try {
    console.log("🔍 [getCurrentCompanyId] Iniciando busca de company_id...");

    // Força refresh da sessão para garantir que está atualizada
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();

    console.log("🔍 [getCurrentCompanyId] Sessão:", session ? "PRESENTE" : "AUSENTE");
    if (sessionError) {
      console.error("❌ [getCurrentCompanyId] Erro ao buscar sessão:", sessionError);
    }

    const { data: { user }, error: userError } = await supabase.auth.getUser();

    if (userError) {
      console.error("❌ [getCurrentCompanyId] Erro ao buscar usuário:", userError);
      return null;
    }

    if (!user) {
      console.log("❌ [getCurrentCompanyId] Usuário não autenticado");
      return null;
    }

    console.log("✅ [getCurrentCompanyId] Usuário autenticado:", user.id);

    const { data: companyMember, error: memberError } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (memberError) {
      console.error("❌ [getCurrentCompanyId] Erro ao buscar company_member:", memberError);
      console.error("❌ [getCurrentCompanyId] Detalhes do erro:", JSON.stringify(memberError));
      return null;
    }

    if (!companyMember) {
      console.log("❌ [getCurrentCompanyId] Usuário NÃO está vinculado a nenhuma empresa na tabela company_members");
      return null;
    }

    console.log("✅ [getCurrentCompanyId] Company ID encontrado:", companyMember.company_id);
    return companyMember.company_id;
  } catch (error) {
    console.error("❌ [getCurrentCompanyId] Erro inesperado:", error);
    return null;
  }
}

// ==================== ROTAS ====================

/**
 * Carrega todas as rotas da empresa
 */
export async function loadRoutes(): Promise<Route[]> {
  try {
    console.log("📍 [loadRoutes] Iniciando carregamento de rotas...");
    const companyId = await getCurrentCompanyId();

    if (!companyId) {
      console.log("❌ [loadRoutes] Company ID não encontrado, retornando array vazio");
      return [];
    }

    console.log("📍 [loadRoutes] Buscando rotas para company_id:", companyId);

    const { data, error } = await supabase
      .from("routes")
      .select("*")
      .eq("company_id", companyId)
      .order("usage_count", { ascending: false })
      .order("name", { ascending: true });

    if (error) {
      console.error("❌ [loadRoutes] Erro ao carregar rotas:", error);
      return [];
    }

    console.log("✅ [loadRoutes] Rotas carregadas:", data?.length || 0, "rotas");
    console.log("📍 [loadRoutes] Dados:", data);

    return (data || []).map((item) => ({
      id: item.id,
      companyId: item.company_id,
      name: item.name,
      description: item.description,
      createdBy: item.created_by,
      createdAt: new Date(item.created_at).getTime(),
      updatedAt: new Date(item.updated_at).getTime(),
    }));
  } catch (error) {
    console.error("❌ [loadRoutes] Erro inesperado:", error);
    return [];
  }
}

/**
 * Adiciona uma nova rota
 */
export async function addRoute(route: Omit<Route, "id" | "companyId" | "createdBy" | "createdAt" | "updatedAt">): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const companyId = await getCurrentCompanyId();
    if (!companyId) throw new Error("Usuário não está vinculado a nenhuma empresa");

    // Deixa o Supabase gerar o UUID automaticamente
    const { error } = await supabase.from("routes").insert({
      company_id: companyId,
      name: route.name,
      description: route.description,
      created_by: user.id,
      usage_count: 1,
    });

    if (error) {
      console.error("Erro ao adicionar rota:", error);
      throw error;
    }
  } catch (error) {
    console.error("Erro ao adicionar rota:", error);
    throw error;
  }
}

/**
 * Atualiza uma rota existente
 */
export async function updateRoute(route: Route): Promise<void> {
  try {
    const { error } = await supabase
      .from("routes")
      .update({
        name: route.name,
        description: route.description,
      })
      .eq("id", route.id);

    if (error) {
      console.error("Erro ao atualizar rota:", error);
      throw error;
    }
  } catch (error) {
    console.error("Erro ao atualizar rota:", error);
    throw error;
  }
}

/**
 * Remove uma rota
 */
export async function deleteRoute(id: string): Promise<void> {
  try {
    const { error } = await supabase.from("routes").delete().eq("id", id);

    if (error) {
      console.error("Erro ao remover rota:", error);
      throw error;
    }
  } catch (error) {
    console.error("Erro ao remover rota:", error);
    throw error;
  }
}

// ==================== CONDIÇÕES CLIMÁTICAS ====================

/**
 * Carrega todas as condições climáticas da empresa
 */
export async function loadWeatherConditions(): Promise<WeatherConditionOption[]> {
  try {
    console.log("🌤️ [loadWeatherConditions] Iniciando carregamento de condições climáticas...");
    const companyId = await getCurrentCompanyId();

    if (!companyId) {
      console.log("❌ [loadWeatherConditions] Company ID não encontrado, retornando array vazio");
      return [];
    }

    console.log("🌤️ [loadWeatherConditions] Buscando condições para company_id:", companyId);

    const { data, error } = await supabase
      .from("weather_conditions")
      .select("*")
      .eq("company_id", companyId)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("❌ [loadWeatherConditions] Erro ao carregar condições climáticas:", error);
      return [];
    }

    console.log("✅ [loadWeatherConditions] Condições carregadas:", data?.length || 0, "condições");
    console.log("🌤️ [loadWeatherConditions] Dados:", data);

    return (data || []).map((item) => ({
      id: item.id,
      companyId: item.company_id,
      name: item.name,
      description: item.description,
      createdBy: item.created_by,
      createdAt: new Date(item.created_at).getTime(),
      updatedAt: new Date(item.updated_at).getTime(),
    }));
  } catch (error) {
    console.error("❌ [loadWeatherConditions] Erro inesperado:", error);
    return [];
  }
}

/**
 * Adiciona uma nova condição climática
 */
export async function addWeatherCondition(condition: Omit<WeatherConditionOption, "id" | "companyId" | "createdBy" | "createdAt" | "updatedAt">): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const companyId = await getCurrentCompanyId();
    if (!companyId) throw new Error("Usuário não está vinculado a nenhuma empresa");

    // Deixa o Supabase gerar o UUID automaticamente
    const { error } = await supabase.from("weather_conditions").insert({
      company_id: companyId,
      name: condition.name,
      description: condition.description,
      created_by: user.id,
    });

    if (error) {
      console.error("Erro ao adicionar condição climática:", error);
      throw error;
    }
  } catch (error) {
    console.error("Erro ao adicionar condição climática:", error);
    throw error;
  }
}

/**
 * Atualiza uma condição climática existente
 */
export async function updateWeatherCondition(condition: WeatherConditionOption): Promise<void> {
  try {
    const { error } = await supabase
      .from("weather_conditions")
      .update({
        name: condition.name,
        description: condition.description,
      })
      .eq("id", condition.id);

    if (error) {
      console.error("Erro ao atualizar condição climática:", error);
      throw error;
    }
  } catch (error) {
    console.error("Erro ao atualizar condição climática:", error);
    throw error;
  }
}

/**
 * Remove uma condição climática
 */
export async function deleteWeatherCondition(id: string): Promise<void> {
  try {
    const { error } = await supabase.from("weather_conditions").delete().eq("id", id);

    if (error) {
      console.error("Erro ao remover condição climática:", error);
      throw error;
    }
  } catch (error) {
    console.error("Erro ao remover condição climática:", error);
    throw error;
  }
}

// ==================== CATEGORIAS DE PESO ====================

/**
 * Carrega todas as categorias de peso da empresa
 */
export async function loadWeightCategories(): Promise<WeightCategoryOption[]> {
  try {
    console.log("⚖️ [loadWeightCategories] Iniciando carregamento de categorias de peso...");
    const companyId = await getCurrentCompanyId();

    if (!companyId) {
      console.log("❌ [loadWeightCategories] Company ID não encontrado, retornando array vazio");
      return [];
    }

    console.log("⚖️ [loadWeightCategories] Buscando categorias para company_id:", companyId);

    const { data, error } = await supabase
      .from("weight_categories")
      .select("*")
      .eq("company_id", companyId)
      .order("display_order", { ascending: true });

    if (error) {
      console.error("❌ [loadWeightCategories] Erro ao carregar categorias de peso:", error);
      return [];
    }

    console.log("✅ [loadWeightCategories] Categorias carregadas:", data?.length || 0, "categorias");
    console.log("⚖️ [loadWeightCategories] Dados:", data);

    return (data || []).map((item) => ({
      id: item.id,
      companyId: item.company_id,
      name: item.name,
      description: item.description,
      createdBy: item.created_by,
      createdAt: new Date(item.created_at).getTime(),
      updatedAt: new Date(item.updated_at).getTime(),
    }));
  } catch (error) {
    console.error("❌ [loadWeightCategories] Erro inesperado:", error);
    return [];
  }
}

/**
 * Adiciona uma nova categoria de peso
 */
export async function addWeightCategory(category: Omit<WeightCategoryOption, "id" | "companyId" | "createdBy" | "createdAt" | "updatedAt">): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error("Usuário não autenticado");

    const companyId = await getCurrentCompanyId();
    if (!companyId) throw new Error("Usuário não está vinculado a nenhuma empresa");

    // Deixa o Supabase gerar o UUID automaticamente
    const { error } = await supabase.from("weight_categories").insert({
      company_id: companyId,
      name: category.name,
      description: category.description,
      created_by: user.id,
    });

    if (error) {
      console.error("Erro ao adicionar categoria de peso:", error);
      throw error;
    }
  } catch (error) {
    console.error("Erro ao adicionar categoria de peso:", error);
    throw error;
  }
}

/**
 * Atualiza uma categoria de peso existente
 */
export async function updateWeightCategory(category: WeightCategoryOption): Promise<void> {
  try {
    const { error } = await supabase
      .from("weight_categories")
      .update({
        name: category.name,
        description: category.description,
      })
      .eq("id", category.id);

    if (error) {
      console.error("Erro ao atualizar categoria de peso:", error);
      throw error;
    }
  } catch (error) {
    console.error("Erro ao atualizar categoria de peso:", error);
    throw error;
  }
}

/**
 * Remove uma categoria de peso
 */
export async function deleteWeightCategory(id: string): Promise<void> {
  try {
    const { error } = await supabase.from("weight_categories").delete().eq("id", id);

    if (error) {
      console.error("Erro ao remover categoria de peso:", error);
      throw error;
    }
  } catch (error) {
    console.error("Erro ao remover categoria de peso:", error);
    throw error;
  }
}

/**
 * Salva uma rota automaticamente quando digitada (se não existir)
 * e incrementa o contador de uso
 */
export async function saveRouteIfNew(routeName: string): Promise<void> {
  try {
    if (!routeName.trim()) return;

    const companyId = await getCurrentCompanyId();
    if (!companyId) return;

    const existingRoutes = await loadRoutes();
    const existingRoute = existingRoutes.find(
      (r) => r.name.toLowerCase() === routeName.trim().toLowerCase()
    );

    if (existingRoute) {
      // Rota já existe, incrementa o contador de uso
      await incrementRouteUsage(existingRoute.id);
    } else {
      // Rota não existe, cria uma nova
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Gera um UUID válido usando gen_random_uuid() do Supabase
      const { data, error } = await supabase
        .from("routes")
        .insert({
          company_id: companyId,
          name: routeName.trim(),
          created_by: user.id,
          usage_count: 1,
        })
        .select()
        .single();

      if (error) {
        console.error("Erro ao criar rota:", error);
        throw error;
      }
    }
  } catch (error) {
    console.error("Erro ao salvar rota automaticamente:", error);
  }
}

/**
 * Incrementa o contador de uso de uma rota
 */
export async function incrementRouteUsage(routeId: string): Promise<void> {
  try {
    const { error } = await supabase
      .from("routes")
      .update({ usage_count: supabase.rpc("increment", { row_id: routeId }) })
      .eq("id", routeId);

    if (error) {
      // Se o RPC não funcionar, usa uma abordagem alternativa
      const { data: route } = await supabase
        .from("routes")
        .select("usage_count")
        .eq("id", routeId)
        .single();

      if (route) {
        await supabase
          .from("routes")
          .update({ usage_count: (route.usage_count || 0) + 1 })
          .eq("id", routeId);
      }
    }
  } catch (error) {
    console.error("Erro ao incrementar uso da rota:", error);
  }
}

// ==================== INICIALIZAÇÃO DE VALORES PADRÃO ====================

/**
 * Inicializa condições climáticas padrão para a empresa
 */
async function initializeDefaultWeatherConditions(): Promise<void> {
  try {
    console.log("🌤️ [initializeDefaultWeatherConditions] Iniciando...");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log("❌ [initializeDefaultWeatherConditions] Usuário não autenticado");
      return;
    }

    const companyId = await getCurrentCompanyId();
    if (!companyId) {
      console.log("❌ [initializeDefaultWeatherConditions] Company ID não encontrado");
      return;
    }

    console.log("🌤️ [initializeDefaultWeatherConditions] Preparando inserção de", DEFAULT_WEATHER_CONDITIONS.length, "condições...");

    const weatherConditionsToInsert = DEFAULT_WEATHER_CONDITIONS.map((condition, index) => ({
      company_id: companyId,
      name: condition.name,
      description: condition.description,
      display_order: index + 1,
      created_by: user.id,
    }));

    console.log("🌤️ [initializeDefaultWeatherConditions] Dados a inserir:", weatherConditionsToInsert);

    const { error } = await supabase
      .from("weather_conditions")
      .insert(weatherConditionsToInsert);

    if (error) {
      console.error("❌ [initializeDefaultWeatherConditions] Erro ao inserir:", error);
    } else {
      console.log("✅ [initializeDefaultWeatherConditions] Inserção bem-sucedida");
    }
  } catch (error) {
    console.error("❌ [initializeDefaultWeatherConditions] Erro inesperado:", error);
  }
}

/**
 * Inicializa categorias de peso padrão para a empresa
 */
async function initializeDefaultWeightCategories(): Promise<void> {
  try {
    console.log("⚖️ [initializeDefaultWeightCategories] Iniciando...");
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log("❌ [initializeDefaultWeightCategories] Usuário não autenticado");
      return;
    }

    const companyId = await getCurrentCompanyId();
    if (!companyId) {
      console.log("❌ [initializeDefaultWeightCategories] Company ID não encontrado");
      return;
    }

    console.log("⚖️ [initializeDefaultWeightCategories] Preparando inserção de", DEFAULT_WEIGHT_CATEGORIES.length, "categorias...");

    const weightCategoriesToInsert = DEFAULT_WEIGHT_CATEGORIES.map((category, index) => ({
      company_id: companyId,
      name: category.name,
      description: category.description,
      display_order: index + 1,
      created_by: user.id,
    }));

    console.log("⚖️ [initializeDefaultWeightCategories] Dados a inserir:", weightCategoriesToInsert);

    const { error } = await supabase
      .from("weight_categories")
      .insert(weightCategoriesToInsert);

    if (error) {
      console.error("❌ [initializeDefaultWeightCategories] Erro ao inserir:", error);
    } else {
      console.log("✅ [initializeDefaultWeightCategories] Inserção bem-sucedida");
    }
  } catch (error) {
    console.error("❌ [initializeDefaultWeightCategories] Erro inesperado:", error);
  }
}

/**
 * Inicializa todos os valores padrão (condições climáticas e categorias de peso)
 * Esta função pode ser chamada ao criar uma nova empresa ou no primeiro acesso
 */
export async function initializeDefaultMeasurementOptions(): Promise<void> {
  try {
    console.log("🚀 [initializeDefaultMeasurementOptions] Iniciando inicialização...");
    const companyId = await getCurrentCompanyId();

    if (!companyId) {
      console.log("❌ [initializeDefaultMeasurementOptions] Usuário não está vinculado a nenhuma empresa");
      return;
    }

    console.log("✅ [initializeDefaultMeasurementOptions] Company ID obtido:", companyId);

    // Verifica se já existem condições climáticas
    console.log("🌤️ [initializeDefaultMeasurementOptions] Verificando condições climáticas existentes...");
    const { data: weatherData, error: weatherError } = await supabase
      .from("weather_conditions")
      .select("id")
      .eq("company_id", companyId)
      .limit(1);

    if (weatherError) {
      console.error("❌ [initializeDefaultMeasurementOptions] Erro ao verificar condições climáticas:", weatherError);
    } else {
      console.log("🌤️ [initializeDefaultMeasurementOptions] Condições climáticas encontradas:", weatherData?.length || 0);
    }

    if (!weatherData || weatherData.length === 0) {
      console.log("🌤️ [initializeDefaultMeasurementOptions] Inicializando condições climáticas padrão...");
      await initializeDefaultWeatherConditions();
    }

    // Verifica se já existem categorias de peso
    console.log("⚖️ [initializeDefaultMeasurementOptions] Verificando categorias de peso existentes...");
    const { data: weightData, error: weightError } = await supabase
      .from("weight_categories")
      .select("id")
      .eq("company_id", companyId)
      .limit(1);

    if (weightError) {
      console.error("❌ [initializeDefaultMeasurementOptions] Erro ao verificar categorias de peso:", weightError);
    } else {
      console.log("⚖️ [initializeDefaultMeasurementOptions] Categorias de peso encontradas:", weightData?.length || 0);
    }

    if (!weightData || weightData.length === 0) {
      console.log("⚖️ [initializeDefaultMeasurementOptions] Inicializando categorias de peso padrão...");
      await initializeDefaultWeightCategories();
    }

    console.log("✅ [initializeDefaultMeasurementOptions] Inicialização de valores padrão concluída");
  } catch (error) {
    console.error("❌ [initializeDefaultMeasurementOptions] Erro ao inicializar valores padrão:", error);
  }
}
