-- club_chats 테이블에 file_urls 컬럼 추가
ALTER TABLE public.club_chats 
ADD COLUMN IF NOT EXISTS file_urls TEXT[] DEFAULT NULL;

-- Realtime 활성화 (이미 활성화되어 있을 수 있지만 명시적으로 실행)
-- 먼저 기존 publication에서 테이블 제거 후 다시 추가하거나, 전체 복제 설정 확인
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' AND tablename = 'club_chats'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.club_chats;
  END IF;
END $$;
