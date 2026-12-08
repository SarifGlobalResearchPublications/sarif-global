/**
 * SARIF Initial Super Admin Provisioning Script
 *
 * Reads ADMIN_EMAIL, ADMIN_PASSWORD, NEXT_PUBLIC_SUPABASE_URL, and
 * SUPABASE_SERVICE_ROLE_KEY from .env.local (or SarifGlobal.env).
 * Never hardcodes credentials in source code.
 *
 * Usage: node scripts/seed-admin.mjs
 */

import { createClient } from "@supabase/supabase-js";
import fs from "node:fs";
import path from "node:path";

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const eqIndex = line.indexOf("=");
    if (eqIndex === -1) continue;
    const key = line.slice(0, eqIndex).trim();
    const val = line.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.resolve(process.cwd(), ".env.local"));
loadEnvFile(path.resolve(process.cwd(), "SarifGlobal.env"));

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const adminEmail = process.env.ADMIN_EMAIL;
const adminPassword = process.env.ADMIN_PASSWORD;
const adminFullName = process.env.ADMIN_FULL_NAME || "SARIF Super Admin";

if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY.");
  process.exit(1);
}

if (!adminEmail || !adminPassword) {
  console.error("Missing ADMIN_EMAIL or ADMIN_PASSWORD in environment.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function main() {
  console.log(`Provisioning Super Admin account for: ${adminEmail}`);

  const { data: roleRow, error: roleError } = await supabase
    .from("admin_roles")
    .select("id")
    .eq("name", "super_admin")
    .single();

  if (roleError || !roleRow) {
    console.error("Could not find super_admin role. Did you run the SQL schema first?", roleError?.message);
    process.exit(1);
  }

  const { data: listData, error: listError } = await supabase.auth.admin.listUsers();
  if (listError) {
    console.error("Failed to list auth users:", listError.message);
    process.exit(1);
  }

  let user = listData.users.find((u) => u.email?.toLowerCase() === adminEmail.toLowerCase());

  if (!user) {
    const { data: created, error: createError } = await supabase.auth.admin.createUser({
      email: adminEmail,
      password: adminPassword,
      email_confirm: true,
      user_metadata: { full_name: adminFullName },
    });
    if (createError || !created.user) {
      console.error("Failed to create auth user:", createError?.message);
      process.exit(1);
    }
    user = created.user;
    console.log(`Created Supabase Auth user (${user.id}).`);
  } else {
    console.log(`Supabase Auth user already exists (${user.id}).`);
  }

  const { error: profileError } = await supabase.from("admin_profiles").upsert(
    {
      id: user.id,
      email: adminEmail,
      full_name: adminFullName,
      role_id: roleRow.id,
      role_name: "super_admin",
      is_active: true,
    },
    { onConflict: "id" }
  );

  if (profileError) {
    console.error("Failed to upsert admin_profiles:", profileError.message);
    process.exit(1);
  }

  console.log("Super Admin profile provisioned successfully.");
}

main().catch((err) => {
  console.error("Unexpected error:", err);
  process.exit(1);
});
