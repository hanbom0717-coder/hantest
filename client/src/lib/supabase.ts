import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type NoteCategory = '공지사항' | '회의록' | '활동일지' | '자료실' | '자유게시판';

export type Grade = '1학년' | '2학년' | '3학년';

export interface Profile {
  id: string;
  name: string | null;
  email: string | null;
  role: 'user' | 'admin';
  grade: Grade | null;
  created_at: string;
  updated_at: string;
}

export interface Note {
  id: number;
  title: string;
  content: string;
  category: NoteCategory;
  author_id: string | null;
  author_name: string | null;
  tags: string | null;
  pinned: boolean;
  created_at: string;
  updated_at: string;
}

export type InsertNote = Omit<Note, 'id' | 'created_at' | 'updated_at'>;
export type UpdateNote = Partial<Omit<Note, 'id' | 'author_id' | 'created_at' | 'updated_at'>>;
