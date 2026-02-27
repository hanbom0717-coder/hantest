-- 과제 질문 테이블
CREATE TABLE IF NOT EXISTS public.assignment_questions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID NOT NULL REFERENCES public.club_assignments(id) ON DELETE CASCADE,
  club_id TEXT NOT NULL,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- 과제 답변 테이블
CREATE TABLE IF NOT EXISTS public.assignment_answers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  question_id UUID NOT NULL REFERENCES public.assignment_questions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  user_name TEXT NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- RLS 설정
ALTER TABLE public.assignment_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assignment_answers ENABLE ROW LEVEL SECURITY;

-- 질문 정책: 모든 로그인한 사용자가 읽고, 본인 것만 작성 가능
CREATE POLICY "Anyone can view assignment questions" ON public.assignment_questions
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Users can insert their own questions" ON public.assignment_questions
  FOR INSERT WITH CHECK (auth.uid() = user_id);

-- 답변 정책: 모든 로그인한 사용자가 읽고, 모든 로그인한 사용자가 작성 가능 (또는 관리자만)
CREATE POLICY "Anyone can view assignment answers" ON public.assignment_answers
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Authenticated users can insert answers" ON public.assignment_answers
  FOR INSERT WITH CHECK (auth.role() = 'authenticated');
