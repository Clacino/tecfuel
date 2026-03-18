import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export async function createCompany(company: { id: string; name: string }) {
  const { data, error } = await supabase
    .from("companies")
    .insert(company)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getCompanyById(id: string) {
  const { data } = await supabase
    .from("companies")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}

export async function addCompanyMember(member: {
  company_id: string;
  user_id: string;
  role: "admin" | "member" | "viewer";
}) {
  const { error } = await supabase.from("company_members").insert(member);
  if (error) throw error;
}

export async function getCompanyMembers(companyId: string) {
  const { data } = await supabase
    .from("company_members")
    .select("*, user_profiles(name, email)")
    .eq("company_id", companyId);

  return data || [];
}

export async function getUserCompanies(userId: string) {
  const { data } = await supabase
    .from("company_members")
    .select("company_id, role, joined_at, companies(name)")
    .eq("user_id", userId);

  return data || [];
}

export async function removeCompanyMember(companyId: string, userId: string) {
  const { error } = await supabase
    .from("company_members")
    .delete()
    .eq("company_id", companyId)
    .eq("user_id", userId);

  if (error) throw error;
}

export async function getCompanyMemberByUserId(userId: string) {
  const { data } = await supabase
    .from("company_members")
    .select("*")
    .eq("user_id", userId)
    .maybeSingle();

  return data;
}

export async function updateCompanyMemberRole(
  companyId: string,
  userId: string,
  role: "admin" | "member" | "viewer"
) {
  const { error } = await supabase
    .from("company_members")
    .update({ role })
    .eq("company_id", companyId)
    .eq("user_id", userId);

  if (error) throw error;
}

export async function createAsset(asset: any) {
  const { data, error } = await supabase
    .from("assets")
    .insert(asset)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getAssetById(id: string) {
  const { data } = await supabase
    .from("assets")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}

export async function getAssetByTecfuelId(tecfuelId: string) {
  const { data } = await supabase
    .from("assets")
    .select("*")
    .eq("tecfuel_id", tecfuelId)
    .maybeSingle();

  return data;
}

export async function getAssetByIdOrTecfuelId(identifier: string) {
  let { data } = await supabase
    .from("assets")
    .select("*")
    .eq("id", identifier)
    .maybeSingle();

  if (!data) {
    const result = await supabase
      .from("assets")
      .select("*")
      .eq("tecfuel_id", identifier)
      .maybeSingle();
    data = result.data;
  }

  return data;
}

export async function getCompanyAssets(companyId: string) {
  const { data } = await supabase
    .from("assets")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });

  return data || [];
}

