-- ============================================================
-- FAZA STUDIO — Supabase Users Migration
-- Jalankan di: Supabase Dashboard > SQL Editor
-- ============================================================

-- ── TABEL USERS (Autentikasi & Akun Klien/Admin) ─────────────
create table if not exists users (
  id          text primary key,
  name        text not null,
  email       text unique not null,
  password    text not null,
  phone       text default '',
  role        text default 'client',
  is_verified boolean default true,
  avatar_url  text default '',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

-- RLS: Izinkan akses anonim untuk proses login dan registrasi langsung
alter table users enable row level security;

drop policy if exists "Public read users" on users;
create policy "Public read users"
  on users for select
  using (true);

drop policy if exists "Public insert users" on users;
create policy "Public insert users"
  on users for insert
  with check (true);

drop policy if exists "Public update users" on users;
create policy "Public update users"
  on users for update
  using (true);

-- Index untuk pencarian cepat berdasarkan email
create index if not exists idx_users_email on users (lower(email));

-- Insert akun admin default jika belum ada
insert into users (id, name, email, password, phone, role, is_verified, avatar_url)
values (
  'usr_admin_dewadp',
  'Dewa DP (Admin)',
  'dewadp08@gmail.com',
  'admin12345',
  '081389560707',
  'admin',
  true,
  'https://ui-avatars.com/api/?name=Dewa+DP&background=8c6227&color=ffffff&bold=true'
)
on conflict (email) do nothing;
