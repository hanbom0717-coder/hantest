// Supabase DB 타입 (snake_case)
export type NoteCategory = "공지사항" | "과제" | "활동일지" | "자료실" | "자유게시판";

export interface Note {
  id: number;
  title: string;
  content: string;
  category: NoteCategory;
  author_id: string | null;
  author_name: string | null;
  pinned: boolean;
  tags: string | null;
  created_at: string;
  updated_at: string;
  file_urls?: string[] | null;
}

export interface Profile {
  id: string;
  email: string;
  name: string | null;
  is_admin: boolean;
  created_at: string;
}

export interface Announcement {
  id: string;
  created_at: string;
  title: string;
  content: string;
  author_id: string;
  author_name: string;
  is_active: boolean;
  starts_at: string | null;
  ends_at: string | null;
}

export interface ClubMember {
  profile_id: string;
  club_id: string;
  is_leader: boolean;
}

export interface ClubChat {
  id: string;
  created_at: string;
  club_id: string;
  sender_id: string;
  sender_name: string;
  message: string;
  file_urls?: string[] | null;
}

export interface ClubAssignment {
  id: string;
  created_at: string;
  club_id: string;
  category: string;
  title: string;
  description: string | null;
  due_date: string | null;
  author_id: string;
  author_name: string;
  file_urls: string[] | null;
}

export interface AssignmentQuestion {
  id: string;
  assignment_id: string;
  club_id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: string;
}

export interface AssignmentAnswer {
  id: string;
  question_id: string;
  user_id: string;
  user_name: string;
  content: string;
  created_at: string;
}
