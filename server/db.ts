import { eq, and, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import {
  users,
  companies,
  companyMembers,
  assets,
  measurements,
  settings,
  invites,
  passwordResetTokens,
  loginHistory,
  twoFactorCodes,
  pushTokens,
  activeSessions,
  userRequests,
  type InsertUser,
  type InsertCompany,
  type InsertCompanyMember,
  type InsertAsset,
  type InsertMeasurement,
  type InsertSettings,
  type InsertInvite,
  type InsertPasswordResetToken,
  type InsertLoginHistory,
  type InsertTwoFactorCode,
  type InsertPushToken,
  type InsertActiveSession,
  type InsertUserRequest,
} from "../drizzle/schema";

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

// ============================================================================
// User Functions
// ============================================================================

export async function createUser(user: InsertUser) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(users).values(user);
  return getUserById(user.id);
}

export async function getUserById(id: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserLastSignIn(id: string) {
  const db = await getDb();
  if (!db) return;

  await db.update(users).set({ lastSignedIn: new Date() }).where(eq(users.id, id));
}

// ============================================================================
// Company Functions
// ============================================================================

export async function createCompany(company: InsertCompany) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(companies).values(company);
  return getCompanyById(company.id);
}

export async function getCompanyById(id: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(companies).where(eq(companies.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

// ============================================================================
// Company Member Functions
// ============================================================================

export async function addCompanyMember(member: InsertCompanyMember) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(companyMembers).values(member);
}

export async function getCompanyMembers(companyId: string) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      id: companyMembers.id,
      userId: companyMembers.userId,
      role: companyMembers.role,
      joinedAt: companyMembers.joinedAt,
      userName: users.name,
      userEmail: users.email,
    })
    .from(companyMembers)
    .innerJoin(users, eq(companyMembers.userId, users.id))
    .where(eq(companyMembers.companyId, companyId));
}

export async function getUserCompanies(userId: string) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      companyId: companies.id,
      companyName: companies.name,
      role: companyMembers.role,
      joinedAt: companyMembers.joinedAt,
    })
    .from(companyMembers)
    .innerJoin(companies, eq(companyMembers.companyId, companies.id))
    .where(eq(companyMembers.userId, userId));
}

export async function removeCompanyMember(companyId: string, userId: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .delete(companyMembers)
    .where(and(eq(companyMembers.companyId, companyId), eq(companyMembers.userId, userId)));
}

export async function getCompanyMemberByUserId(userId: string) {
  const db = await getDb();
  if (!db) return null;

  const result = await db
    .select({
      id: companyMembers.id,
      companyId: companyMembers.companyId,
      userId: companyMembers.userId,
      role: companyMembers.role,
      joinedAt: companyMembers.joinedAt,
    })
    .from(companyMembers)
    .where(eq(companyMembers.userId, userId))
    .limit(1);

  return result[0] || null;
}

export async function updateCompanyMemberRole(companyId: string, userId: string, role: "admin" | "member" | "viewer") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db
    .update(companyMembers)
    .set({ role })
    .where(and(eq(companyMembers.companyId, companyId), eq(companyMembers.userId, userId)));
}

// ============================================================================
// Asset Functions
// ============================================================================

export async function createAsset(asset: InsertAsset) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(assets).values(asset);
  return getAssetById(asset.id);
}

