-- =============================================
-- 동아리 노트 - Supabase Schema
-- Supabase Dashboard > SQL Editor에서 실행하세요
-- =============================================

-- 1. profiles 테이블 (auth.users 확장)
create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  name text,
  email text,
  role text not null default 'user' check (role in ('user', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. notes 테이블
create table if not exists public.notes (
  id bigserial primary key,
  title varchar(255) not null,
  content text not null,
  category text not null default '자유게시판'
    check (category in ('공지사항', '회의록', '활동일지', '자료실', '자유게시판')),
  author_id uuid references public.profiles(id) on delete set null,
  author_name varchar(100),
  tags varchar(500) default '',
  pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. updated_at 자동 갱신 트리거
create or replace function public.handle_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_updated_at on public.profiles;
create trigger profiles_updated_at
  before update on public.profiles
  for each row execute function public.handle_updated_at();

drop trigger if exists notes_updated_at on public.notes;
create trigger notes_updated_at
  before update on public.notes
  for each row execute function public.handle_updated_at();

-- 4. 신규 유저 가입 시 profiles 자동 생성
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, name, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name', split_part(new.email, '@', 1)),
    new.email
  )
  on conflict (id) do update set
    name = excluded.name,
    email = excluded.email,
    updated_at = now();
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 5. RLS 활성화
alter table public.profiles enable row level security;
alter table public.notes enable row level security;

-- 6. profiles RLS 정책
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all" on public.profiles
  for select using (true);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- 7. notes RLS 정책
drop policy if exists "notes_select_all" on public.notes;
create policy "notes_select_all" on public.notes
  for select using (true);

drop policy if exists "notes_insert_authenticated" on public.notes;
create policy "notes_insert_authenticated" on public.notes
  for insert with check (auth.uid() is not null);

drop policy if exists "notes_update_own_or_admin" on public.notes;
create policy "notes_update_own_or_admin" on public.notes
  for update using (
    auth.uid() = author_id
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

drop policy if exists "notes_delete_own_or_admin" on public.notes;
create policy "notes_delete_own_or_admin" on public.notes
  for delete using (
    auth.uid() = author_id
    or exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 완료
select 'Schema created successfully' as result;
