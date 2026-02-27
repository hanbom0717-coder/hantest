ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS is_admin BOOLEAN DEFAULT FALSE;

CREATE TABLE public.club_members (
  profile_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  club_id TEXT NOT NULL,
  is_leader BOOLEAN DEFAULT FALSE,
  PRIMARY KEY (profile_id, club_id)
);

ALTER TABLE public.club_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view club members" ON public.club_members
  FOR SELECT USING (auth.role() = 'authenticated');

CREATE POLICY "Admins can manage club members" ON public.club_members
  FOR ALL USING (auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = TRUE));

-- announcements 테이블: 메인 페이지 공지사항
CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  starts_at TIMESTAMP WITH TIME ZONE,
  ends_at TIMESTAMP WITH TIME ZONE
);

ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can create announcements" ON public.announcements
  FOR INSERT WITH CHECK (auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = TRUE));

CREATE POLICY "Admins can update announcements" ON public.announcements
  FOR UPDATE USING (auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = TRUE));

CREATE POLICY "Admins can delete announcements" ON public.announcements
  FOR DELETE USING (auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = TRUE));

CREATE POLICY "All users can view active announcements" ON public.announcements
  FOR SELECT USING (is_active = TRUE AND (starts_at IS NULL OR starts_at <= now()) AND (ends_at IS NULL OR ends_at >= now()));

-- club_chats 테이블: 동아리별 채팅
CREATE TABLE public.club_chats (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  club_id TEXT NOT NULL,
  sender_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  sender_name TEXT NOT NULL,
  message TEXT NOT NULL
);

ALTER TABLE public.club_chats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Club members can insert chat messages" ON public.club_chats
  FOR INSERT WITH CHECK (auth.uid() IN (SELECT profile_id FROM public.club_members WHERE club_id = club_chats.club_id));

CREATE POLICY "Club members can view chat messages" ON public.club_chats
  FOR SELECT USING (auth.uid() IN (SELECT profile_id FROM public.club_members WHERE club_id = club_chats.club_id));

-- club_assignments 테이블: 동아리별 과제
CREATE TABLE public.club_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  club_id TEXT NOT NULL,
  category TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  due_date TIMESTAMP WITH TIME ZONE,
  author_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE,
  author_name TEXT NOT NULL,
  file_urls TEXT[]
);

ALTER TABLE public.club_assignments ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Club members can view assignments" ON public.club_assignments
  FOR SELECT USING (auth.uid() IN (SELECT profile_id FROM public.club_members WHERE club_id = club_assignments.club_id));

CREATE POLICY "Admins and assignment authors can update assignments" ON public.club_assignments
  FOR UPDATE USING (auth.uid() = author_id OR auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = TRUE));

CREATE POLICY "Admins and assignment authors can delete assignments" ON public.club_assignments
  FOR DELETE USING (auth.uid() = author_id OR auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = TRUE));

CREATE POLICY "Admins and club leaders can create assignments" ON public.club_assignments
  FOR INSERT WITH CHECK (auth.uid() IN (SELECT id FROM public.profiles WHERE is_admin = TRUE) OR auth.uid() IN (SELECT profile_id FROM public.club_members WHERE club_id = club_assignments.club_id AND is_leader = TRUE));
