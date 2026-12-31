import { pgJson } from "@/lib/sql";
import "server-only";
import path from "node:path";
import { mkdirSync } from "node:fs";

/**
 * Couche SQL minimale, un seul dialecte (PostgreSQL) :
 * - production : DATABASE_URL (Neon, Supabase, Postgres managé…) via `postgres`
 * - développement / auto-hébergement : PGlite (Postgres compilé en WASM, fichier local)
 */
type Row = Record<string, any>;
interface Driver { query<T = Row>(sql: string, params?: unknown[]): Promise<T[]> }

const SCHEMA = `
create table if not exists days (
  date date primary key,
  number int not null,
  payload jsonb not null,
  status text not null default 'auto',
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists players (
  id text primary key,
  nickname text,
  created_at timestamptz not null default now()
);
create unique index if not exists players_nickname_idx on players (lower(nickname)) where nickname is not null;
create table if not exists runs (
  player_id text not null references players(id) on delete cascade,
  date date not null,
  mode text not null,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  total int,
  share_id text unique,
  ip_hash text,
  hidden boolean not null default false,
  primary key (player_id, date, mode)
);
create index if not exists runs_rank_idx on runs (date, mode, total desc) where finished_at is not null;
create table if not exists plays (
  player_id text not null,
  date date not null,
  mode text not null,
  game text not null,
  round int not null,
  started_at timestamptz,
  image_views int not null default 0,
  answers jsonb not null default '[]',
  done boolean not null default false,
  acc real,
  updated_at timestamptz not null default now(),
  primary key (player_id, date, mode, game, round)
);
create index if not exists plays_stats_idx on plays (date, mode, game, round) where done;
alter table players add column if not exists avatar jsonb not null default '{}';
alter table players add column if not exists bio text;
alter table players add column if not exists country text;
alter table players add column if not exists fav_game text;
alter table players add column if not exists showcase jsonb not null default '[]';
alter table players add column if not exists freezes int not null default 0;
alter table players add column if not exists premium_until timestamptz;
alter table players add column if not exists stripe_customer text;
alter table players add column if not exists stripe_sub text;
create table if not exists accounts (
  player_id text primary key references players(id) on delete cascade,
  email text not null,
  pass_hash text not null,
  created_at timestamptz not null default now()
);
create unique index if not exists accounts_email_idx on accounts (lower(email));
alter table accounts add column if not exists terms_version text;
alter table accounts add column if not exists terms_accepted_at timestamptz;
alter table players add column if not exists banned boolean not null default false;
create index if not exists plays_player_idx on plays (player_id);
create table if not exists follows (
  player_id text not null references players(id) on delete cascade,
  friend_id text not null references players(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (player_id, friend_id)
);
create table if not exists streak_freezes (
  player_id text not null references players(id) on delete cascade,
  date date not null,
  primary key (player_id, date)
);
create table if not exists billing_events (
  id text primary key,
  created_at timestamptz not null default now()
);
create table if not exists password_resets (
  token_hash text primary key,
  player_id text not null references players(id) on delete cascade,
  expires_at timestamptz not null,
  used boolean not null default false
);
create table if not exists rate_limits (
  k text not null,
  win bigint not null,
  n int not null default 1,
  primary key (k, win)
);
create table if not exists reports (
  id text primary key,
  target_id text not null references players(id) on delete cascade,
  reporter_hash text not null,
  reason text not null,
  details text,
  status text not null default 'open',
  created_at timestamptz not null default now()
);
create index if not exists reports_status_idx on reports (status, created_at desc);
create table if not exists bank_items (
  id text primary key,
  game text not null,
  data jsonb not null,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
-- Rétractations reçues par la fonction en ligne (Code de droit économique, art. VI.61/2) : preuve de la
-- déclaration et de sa date. Pas de clé étrangère : la trace doit survivre à la suppression du profil.
create table if not exists withdrawals (
  id text primary key,
  player_id text,
  name text not null,
  email text not null,
  contract text not null,
  status text not null,
  refund_cents int,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists withdrawals_created_idx on withdrawals (created_at desc);
`;

let driverPromise: Promise<Driver> | null = null;
const g = globalThis as unknown as { __cinquainDb?: Promise<Driver> };

async function createDriver(): Promise<Driver> {
  const url = process.env.DATABASE_URL;
  let driver: Driver;
  if (url) {
    const postgres = (await import("postgres")).default;
    const sql = postgres(url, { max: Number(process.env.DB_POOL_MAX || 5), idle_timeout: 20, prepare: false });
    // Avec le pilote `postgres`, une chaîne JSON passée à « $n::jsonb » serait stockée comme une chaîne JSON
    // (double encodage) : on force « $n::text::jsonb », qui analyse le texte comme le fait PGlite.
    driver = { query: async (q, p = []) => (await sql.unsafe(pgJson(q), p as any[])) as any };
  } else {
    const { PGlite } = await import("@electric-sql/pglite");
    const dir = process.env.PGLITE_DIR === "memory" ? undefined : path.resolve(/*turbopackIgnore: true*/ process.cwd(), process.env.PGLITE_DIR || ".data/pglite");
    if (dir) mkdirSync(dir, { recursive: true });
    const db = dir ? new PGlite(dir) : new PGlite();
    await db.waitReady;
    driver = { query: async (q, p = []) => (await db.query(q, p as any[])).rows as any };
  }
  for (const stmt of SCHEMA.split(";").map((s) => s.trim()).filter(Boolean)) await driver.query(stmt);
  return driver;
}

export async function db(): Promise<Driver> {
  if (!g.__cinquainDb) g.__cinquainDb = createDriver().catch((e) => { g.__cinquainDb = undefined; throw e; });
  driverPromise = g.__cinquainDb;
  return driverPromise;
}

export async function q<T = Row>(sql: string, params: unknown[] = []): Promise<T[]> {
  return (await db()).query<T>(sql, params);
}
