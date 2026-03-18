/**
 * Invite Service
 *
 * Handles all invite-related business logic including:
 * - Token generation and validation
 * - Invite creation and acceptance
 * - Link generation for deep linking
 * - Security checks and rate limiting
 */

import { supabase } from './supabase-client';

export interface Invite {
  id: string;
  company_id: string;
  email: string;
  role: 'admin' | 'member' | 'viewer';
  invited_by: string;
  token: string;
  expires_at: string;
  created_at: string;
  accepted_at?: string;
}

export interface InviteWithDetails extends Invite {
  company_name?: string;
  invited_by_email?: string;
  accepted?: boolean;
}

const INVITE_EXPIRATION_DAYS = 7;
const MAX_ACTIVE_INVITES_PER_ADMIN = 50;

/**
 * Generates a secure random token for invites
 * Uses crypto.getRandomValues for browser/RN compatibility
 */
export async function generateInviteToken(): Promise<string> {
  // Use Web Crypto API which is available in React Native and browsers
  const array = new Uint8Array(32);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(array);
  } else {
    // Fallback for older environments
    for (let i = 0; i < array.length; i++) {
      array[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Generates deep link URL for invite acceptance
 */
export function generateInviteLink(token: string): string {
  // In production, this should be your app's deep link domain
  // For now, using the app route
  return `myapp://invite/${token}`;
}

/**
 * Generates web link for invite acceptance
 */
export function generateInviteWebLink(token: string): string {
  // Check if running in web environment
  if (typeof window !== 'undefined' && window.location) {
    return `${window.location.origin}/invite/${token}`;
  }
  // Fallback for native app - return deep link
  return generateInviteLink(token);
}

/**
 * Creates a new invite with secure token
 */
export async function createInvite(
  companyId: string,
  email: string,
  role: 'admin' | 'member' | 'viewer',
  invitedBy: string
): Promise<{ success: boolean; invite?: Invite; error?: string; link?: string }> {
  try {
    // Check if user already has an active invite
    const { data: existingInvites } = await supabase
      .from('invites')
      .select('*')
      .eq('email', email)
      .eq('company_id', companyId)
      .is('accepted_at', null)
      .gt('expires_at', new Date().toISOString());

    if (existingInvites && existingInvites.length > 0) {
      return {
        success: false,
        error: 'Este e-mail já possui um convite pendente para esta empresa',
      };
    }

    // Check if email is already a member
    const { data: existingMember } = await supabase
      .from('company_members')
      .select('user_id')
      .eq('company_id', companyId)
      .eq('user_id', (
        await supabase
          .from('user_profiles')
          .select('id')
          .eq('email', email)
          .maybeSingle()
      )?.data?.id || '')
      .maybeSingle();

    if (existingMember) {
      return {
        success: false,
        error: 'Este usuário já é membro desta empresa',
      };
    }

    // Check rate limit for admin
    const { count } = await supabase
      .from('invites')
      .select('*', { count: 'exact', head: true })
      .eq('invited_by', invitedBy)
      .eq('company_id', companyId)
      .is('accepted_at', null)
      .gt('expires_at', new Date().toISOString());

    if (count && count >= MAX_ACTIVE_INVITES_PER_ADMIN) {
      return {
        success: false,
        error: `Você atingiu o limite de ${MAX_ACTIVE_INVITES_PER_ADMIN} convites ativos. Cancele alguns convites antes de enviar novos.`,
      };
    }

    // Generate secure token
    const token = await generateInviteToken();

    // Calculate expiration date
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + INVITE_EXPIRATION_DAYS);

    // Create invite
    const { data: invite, error } = await supabase
      .from('invites')
      .insert({
        company_id: companyId,
        email,
        role,
        invited_by: invitedBy,
        token,
        expires_at: expiresAt.toISOString(),
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating invite:', error);
      return {
        success: false,
        error: 'Erro ao criar convite',
      };
    }

    const link = generateInviteLink(token);

    return {
      success: true,
      invite,
      link,
    };
  } catch (error) {
    console.error('Error in createInvite:', error);
    return {
      success: false,
      error: 'Erro inesperado ao criar convite',
    };
  }
}

/**
 * Validates an invite token
 */
export async function validateInviteToken(
  token: string
): Promise<{ valid: boolean; invite?: Invite; error?: string }> {
  try {
    const { data: invite, error } = await supabase
      .from('invites')
      .select('*')
      .eq('token', token)
      .maybeSingle();

    if (error || !invite) {
      return {
        valid: false,
        error: 'Convite não encontrado',
      };
    }

    // Check if already accepted
    if (invite.accepted_at) {
      return {
        valid: false,
        error: 'Este convite já foi aceito',
      };
    }

    // Check if expired
    if (new Date(invite.expires_at) < new Date()) {
      return {
        valid: false,
        error: 'Este convite expirou',
      };
    }

    return {
      valid: true,
      invite,
    };
  } catch (error) {
    console.error('Error validating invite:', error);
    return {
      valid: false,
      error: 'Erro ao validar convite',
    };
  }
}

/**
 * Accepts an invite and creates company membership
 */
export async function acceptInvite(
  token: string,
  userId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    // Validate token first
    const validation = await validateInviteToken(token);
    if (!validation.valid || !validation.invite) {
      return {
        success: false,
        error: validation.error || 'Convite inválido',
      };
    }

    const invite = validation.invite;

    // Check if user already belongs to this company
    const { data: existingMember } = await supabase
      .from('company_members')
      .select('*')
      .eq('company_id', invite.company_id)
      .eq('user_id', userId)
      .maybeSingle();

    if (existingMember) {
      // Mark invite as accepted anyway
      await supabase
        .from('invites')
        .update({ accepted_at: new Date().toISOString() })
        .eq('token', token);

      return {
        success: false,
        error: 'Você já é membro desta empresa',
      };
    }

    // Create company membership
    const { error: memberError } = await supabase
      .from('company_members')
      .insert({
        company_id: invite.company_id,
        user_id: userId,
        role: invite.role,
      });

    if (memberError) {
      console.error('Error creating company member:', memberError);
      return {
        success: false,
        error: 'Erro ao adicionar você à empresa',
      };
    }

    // Mark invite as accepted
    const { error: updateError } = await supabase
      .from('invites')
      .update({ accepted_at: new Date().toISOString() })
      .eq('token', token);

    if (updateError) {
      console.error('Error updating invite:', updateError);
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Error accepting invite:', error);
    return {
      success: false,
      error: 'Erro inesperado ao aceitar convite',
    };
  }
}

/**
 * Gets all invites for a company
 */
export async function getCompanyInvites(
  companyId: string
): Promise<{ success: boolean; invites?: InviteWithDetails[]; error?: string }> {
  try {
    const { data: invites, error } = await supabase
      .from('invites')
      .select(`
        *,
        companies:company_id (name),
        user_profiles:invited_by (email)
      `)
      .eq('company_id', companyId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching invites:', error);
      return {
        success: false,
        error: 'Erro ao buscar convites',
      };
    }

    const invitesWithDetails = invites.map((invite: any) => ({
      ...invite,
      company_name: invite.companies?.name,
      invited_by_email: invite.user_profiles?.email,
      accepted: !!invite.accepted_at,
    }));

    return {
      success: true,
      invites: invitesWithDetails,
    };
  } catch (error) {
    console.error('Error in getCompanyInvites:', error);
    return {
      success: false,
      error: 'Erro inesperado ao buscar convites',
    };
  }
}

/**
 * Cancels/revokes an invite
 */
export async function cancelInvite(
  inviteId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from('invites')
      .delete()
      .eq('id', inviteId);

    if (error) {
      console.error('Error canceling invite:', error);
      return {
        success: false,
        error: 'Erro ao cancelar convite',
      };
    }

    return {
      success: true,
    };
  } catch (error) {
    console.error('Error in cancelInvite:', error);
    return {
      success: false,
      error: 'Erro inesperado ao cancelar convite',
    };
  }
}

/**
 * Resends an invite by creating a new one and deleting the old
 */
export async function resendInvite(
  inviteId: string
): Promise<{ success: boolean; invite?: Invite; link?: string; error?: string }> {
  try {
    // Get existing invite
    const { data: existingInvite, error: fetchError } = await supabase
      .from('invites')
      .select('*')
      .eq('id', inviteId)
      .single();

    if (fetchError || !existingInvite) {
      return {
        success: false,
        error: 'Convite não encontrado',
      };
    }

    // Delete old invite
    await supabase.from('invites').delete().eq('id', inviteId);

    // Create new invite
    return await createInvite(
      existingInvite.company_id,
      existingInvite.email,
      existingInvite.role,
      existingInvite.invited_by
    );
  } catch (error) {
    console.error('Error in resendInvite:', error);
    return {
      success: false,
      error: 'Erro inesperado ao reenviar convite',
    };
  }
}
