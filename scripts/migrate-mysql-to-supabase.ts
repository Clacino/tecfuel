import { createClient } from "@supabase/supabase-js";
import { drizzle } from "drizzle-orm/mysql2";
import * as schema from "../drizzle/schema";
import * as bcrypt from "bcryptjs";

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL || "";
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const mysqlUrl = process.env.DATABASE_URL || "";

if (!supabaseUrl || !supabaseServiceKey) {
  console.error("❌ Supabase credentials not found");
  process.exit(1);
}

if (!mysqlUrl) {
  console.error("❌ MySQL DATABASE_URL not found");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

const mysqlDb = drizzle(mysqlUrl);

async function migrateCompanies() {
  console.log("\n📦 Migrating companies...");

  try {
    const companies = await mysqlDb.select().from(schema.companies);
    console.log(`Found ${companies.length} companies`);

    for (const company of companies) {
      const { error } = await supabase.from("companies").upsert({
        id: company.id,
        name: company.name,
        created_at: company.createdAt,
        updated_at: company.updatedAt,
      });

      if (error && error.code !== "23505") {
        console.error(`Error migrating company ${company.id}:`, error);
      } else {
        console.log(`✓ Migrated company: ${company.name}`);
      }
    }
  } catch (error) {
    console.error("Error migrating companies:", error);
  }
}

async function migrateUsers() {
  console.log("\n👤 Migrating users...");

  try {
    const users = await mysqlDb.select().from(schema.users);
    console.log(`Found ${users.length} users`);

    for (const user of users) {
      const tempPassword = `TempPass${Date.now()}!`;

      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: user.email,
        password: tempPassword,
        email_confirm: true,
        user_metadata: {
          name: user.name,
          migrated_from_mysql: true,
        },
      });

      if (authError) {
        if (authError.message.includes("already exists")) {
          console.log(`⚠ User already exists: ${user.email}`);

          const { data: existingUsers } = await supabase.auth.admin.listUsers();
          const existingUser = existingUsers?.users.find((u) => u.email === user.email);

          if (existingUser) {
            const { error: profileError } = await supabase.from("user_profiles").upsert({
              id: existingUser.id,
              name: user.name,
              email: user.email,
              created_at: user.createdAt,
              updated_at: user.updatedAt,
            });

            if (profileError && profileError.code !== "23505") {
              console.error(`Error creating profile for ${user.email}:`, profileError);
            }
          }
        } else {
          console.error(`Error creating auth user ${user.email}:`, authError);
        }
        continue;
      }

      if (authData?.user) {
        const { error: profileError } = await supabase.from("user_profiles").insert({
          id: authData.user.id,
          name: user.name,
          email: user.email,
          created_at: user.createdAt,
          updated_at: user.updatedAt,
        });

        if (profileError && profileError.code !== "23505") {
          console.error(`Error creating profile for ${user.email}:`, profileError);
        } else {
          console.log(`✓ Migrated user: ${user.email} (password: ${tempPassword})`);
        }
      }
    }
  } catch (error) {
    console.error("Error migrating users:", error);
  }
}

async function migrateCompanyMembers() {
  console.log("\n👥 Migrating company members...");

  try {
    const members = await mysqlDb.select().from(schema.companyMembers);
    console.log(`Found ${members.length} company members`);

    const { data: allUsers } = await supabase.auth.admin.listUsers();
    const userEmailMap = new Map();

    const mysqlUsers = await mysqlDb.select().from(schema.users);
    mysqlUsers.forEach((user) => {
      const supabaseUser = allUsers?.users.find((u) => u.email === user.email);
      if (supabaseUser) {
        userEmailMap.set(user.id, supabaseUser.id);
      }
    });

    for (const member of members) {
      const supabaseUserId = userEmailMap.get(member.userId);

      if (!supabaseUserId) {
        console.log(`⚠ User not found for member: ${member.userId}`);
        continue;
      }

      const { error } = await supabase.from("company_members").upsert({
        company_id: member.companyId,
        user_id: supabaseUserId,
        role: member.role,
        joined_at: member.joinedAt,
      });

      if (error && error.code !== "23505") {
        console.error(`Error migrating member ${member.id}:`, error);
      } else {
        console.log(`✓ Migrated member: ${supabaseUserId} -> ${member.companyId}`);
      }
    }
  } catch (error) {
    console.error("Error migrating company members:", error);
  }
}