export async function updateAsset(id: string, updates: any) {
  const { data, error } = await supabase
    .from("assets")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteAsset(id: string) {
  const { error } = await supabase.from("assets").delete().eq("id", id);
  if (error) throw error;
}

export async function createMeasurement(measurement: any) {
  const { data, error } = await supabase
    .from("measurements")
    .insert(measurement)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getMeasurementById(id: string) {
  const { data } = await supabase
    .from("measurements")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}

export async function getAssetMeasurements(assetId: string) {
  const { data } = await supabase
    .from("measurements")
    .select("*")
    .eq("asset_id", assetId)
    .order("timestamp", { ascending: false });

  return data || [];
}

export async function getCompanyMeasurements(companyId: string) {
  const { data } = await supabase
    .from("measurements")
    .select("*, assets!inner(company_id)")
    .eq("assets.company_id", companyId)
    .order("timestamp", { ascending: false });

  return data || [];
}

export async function deleteMeasurement(id: string) {
  const { error } = await supabase.from("measurements").delete().eq("id", id);
  if (error) throw error;
}

export async function createSettings(settings: any) {
  const { data, error } = await supabase
    .from("settings")
    .insert(settings)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getCompanySettings(companyId: string) {
  const { data } = await supabase
    .from("settings")
    .select("*")
    .eq("company_id", companyId)
    .maybeSingle();

  return data;
}

export async function updateSettings(companyId: string, updates: any) {
  const { data, error } = await supabase
    .from("settings")
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq("company_id", companyId)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function createInvite(invite: any) {
  const { data, error } = await supabase
    .from("invites")
    .insert(invite)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getInviteById(id: string) {
  const { data } = await supabase
    .from("invites")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}

export async function getInviteByToken(token: string) {
  const { data } = await supabase
    .from("invites")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  return data;
}

export async function markInviteAccepted(id: string) {
  const { error } = await supabase
    .from("invites")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function createPasswordResetToken(token: any) {
  const { data, error } = await supabase
    .from("password_reset_tokens")
    .insert(token)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getPasswordResetTokenById(id: string) {
  const { data } = await supabase
    .from("password_reset_tokens")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}

export async function getPasswordResetTokenByToken(token: string) {
  const { data } = await supabase
    .from("password_reset_tokens")
    .select("*")
    .eq("token", token)
    .maybeSingle();

  return data;
}

export async function markPasswordResetTokenUsed(id: string) {
  const { error } = await supabase
    .from("password_reset_tokens")
    .update({ used_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function updateUserPassword(userId: string, passwordHash: string) {
  const { error } = await supabase.auth.admin.updateUserById(userId, {
    password: passwordHash,
  });

  if (error) throw error;
}

export async function createLoginHistory(loginRecord: any) {
  const { data, error } = await supabase
    .from("login_history")
    .insert(loginRecord)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getLoginHistoryById(id: string) {
  const { data } = await supabase
    .from("login_history")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}

export async function getLoginHistoryByUserId(userId: string, limit = 50) {
  const { data } = await supabase
    .from("login_history")
    .select("*")
    .eq("user_id", userId)
    .order("login_at", { ascending: false })
    .limit(limit);

  return data || [];
}

export async function getRecentLoginsByUserId(userId: string, days = 30) {
  const since = new Date();
  since.setDate(since.getDate() - days);

  const { data } = await supabase
    .from("login_history")
    .select("*")
    .eq("user_id", userId)
    .gte("login_at", since.toISOString())
    .order("login_at", { ascending: false })
    .limit(100);

  return data || [];
}

export async function createTwoFactorCode(twoFactorCode: any) {
  const { data, error } = await supabase
    .from("two_factor_codes")
    .insert(twoFactorCode)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getTwoFactorCodeById(id: string) {
  const { data } = await supabase
    .from("two_factor_codes")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}

export async function getTwoFactorCodeByUserIdAndCode(userId: string, code: string) {
  const { data } = await supabase
    .from("two_factor_codes")
    .select("*")
    .eq("user_id", userId)
    .eq("code", code)
    .order("created_at", { ascending: false })
    .maybeSingle();

  return data;
}

export async function markTwoFactorCodeUsed(id: string) {
  const { error } = await supabase
    .from("two_factor_codes")
    .update({ used_at: new Date().toISOString() })
    .eq("id", id);

  if (error) throw error;
}

export async function deleteExpiredTwoFactorCodes() {
  const now = new Date().toISOString();
  const { error } = await supabase
    .from("two_factor_codes")
    .delete()
    .lt("expires_at", now);

  if (error) console.error("Error deleting expired codes:", error);
}

export async function createPushToken(token: any) {
  const { data, error } = await supabase
    .from("push_tokens")
    .insert(token)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getPushTokensByUserId(userId: string) {
  const { data } = await supabase
    .from("push_tokens")
    .select("*")
    .eq("user_id", userId);

  return data || [];
}

export async function deletePushToken(id: string) {
  const { error } = await supabase.from("push_tokens").delete().eq("id", id);
  return !error;
}

export async function createActiveSession(session: any) {
  const { data, error } = await supabase
    .from("active_sessions")
    .insert(session)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getActiveSessionsByUserId(userId: string) {
  const { data } = await supabase
    .from("active_sessions")
    .select("*")
    .eq("user_id", userId)
    .order("last_activity", { ascending: false });

  return data || [];
}

export async function updateSessionActivity(sessionId: string) {
  const { error } = await supabase
    .from("active_sessions")
    .update({ last_activity: new Date().toISOString() })
    .eq("id", sessionId);

  return !error;
}

export async function deleteActiveSession(sessionId: string) {
  const { error } = await supabase
    .from("active_sessions")
    .delete()
    .eq("id", sessionId);

  return !error;
}

export async function createUserRequest(request: any) {
  const { data, error } = await supabase
    .from("user_requests")
    .insert(request)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getUserRequestsByCompanyId(companyId: string) {
  const { data } = await supabase
    .from("user_requests")
    .select("*")
    .eq("company_id", companyId)
    .order("created_at", { ascending: false });

  return data || [];
}

export async function getPendingUserRequestsByCompanyId(companyId: string) {
  const { data } = await supabase
    .from("user_requests")
    .select("*")
    .eq("company_id", companyId)
    .eq("status", "pending")
    .order("created_at", { ascending: false });

  return data || [];
}

export async function getUserRequestById(id: string) {
  const { data } = await supabase
    .from("user_requests")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}

export async function updateUserRequestStatus(
  id: string,
  status: "approved" | "rejected",
  reviewedBy: string
) {
  const { error } = await supabase
    .from("user_requests")
    .update({
      status,
      reviewed_by: reviewedBy,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", id);

  return !error;
}

export async function deleteUserRequest(id: string) {
  const { error } = await supabase.from("user_requests").delete().eq("id", id);
  return !error;
}

export async function getUserById(id: string) {
  const { data } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  return data;
}

export async function getUserByEmail(email: string) {
  const { data } = await supabase
    .from("user_profiles")
    .select("*")
    .eq("email", email)
    .maybeSingle();

  return data;
}

export async function createUser(user: any) {
  const { data, error } = await supabase
    .from("user_profiles")
    .insert(user)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateUserLastSignIn(id: string) {
  const { error } = await supabase
    .from("user_profiles")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", id);

  if (error) console.error("Error updating last sign in:", error);
}

export async function getUserByOpenId(openId: string) {
  return undefined;
}

export async function upsertUser(user: any) {
  console.warn("[Database] upsertUser called but OAuth is not used in this app");
}

export async function getDb() {
  return supabase;
}
