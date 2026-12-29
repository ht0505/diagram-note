-- 開発図解ノート（Dev Diagram Note）Supabase スキーマ & RLS 定義
-- Supabase SQL Editor で実行してください。

create extension if not exists pgcrypto;

-- updated_at 自動更新トリガー関数
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. projects
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_projects_user_id on public.projects(user_id);

drop trigger if exists trg_projects_updated_at on public.projects;
create trigger trg_projects_updated_at
  before update on public.projects
  for each row execute function public.set_updated_at();

alter table public.projects enable row level security;

drop policy if exists "projects_select_own" on public.projects;
create policy "projects_select_own"
  on public.projects for select
  using (auth.uid() = user_id);

drop policy if exists "projects_insert_own" on public.projects;
create policy "projects_insert_own"
  on public.projects for insert
  with check (auth.uid() = user_id);

drop policy if exists "projects_update_own" on public.projects;
create policy "projects_update_own"
  on public.projects for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "projects_delete_own" on public.projects;
create policy "projects_delete_own"
  on public.projects for delete
  using (auth.uid() = user_id);

-- 2. steps（設計した順番・タイムライン）
create table if not exists public.steps (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  title text not null,
  sort_order integer not null default 0,
  mermaid_code text not null default '',
  summary text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_steps_project_order on public.steps(project_id, sort_order);
create index if not exists idx_steps_user_id on public.steps(user_id);

drop trigger if exists trg_steps_updated_at on public.steps;
create trigger trg_steps_updated_at
  before update on public.steps
  for each row execute function public.set_updated_at();

alter table public.steps enable row level security;

drop policy if exists "steps_select_own" on public.steps;
create policy "steps_select_own"
  on public.steps for select
  using (auth.uid() = user_id);

drop policy if exists "steps_insert_own" on public.steps;
create policy "steps_insert_own"
  on public.steps for insert
  with check (auth.uid() = user_id);

drop policy if exists "steps_update_own" on public.steps;
create policy "steps_update_own"
  on public.steps for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "steps_delete_own" on public.steps;
create policy "steps_delete_own"
  on public.steps for delete
  using (auth.uid() = user_id);

-- 3. notes（図の上に置く自由配置の付箋・テキストボックス）
create table if not exists public.notes (
  id uuid primary key default gen_random_uuid(),
  step_id uuid not null references public.steps(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  content text not null default '',
  status text not null default 'understood' check (status in ('understood', 'vague', 'todo')),
  pos_x double precision not null default 40,
  pos_y double precision not null default 40,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notes_step_id on public.notes(step_id);
create index if not exists idx_notes_user_id on public.notes(user_id);

drop trigger if exists trg_notes_updated_at on public.notes;
create trigger trg_notes_updated_at
  before update on public.notes
  for each row execute function public.set_updated_at();

alter table public.notes enable row level security;

drop policy if exists "notes_select_own" on public.notes;
create policy "notes_select_own"
  on public.notes for select
  using (auth.uid() = user_id);

drop policy if exists "notes_insert_own" on public.notes;
create policy "notes_insert_own"
  on public.notes for insert
  with check (auth.uid() = user_id);

drop policy if exists "notes_update_own" on public.notes;
create policy "notes_update_own"
  on public.notes for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "notes_delete_own" on public.notes;
create policy "notes_delete_own"
  on public.notes for delete
  using (auth.uid() = user_id);