async function migrateAssets() {
  console.log("\n🚗 Migrating assets...");

  try {
    const assets = await mysqlDb.select().from(schema.assets);
    console.log(`Found ${assets.length} assets`);

    const { data: allUsers } = await supabase.auth.admin.listUsers();
    const userEmailMap = new Map();

    const mysqlUsers = await mysqlDb.select().from(schema.users);
    mysqlUsers.forEach((user) => {
      const supabaseUser = allUsers?.users.find((u) => u.email === user.email);
      if (supabaseUser) {
        userEmailMap.set(user.id, supabaseUser.id);
      }
    });

    for (const asset of assets) {
      const supabaseCreatedBy = userEmailMap.get(asset.createdBy);

      if (!supabaseCreatedBy) {
        console.log(`⚠ Creator not found for asset: ${asset.id}`);
        continue;
      }

      const { error } = await supabase.from("assets").upsert({
        id: asset.id,
        company_id: asset.companyId,
        name: asset.name,
        code: asset.code,
        tecfuel_id: asset.tecfuelId,
        type: asset.type,
        brand: asset.brand,
        model: asset.model,
        year: asset.year,
        plate: asset.plate,
        serial_number: asset.serialNumber,
        notes: asset.notes,
        created_by: supabaseCreatedBy,
        created_at: asset.createdAt,
        updated_at: asset.updatedAt,
      });

      if (error && error.code !== "23505") {
        console.error(`Error migrating asset ${asset.id}:`, error);
      } else {
        console.log(`✓ Migrated asset: ${asset.name}`);
      }
    }
  } catch (error) {
    console.error("Error migrating assets:", error);
  }
}

async function migrateMeasurements() {
  console.log("\n📊 Migrating measurements...");

  try {
    const measurements = await mysqlDb.select().from(schema.measurements);
    console.log(`Found ${measurements.length} measurements`);

    const { data: allUsers } = await supabase.auth.admin.listUsers();
    const userEmailMap = new Map();

    const mysqlUsers = await mysqlDb.select().from(schema.users);
    mysqlUsers.forEach((user) => {
      const supabaseUser = allUsers?.users.find((u) => u.email === user.email);
      if (supabaseUser) {
        userEmailMap.set(user.id, supabaseUser.id);
      }
    });

    for (const measurement of measurements) {
      const supabaseCreatedBy = userEmailMap.get(measurement.createdBy);

      if (!supabaseCreatedBy) {
        console.log(`⚠ Creator not found for measurement: ${measurement.id}`);
        continue;
      }

      const { error } = await supabase.from("measurements").upsert({
        id: measurement.id,
        asset_id: measurement.assetId,
        kilometers: measurement.kilometers,
        liters: measurement.liters,
        consumption: measurement.consumption,
        used_tecfuel: measurement.usedTecfuel,
        notes: measurement.notes,
        created_by: supabaseCreatedBy,
        timestamp: measurement.timestamp,
      });

      if (error && error.code !== "23505") {
        console.error(`Error migrating measurement ${measurement.id}:`, error);
      } else {
        console.log(`✓ Migrated measurement: ${measurement.id}`);
      }
    }
  } catch (error) {
    console.error("Error migrating measurements:", error);
  }
}

async function migrateSettings() {
  console.log("\n⚙️ Migrating settings...");

  try {
    const settings = await mysqlDb.select().from(schema.settings);
    console.log(`Found ${settings.length} settings`);

    for (const setting of settings) {
      const { error } = await supabase.from("settings").upsert({
        id: setting.id,
        company_id: setting.companyId,
        historical_average: setting.historicalAverage,
        use_historical_comparison: setting.useHistoricalComparison,
        unit: setting.unit,
        updated_at: setting.updatedAt,
      });

      if (error && error.code !== "23505") {
        console.error(`Error migrating setting ${setting.id}:`, error);
      } else {
        console.log(`✓ Migrated setting for company: ${setting.companyId}`);
      }
    }
  } catch (error) {
    console.error("Error migrating settings:", error);
  }
}

async function main() {
  console.log("🚀 Starting MySQL to Supabase migration...\n");

  await migrateCompanies();
  await migrateUsers();
  await migrateCompanyMembers();
  await migrateAssets();
  await migrateMeasurements();
  await migrateSettings();

  console.log("\n✅ Migration completed!");
  console.log("\n⚠️  IMPORTANT: All users have been assigned temporary passwords.");
  console.log("    They will need to reset their passwords on first login.");
}

main().catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
