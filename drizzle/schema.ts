import {
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
  double,
  boolean,
  unique,
  index,
} from "drizzle-orm/mysql-core";

/**
 * Companies table - representa empresas/clientes
 */
export const companies = mysqlTable("companies", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Company = typeof companies.$inferSelect;
export type InsertCompany = typeof companies.$inferInsert;

/**
 * Users table - usuários do sistema
 * Modificado para usar autenticação por e-mail/senha ao invés de OAuth
 */
export const users = mysqlTable("users", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  email: varchar("email", { length: 320 }).notNull().unique(),
  passwordHash: varchar("passwordHash", { length: 255 }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Company Members - relacionamento entre usuários e empresas
 */
export const companyMembers = mysqlTable(
  "company_members",
  {
    id: varchar("id", { length: 36 }).primaryKey(), // UUID
    companyId: varchar("companyId", { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    userId: varchar("userId", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: mysqlEnum("role", ["admin", "member", "viewer"]).default("member").notNull(),
    joinedAt: timestamp("joinedAt").defaultNow().notNull(),
  },
  (table) => ({
    // Índice composto para queries eficientes
    companyUserIdx: index("company_user_idx").on(table.companyId, table.userId),
    // Garante que um usuário não pode estar duplicado na mesma empresa
    uniqueCompanyUser: unique("unique_company_user").on(table.companyId, table.userId),
  })
);

export type CompanyMember = typeof companyMembers.$inferSelect;
export type InsertCompanyMember = typeof companyMembers.$inferInsert;

/**
 * Assets table - veículos e máquinas
 */
export const assets = mysqlTable(
  "assets",
  {
    id: varchar("id", { length: 36 }).primaryKey(), // UUID
    companyId: varchar("companyId", { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 255 }).notNull(),
    code: varchar("code", { length: 50 }).notNull(),
    tecfuelId: varchar("tecfuelId", { length: 100 }),
    type: mysqlEnum("type", ["vehicle", "machine", "other"]).default("vehicle").notNull(),
    brand: varchar("brand", { length: 100 }),
    model: varchar("model", { length: 100 }),
    year: int("year"),
    plate: varchar("plate", { length: 20 }),
    serialNumber: varchar("serialNumber", { length: 100 }),
    notes: text("notes"),
    createdBy: varchar("createdBy", { length: 36 })
      .notNull()
      .references(() => users.id),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => ({
    companyIdx: index("company_idx").on(table.companyId),
    // Garante código único dentro da empresa
    uniqueCompanyCode: unique("unique_company_code").on(table.companyId, table.code),
  })
);

export type Asset = typeof assets.$inferSelect;
export type InsertAsset = typeof assets.$inferInsert;

/**
 * Measurements table - medições de consumo
 */
export const measurements = mysqlTable(
  "measurements",
  {
    id: varchar("id", { length: 36 }).primaryKey(), // UUID
    assetId: varchar("assetId", { length: 36 })
      .notNull()
      .references(() => assets.id, { onDelete: "cascade" }),
    kilometers: double("kilometers").notNull(),
    liters: double("liters").notNull(),
    consumption: double("consumption").notNull(),
    usedTecfuel: boolean("usedTecfuel").default(false).notNull(),
    notes: text("notes"),
    createdBy: varchar("createdBy", { length: 36 })
      .notNull()
      .references(() => users.id),
    timestamp: timestamp("timestamp").defaultNow().notNull(),
  },
  (table) => ({
    assetIdx: index("asset_idx").on(table.assetId),
    timestampIdx: index("timestamp_idx").on(table.timestamp),
  })
);

export type Measurement = typeof measurements.$inferSelect;
export type InsertMeasurement = typeof measurements.$inferInsert;

/**
 * Settings table - configurações por empresa
 */
export const settings = mysqlTable("settings", {
  id: varchar("id", { length: 36 }).primaryKey(), // UUID
  companyId: varchar("companyId", { length: 36 })
    .notNull()
    .unique()
    .references(() => companies.id, { onDelete: "cascade" }),
  historicalAverage: double("historicalAverage"),
  useHistoricalComparison: boolean("useHistoricalComparison").default(false).notNull(),
  unit: mysqlEnum("unit", ["km/l", "l/100km"]).default("km/l").notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Settings = typeof settings.$inferSelect;
export type InsertSettings = typeof settings.$inferInsert;

/**
 * Invites table - convites pendentes para novos usuários
 */
export const invites = mysqlTable(
  "invites",
  {
    id: varchar("id", { length: 36 }).primaryKey(), // UUID
    companyId: varchar("companyId", { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 320 }).notNull(),
    role: mysqlEnum("role", ["admin", "member", "viewer"]).default("member").notNull(),
    invitedBy: varchar("invitedBy", { length: 36 })
      .notNull()
      .references(() => users.id),
    token: varchar("token", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expiresAt").notNull(),
    acceptedAt: timestamp("acceptedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    companyEmailIdx: index("company_email_idx").on(table.companyId, table.email),
    tokenIdx: index("token_idx").on(table.token),
  })
);

export type Invite = typeof invites.$inferSelect;
export type InsertInvite = typeof invites.$inferInsert;

/**
 * Password Reset Tokens table - tokens para recuperação de senha
 */
export const passwordResetTokens = mysqlTable(
  "password_reset_tokens",
  {
    id: varchar("id", { length: 36 }).primaryKey(), // UUID
    userId: varchar("userId", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    token: varchar("token", { length: 64 }).notNull().unique(),
    expiresAt: timestamp("expiresAt").notNull(),
    usedAt: timestamp("usedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    tokenIdx: index("token_idx").on(table.token),
    userIdIdx: index("user_id_idx").on(table.userId),
  })
);

export type PasswordResetToken = typeof passwordResetTokens.$inferSelect;
export type InsertPasswordResetToken = typeof passwordResetTokens.$inferInsert;

/**
 * Login History table - histórico de logins para auditoria
 */
export const loginHistory = mysqlTable(
  "login_history",
  {
    id: varchar("id", { length: 36 }).primaryKey(), // UUID
    userId: varchar("userId", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    loginAt: timestamp("loginAt").defaultNow().notNull(),
    ipAddress: varchar("ipAddress", { length: 45 }), // IPv6 support
    userAgent: text("userAgent"),
    deviceType: varchar("deviceType", { length: 20 }), // ios, android, web
    deviceName: varchar("deviceName", { length: 255 }),
    location: varchar("location", { length: 255 }), // City, Country
    success: boolean("success").notNull().default(true),
    failureReason: varchar("failureReason", { length: 255 }),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    loginAtIdx: index("login_at_idx").on(table.loginAt),
  })
);

export type LoginHistory = typeof loginHistory.$inferSelect;
export type InsertLoginHistory = typeof loginHistory.$inferInsert;

/**
 * Two-Factor Codes table - códigos de autenticação de dois fatores
 */
export const twoFactorCodes = mysqlTable(
  "two_factor_codes",
  {
    id: varchar("id", { length: 36 }).primaryKey(), // UUID
    userId: varchar("userId", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    code: varchar("code", { length: 6 }).notNull(),
    expiresAt: timestamp("expiresAt").notNull(),
    usedAt: timestamp("usedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    userIdIdx: index("user_id_idx").on(table.userId),
    codeIdx: index("code_idx").on(table.code),
  })
);

export type TwoFactorCode = typeof twoFactorCodes.$inferSelect;
export type InsertTwoFactorCode = typeof twoFactorCodes.$inferInsert;

export const pushTokens = mysqlTable("push_tokens", {
  id: varchar("id", { length: 255 }).primaryKey(),
  userId: varchar("userId", { length: 255 }).notNull().references(() => users.id, { onDelete: "cascade" }),
  token: varchar("token", { length: 512 }).notNull(),
  deviceType: varchar("deviceType", { length: 50 }),
  createdAt: timestamp("createdAt").defaultNow(),
});

export type PushToken = typeof pushTokens.$inferSelect;
export type InsertPushToken = typeof pushTokens.$inferInsert;

export const activeSessions = mysqlTable("active_sessions", {
  id: varchar("id", { length: 255 }).primaryKey(),
  userId: varchar("userId", { length: 255 }).notNull().references(() => users.id, { onDelete: "cascade" }),
  deviceType: varchar("deviceType", { length: 100 }),
  deviceName: varchar("deviceName", { length: 255 }),
  ipAddress: varchar("ipAddress", { length: 45 }),
  userAgent: text("userAgent"),
  createdAt: timestamp("createdAt").defaultNow(),
  lastActivity: timestamp("lastActivity").defaultNow(),
});

export type ActiveSession = typeof activeSessions.$inferSelect;
export type InsertActiveSession = typeof activeSessions.$inferInsert;

/**
 * User Requests table - solicitações de novos usuários para aprovação do admin
 */
export const userRequests = mysqlTable(
  "user_requests",
  {
    id: varchar("id", { length: 36 }).primaryKey(), // UUID
    companyId: varchar("companyId", { length: 36 })
      .notNull()
      .references(() => companies.id, { onDelete: "cascade" }),
    requestedBy: varchar("requestedBy", { length: 36 })
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    email: varchar("email", { length: 320 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    role: mysqlEnum("role", ["admin", "member", "viewer"]).default("member").notNull(),
    status: mysqlEnum("status", ["pending", "approved", "rejected"]).default("pending").notNull(),
    reviewedBy: varchar("reviewedBy", { length: 36 }).references(() => users.id),
    reviewedAt: timestamp("reviewedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => ({
    companyIdx: index("company_idx").on(table.companyId),
    statusIdx: index("status_idx").on(table.status),
  })
);

export type UserRequest = typeof userRequests.$inferSelect;
export type InsertUserRequest = typeof userRequests.$inferInsert;
