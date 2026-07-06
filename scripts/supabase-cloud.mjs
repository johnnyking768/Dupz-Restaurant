#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const env = { ...process.env };
const inheritedKeys = new Set(Object.keys(process.env));
const root = process.cwd();

loadEnvFile(".env");
loadEnvFile(".env.local");

const command = process.argv[2];

switch (command) {
  case "link":
    linkProject();
    break;
  case "db:push":
    pushDatabase({ dryRun: false });
    break;
  case "db:dry-run":
    pushDatabase({ dryRun: true });
    break;
  case "types":
    generateTypes();
    break;
  default:
    printUsage();
    process.exit(command ? 1 : 0);
}

function loadEnvFile(fileName) {
  const filePath = resolve(root, fileName);
  if (!existsSync(filePath)) return;

  for (const rawLine of readFileSync(filePath, "utf8").split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;

    const match = /^([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;

    const [, key, rawValue] = match;
    if (inheritedKeys.has(key)) continue;

    env[key] = normalizeEnvValue(rawValue);
  }
}

function normalizeEnvValue(rawValue) {
  const value = rawValue.trim();
  const quote = value[0];

  if ((quote === "\"" || quote === "'") && value.endsWith(quote)) {
    return value.slice(1, -1);
  }

  return value;
}

function linkProject() {
  const args = ["link", "--project-ref", getProjectRef()];
  addPassword(args);
  runSupabase(args);
}

function pushDatabase({ dryRun }) {
  const args = ["db", "push"];

  if (env.DATABASE_URL) {
    args.push("--db-url", env.DATABASE_URL);
  } else {
    args.push("--linked");
    addPassword(args);
  }

  if (dryRun) args.push("--dry-run");
  runSupabase(args);
}

function generateTypes() {
  const args = ["gen", "types", "--lang", "typescript", "--schema", "public"];

  if (env.DATABASE_URL) {
    args.push("--db-url", env.DATABASE_URL);
  } else {
    args.push("--project-id", getProjectRef());
  }

  const result = runSupabase(args, { captureStdout: true });
  const target = resolve(root, "src/lib/supabase/database.types.ts");
  writeFileSync(target, result.stdout);
  console.log(`Wrote ${target}`);
}

function addPassword(args) {
  if (env.SUPABASE_DB_PASSWORD) {
    args.push("--password", env.SUPABASE_DB_PASSWORD);
  }
}

function getProjectRef() {
  if (env.SUPABASE_PROJECT_REF) return env.SUPABASE_PROJECT_REF;

  const url = env.NEXT_PUBLIC_SUPABASE_URL;
  if (!url) {
    fail("Set NEXT_PUBLIC_SUPABASE_URL or SUPABASE_PROJECT_REF in .env before running Supabase cloud scripts.");
  }

  try {
    const { hostname } = new URL(url);
    const match = /^([a-z0-9-]+)\.supabase\.co$/i.exec(hostname);
    if (match) return match[1];
  } catch {
    // Fall through to the clearer message below.
  }

  fail("Could not derive SUPABASE_PROJECT_REF from NEXT_PUBLIC_SUPABASE_URL. Add SUPABASE_PROJECT_REF to .env.");
}

function runSupabase(args, options = {}) {
  const executable = process.platform === "win32" ? "npx.cmd" : "npx";
  const result = spawnSync(executable, ["supabase", ...args], {
    cwd: root,
    encoding: "utf8",
    env,
    stdio: options.captureStdout ? ["inherit", "pipe", "inherit"] : "inherit",
  });

  if (result.error) {
    fail(result.error.message);
  }

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }

  return result;
}

function printUsage() {
  console.log(`Usage: node scripts/supabase-cloud.mjs <command>

Commands:
  link        Link this repo to the hosted Supabase project.
  db:push     Push migrations to the hosted project or DATABASE_URL.
  db:dry-run  Preview hosted migrations without applying them.
  types       Generate TypeScript types from the hosted schema.
`);
}

function fail(message) {
  console.error(message);
  process.exit(1);
}
