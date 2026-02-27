export type { NoteCategory } from './dbTypes';
export type { Note } from './dbTypes';

export interface Club {
  id: string;
  name: string;
  description: string;
  emoji: string;
  memberCount: number;
  color: string;
}

export const CATEGORY_META: Record<string, { color: string; bg: string; dot: string }> = {
  '공지사항': { color: 'text-red-600',    bg: 'bg-red-50',    dot: 'bg-red-500' },
  '과제':     { color: 'text-blue-600',   bg: 'bg-blue-50',   dot: 'bg-blue-500' },
  '활동일지': { color: 'text-green-700',  bg: 'bg-green-50',  dot: 'bg-green-500' },
  '자료실':   { color: 'text-purple-600', bg: 'bg-purple-50', dot: 'bg-purple-500' },
  '자유게시판':{ color: 'text-orange-600', bg: 'bg-orange-50', dot: 'bg-orange-400' },
};

export const CLUBS: Club[] = [
  { id: 'c1', name: '클라우드',      description: '클라우드 기술과 인프라를 배우는 동아리',    emoji: '☁️', memberCount: 18, color: 'bg-cyan-100' },
  { id: 'c2', name: '사이버보안',    description: '보안 기술과 해킹 방어를 배우는 동아리',      emoji: '🔒', memberCount: 12, color: 'bg-red-100' },
  { id: 'c3', name: '코딩클럽',      description: '함께 만들고 배우는 개발 동아리',            emoji: '💻', memberCount: 24, color: 'bg-blue-100' },
];

export const CATEGORIES: string[] = ['공지사항', '과제', '활동일지', '자료실', '자유게시판'];

export function formatDate(dateStr: string | Date): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  return date.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' });
}

export function formatDateShort(dateStr: string | Date): string {
  const date = typeof dateStr === 'string' ? new Date(dateStr) : dateStr;
  return date.toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
}