export async function getAssetById(id: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(assets).where(eq(assets.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAssetByTecfuelId(tecfuelId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(assets).where(eq(assets.tecfuelId, tecfuelId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAssetByIdOrTecfuelId(identifier: string) {
  const db = await getDb();
  if (!db) return undefined;

  // Tentar buscar por ID primeiro
  let result = await db.select().from(assets).where(eq(assets.id, identifier)).limit(1);
  
  // Se não encontrar, tentar por tecfuelId
  if (result.length === 0) {
    result = await db.select().from(assets).where(eq(assets.tecfuelId, identifier)).limit(1);
  }
  
  return result.length > 0 ? result[0] : undefined;
}

export async function getCompanyAssets(companyId: string) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(assets).where(eq(assets.companyId, companyId)).orderBy(desc(assets.createdAt));
}

export async function updateAsset(id: string, data: Partial<InsertAsset>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(assets).set({ ...data, updatedAt: new Date() }).where(eq(assets.id, id));
  return getAssetById(id);
}

export async function deleteAsset(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(assets).where(eq(assets.id, id));
}

// ============================================================================
// Measurement Functions
// ============================================================================

export async function createMeasurement(measurement: InsertMeasurement) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(measurements).values(measurement);
  return getMeasurementById(measurement.id);
}

export async function getMeasurementById(id: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(measurements).where(eq(measurements.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAssetMeasurements(assetId: string) {
  const db = await getDb();
  if (!db) return [];

  return db.select().from(measurements).where(eq(measurements.assetId, assetId)).orderBy(desc(measurements.timestamp));
}

export async function getCompanyMeasurements(companyId: string) {
  const db = await getDb();
  if (!db) return [];

  return db
    .select({
      id: measurements.id,
      assetId: measurements.assetId,
      kilometers: measurements.kilometers,
      liters: measurements.liters,
      consumption: measurements.consumption,
      usedTecfuel: measurements.usedTecfuel,
      notes: measurements.notes,
      createdBy: measurements.createdBy,
      timestamp: measurements.timestamp,
    })
    .from(measurements)
    .innerJoin(assets, eq(measurements.assetId, assets.id))
    .where(eq(assets.companyId, companyId))
    .orderBy(desc(measurements.timestamp));
}

export async function deleteMeasurement(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.delete(measurements).where(eq(measurements.id, id));
}

// ============================================================================
// Settings Functions
// ============================================================================

export async function createSettings(settingsData: InsertSettings) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(settings).values(settingsData);
  return getCompanySettings(settingsData.companyId);
}

export async function getCompanySettings(companyId: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(settings).where(eq(settings.companyId, companyId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateSettings(companyId: string, data: Partial<InsertSettings>) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(settings).set({ ...data, updatedAt: new Date() }).where(eq(settings.companyId, companyId));
  return getCompanySettings(companyId);
}

// ============================================================================
// Invite Functions
// ============================================================================

export async function createInvite(invite: InsertInvite) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(invites).values(invite);
  return getInviteById(invite.id);
}

export async function getInviteById(id: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(invites).where(eq(invites.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getInviteByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(invites).where(eq(invites.token, token)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function markInviteAccepted(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(invites).set({ acceptedAt: new Date() }).where(eq(invites.id, id));
}

// ============================================================================
// OAuth Compatibility Stubs (for existing auth system)
// ============================================================================

export async function getUserByOpenId(openId: string) {
  // OAuth not used in this app, return undefined
  return undefined;
}

export async function upsertUser(user: any) {
  // OAuth not used in this app, do nothing
  console.warn("[Database] upsertUser called but OAuth is not used in this app");
}

// ============================================================================
// Password Reset Functions
// ============================================================================

export async function createPasswordResetToken(token: InsertPasswordResetToken) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(passwordResetTokens).values(token);
  return getPasswordResetTokenById(token.id);
}

export async function getPasswordResetTokenById(id: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getPasswordResetTokenByToken(token: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(passwordResetTokens).where(eq(passwordResetTokens.token, token)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function markPasswordResetTokenUsed(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(passwordResetTokens).set({ usedAt: new Date() }).where(eq(passwordResetTokens.id, id));
}

export async function updateUserPassword(userId: string, passwordHash: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(users).set({ passwordHash, updatedAt: new Date() }).where(eq(users.id, userId));
}

// ============================================================================
// Login History Functions
// ============================================================================

export async function createLoginHistory(loginRecord: InsertLoginHistory) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(loginHistory).values(loginRecord);
  return getLoginHistoryById(loginRecord.id);
}

export async function getLoginHistoryById(id: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(loginHistory).where(eq(loginHistory.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getLoginHistoryByUserId(userId: string, limit = 50) {
  const db = await getDb();
  if (!db) return [];

  return await db
    .select()
    .from(loginHistory)
    .where(eq(loginHistory.userId, userId))
    .orderBy(desc(loginHistory.loginAt))
    .limit(limit);
}

export async function getRecentLoginsByUserId(userId: string, days = 30) {
  const db = await getDb();
  if (!db) return [];

  const since = new Date();
  since.setDate(since.getDate() - days);

  return await db
    .select()
    .from(loginHistory)
    .where(and(eq(loginHistory.userId, userId), desc(loginHistory.loginAt)))
    .orderBy(desc(loginHistory.loginAt))
    .limit(100);
}

// ============================================================================
// Two-Factor Authentication Functions
// ============================================================================

export async function createTwoFactorCode(twoFactorCode: InsertTwoFactorCode) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.insert(twoFactorCodes).values(twoFactorCode);
  return getTwoFactorCodeById(twoFactorCode.id);
}

export async function getTwoFactorCodeById(id: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db.select().from(twoFactorCodes).where(eq(twoFactorCodes.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getTwoFactorCodeByUserIdAndCode(userId: string, code: string) {
  const db = await getDb();
  if (!db) return undefined;

  const result = await db
    .select()
    .from(twoFactorCodes)
    .where(and(eq(twoFactorCodes.userId, userId), eq(twoFactorCodes.code, code)))
    .orderBy(desc(twoFactorCodes.createdAt))
    .limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function markTwoFactorCodeUsed(id: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");

  await db.update(twoFactorCodes).set({ usedAt: new Date() }).where(eq(twoFactorCodes.id, id));
}

export async function deleteExpiredTwoFactorCodes() {
  const db = await getDb();
  if (!db) return;

  const now = new Date();
  await db.delete(twoFactorCodes).where(desc(twoFactorCodes.expiresAt));
}


// ============================================================================
// Push Token Functions
// ============================================================================

export async function createPushToken(token: InsertPushToken) {
  const db = await getDb();
  if (!db) return null;
  await db.insert(pushTokens).values(token);
  return token;
}

export async function getPushTokensByUserId(userId: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(pushTokens).where(eq(pushTokens.userId, userId));
}

export async function deletePushToken(id: string) {
  const db = await getDb();
  if (!db) return false;
  await db.delete(pushTokens).where(eq(pushTokens.id, id));
  return true;
}

// ============================================================================
// Active Session Functions
// ============================================================================

export async function createActiveSession(session: InsertActiveSession) {
  const db = await getDb();
  if (!db) return null;
  await db.insert(activeSessions).values(session);
  return session;
}

export async function getActiveSessionsByUserId(userId: string) {
  const db = await getDb();
  if (!db) return [];
  return await db.select().from(activeSessions).where(eq(activeSessions.userId, userId)).orderBy(desc(activeSessions.lastActivity));
}

export async function updateSessionActivity(sessionId: string) {
  const db = await getDb();
  if (!db) return false;
  await db.update(activeSessions).set({ lastActivity: new Date() }).where(eq(activeSessions.id, sessionId));
  return true;
}

export async function deleteActiveSession(sessionId: string) {
  const db = await getDb();
  if (!db) return false;
  await db.delete(activeSessions).where(eq(activeSessions.id, sessionId));
  return true;
}

// ============================================================================
// User Request Functions
// ============================================================================

export async function createUserRequest(request: InsertUserRequest) {
  const db = await getDb();
  if (!db) return null;
  await db.insert(userRequests).values(request);
  return request;
}

export async function getUserRequestsByCompanyId(companyId: string) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(userRequests)
    .where(eq(userRequests.companyId, companyId))
    .orderBy(desc(userRequests.createdAt));
}

export async function getPendingUserRequestsByCompanyId(companyId: string) {
  const db = await getDb();
  if (!db) return [];
  return await db
    .select()
    .from(userRequests)
    .where(and(eq(userRequests.companyId, companyId), eq(userRequests.status, "pending")))
    .orderBy(desc(userRequests.createdAt));
}

export async function getUserRequestById(id: string) {
  const db = await getDb();
  if (!db) return undefined;
  const result = await db.select().from(userRequests).where(eq(userRequests.id, id)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserRequestStatus(
  id: string,
  status: "approved" | "rejected",
  reviewedBy: string
) {
  const db = await getDb();
  if (!db) return false;
  await db
    .update(userRequests)
    .set({ status, reviewedBy, reviewedAt: new Date() })
    .where(eq(userRequests.id, id));
  return true;
}

export async function deleteUserRequest(id: string) {
  const db = await getDb();
  if (!db) return false;
  await db.delete(userRequests).where(eq(userRequests.id, id));
  return true;
}
