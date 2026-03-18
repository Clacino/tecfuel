/**
 * Funções de persistência para membros da equipe usando Supabase
 */

import { supabase } from "./supabase-client";
import type { TeamMember } from "./types";

/**
 * Carrega todos os membros da equipe da empresa do usuário
 */
export async function loadTeamMembers(): Promise<TeamMember[]> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      console.log("Usuário não autenticado");
      return [];
    }

    const { data: companyMember } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!companyMember) {
      console.log("Usuário não está vinculado a nenhuma empresa");
      return [];
    }

    const { data, error } = await supabase
      .from("team_members_data")
      .select("*")
      .eq("company_id", companyMember.company_id)
      .order("full_name", { ascending: true });

    if (error) {
      console.error("Erro ao carregar membros da equipe:", error);
      return [];
    }

    return (data || []).map((item) => ({
      id: item.id,
      companyId: item.company_id,
      fullName: item.full_name,
      email: item.email,
      phone: item.phone,
      cpf: item.cpf,
      createdBy: item.created_by,
      createdAt: new Date(item.created_at).getTime(),
      updatedAt: new Date(item.updated_at).getTime(),
    }));
  } catch (error) {
    console.error("Erro ao carregar membros da equipe:", error);
    return [];
  }
}

/**
 * Adiciona um novo membro da equipe
 */
export async function addTeamMember(member: TeamMember): Promise<void> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      throw new Error("Usuário não autenticado");
    }

    const { data: companyMember } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!companyMember) {
      throw new Error("Usuário não está vinculado a nenhuma empresa");
    }

    const { error } = await supabase.from("team_members_data").insert({
      id: member.id,
      company_id: companyMember.company_id,
      full_name: member.fullName,
      email: member.email,
      phone: member.phone,
      cpf: member.cpf,
      created_by: user.id,
    });

    if (error) {
      console.error("Erro ao adicionar membro da equipe:", error);
      throw error;
    }

    console.log("Membro da equipe adicionado com sucesso:", member.id);
  } catch (error) {
    console.error("Erro ao adicionar membro da equipe:", error);
    throw error;
  }
}

/**
 * Atualiza um membro da equipe existente
 */
export async function updateTeamMember(member: TeamMember): Promise<void> {
  try {
    const { error } = await supabase
      .from("team_members_data")
      .update({
        full_name: member.fullName,
        email: member.email,
        phone: member.phone,
        cpf: member.cpf,
      })
      .eq("id", member.id);

    if (error) {
      console.error("Erro ao atualizar membro da equipe:", error);
      throw error;
    }

    console.log("Membro da equipe atualizado com sucesso:", member.id);
  } catch (error) {
    console.error("Erro ao atualizar membro da equipe:", error);
    throw error;
  }
}

/**
 * Remove um membro da equipe
 */
export async function deleteTeamMember(id: string): Promise<void> {
  try {
    const { error } = await supabase
      .from("team_members_data")
      .delete()
      .eq("id", id);

    if (error) {
      console.error("Erro ao remover membro da equipe:", error);
      throw error;
    }

    console.log("Membro da equipe removido com sucesso:", id);
  } catch (error) {
    console.error("Erro ao remover membro da equipe:", error);
    throw error;
  }
}

/**
 * Busca um membro da equipe por ID
 */
export async function getTeamMemberById(id: string): Promise<TeamMember | null> {
  try {
    const { data, error } = await supabase
      .from("team_members_data")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error) {
      console.error("Erro ao buscar membro da equipe:", error);
      return null;
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      companyId: data.company_id,
      fullName: data.full_name,
      email: data.email,
      phone: data.phone,
      cpf: data.cpf,
      createdBy: data.created_by,
      createdAt: new Date(data.created_at).getTime(),
      updatedAt: new Date(data.updated_at).getTime(),
    };
  } catch (error) {
    console.error("Erro ao buscar membro da equipe:", error);
    return null;
  }
}

/**
 * Verifica se um CPF já está cadastrado na empresa
 */
export async function checkCPFExists(cpf: string, excludeId?: string): Promise<boolean> {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return false;
    }

    const { data: companyMember } = await supabase
      .from("company_members")
      .select("company_id")
      .eq("user_id", user.id)
      .maybeSingle();

    if (!companyMember) {
      return false;
    }

    let query = supabase
      .from("team_members_data")
      .select("id")
      .eq("company_id", companyMember.company_id)
      .eq("cpf", cpf);

    if (excludeId) {
      query = query.neq("id", excludeId);
    }

    const { data, error } = await query.maybeSingle();

    if (error) {
      console.error("Erro ao verificar CPF:", error);
      return false;
    }

    return data !== null;
  } catch (error) {
    console.error("Erro ao verificar CPF:", error);
    return false;
  }
}
