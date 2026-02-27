-- =============================================
-- 학년 + 초대 코드 기능 추가
-- Supabase Dashboard > SQL Editor에서 실행하세요
-- =============================================

-- 1. profiles 테이블에 grade 컬럼 추가
alter table public.profiles
  add column if not exists grade text check (grade in ('1학년', '2학년', '3학년'));

-- 2. invite_codes 테이블 생성
create table if not exists public.invite_codes (
  id bigserial primary key,
  code varchar(20) not null unique,
  description text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 3. invite_codes RLS 활성화
alter table public.invite_codes enable row level security;

-- 4. invite_codes RLS 정책 (누구나 조회 가능 - 코드 검증용)
drop policy if exists "invite_codes_select_all" on public.invite_codes;
create policy "invite_codes_select_all" on public.invite_codes
  for select using (true);

-- 관리자만 삽입/수정/삭제 가능
drop policy if exists "invite_codes_admin_write" on public.invite_codes;
create policy "invite_codes_admin_write" on public.invite_codes
  for all using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );

-- 5. 초기 초대 코드 삽입
insert into public.invite_codes (code, description, is_active) values
  ('CLUB2024', '2024년 동아리 기본 코드', true),
  ('HANBOM25', '한봄 동아리 2025년 코드', true),
  ('MEMBER01', '일반 부원 초대 코드', true)
on conflict (code) do nothing;

select 'Grade and invite codes added successfully' as result;
