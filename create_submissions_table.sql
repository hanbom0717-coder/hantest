CREATE TABLE public.assignment_submissions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  assignment_id UUID NOT NULL REFERENCES public.club_assignments(id) ON DELETE CASCADE,
  club_id TEXT NOT NULL,
  student_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  content TEXT NOT NULL,
  file_urls TEXT[],
  submitted_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  feedback TEXT,
  grade INTEGER,
  UNIQUE(assignment_id, student_id)
);

ALTER TABLE public.assignment_submissions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Club members can view submissions" ON public.assignment_submissions
  FOR SELECT USING (auth.uid() IN (SELECT profile_id FROM public.club_members WHERE club_id = assignment_submissions.club_id));

CREATE POLICY "Students can insert their own submissions" ON public.assignment_submissions
  FOR INSERT WITH CHECK (auth.uid() = student_id AND auth.uid() IN (SELECT profile_id FROM public.club_members WHERE club_id = assignment_submissions.club_id));

CREATE POLICY "Admins and club leaders can update submissions" ON public.assignment_submissions
  FOR UPDATE USING (auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = TRUE) OR auth.uid() IN (SELECT profile_id FROM public.club_members WHERE club_id = assignment_submissions.club_id AND is_leader = TRUE));
