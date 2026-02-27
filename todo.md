# Project TODO

- [x] 기본 홈페이지 레이아웃 (사이드바 + 노트 그리드)
- [x] 카테고리 필터링 (공지사항, 회의록, 활동일지, 자료실, 자유게시판)
- [x] 노트 카드 컴포넌트
- [x] 노트 상세 모달
- [x] 노트 작성 모달
- [x] 실시간 검색 기능
- [x] 풀스택 업그레이드 (tRPC + DB + Auth)
- [x] DB 스키마 (users, notes 테이블)
- [x] notes tRPC 라우터 (list, create, update, delete)
- [x] 로그인/로그아웃 UI (헤더 인증 버튼)
- [x] 노트 작성 - 로그인 필요 처리
- [x] 노트 삭제 - 작성자/관리자만 가능
- [x] 모바일 반응형 사이드바
- [x] vitest 테스트 작성

## 최종 완성 작업

- [x] Google OAuth 로그인 연동
- [x] 날짜 정렬 필터 (최신순/오래된순)
- [x] 태그 클릭 필터링
- [x] 노트 수정 기능 (작성자/관리자)
- [x] 노트 핀 고정 기능 (관리자)
- [x] 검색 + 카테고리 동시 필터링
- [x] UI 최종 완성도 향상

## Vercel + Supabase 마이그레이션

- [x] Supabase 자격증명 환경변수 설정
- [x] Supabase DB 스키마 SQL 작성 (profiles, notes, RLS)
- [x] Supabase JS 클라이언트 헬퍼 (supabase.ts)
- [x] useSupabaseAuth 훅 (Google OAuth)
- [x] useNotes 훅 (CRUD + 실시간)
- [x] AuthCallback 페이지 (/auth/callback)
- [x] LoginPage Supabase Auth 연동
- [x] Home.tsx Supabase 훅 연동
- [x] 컴포넌트 타입 snake_case 통일
- [x] vercel.json 설정
- [x] vite.vercel.config.ts 빌드 설정
- [x] build:vercel 스크립트 추가
- [x] Vercel 빌드 성공 확인
- [x] 전체 테스트 15개 통과

## 이메일/비밀번호 인증으로 교체

- [x] Google 로그인 제거
- [x] 이메일/비밀번호 로그인 UI 구현
- [x] 회원가입 UI 구현 (이름, 이메일, 비밀번호)
- [x] useSupabaseAuth 훅 이메일 인증으로 수정
- [x] 로그인/회원가입 탭 전환 UI
- [x] 에러 메시지 처리 (이메일 중복, 비밀번호 오류 등)

## 학년 선택 + 관리자 초대 코드 기능

- [x] profiles 테이블에 grade 컨럼 추가 (1~3학년)
- [x] invite_codes 테이블 생성 (코드, 사용 여부, 만료일)
- [x] 초기 초대 코드 데이터 삽입
- [x] 회원가입 폼에 학년 선택 드롭다운 추가
- [x] 회원가입 폼에 초대 코드 입력 필드 추가
- [x] 초대 코드 검증 로직 (Supabase 쿼리 기반)
- [x] 코드 오류 메시지 처리
