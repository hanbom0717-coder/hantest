import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export interface AdminStats {
  totalNotes: number;
  totalUsers: number;
  totalAnnouncements: number;
  notesByCategory: Record<string, number>;
  recentNotes: any[];
  recentUsers: any[];
}

export function useAdminStats() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  async function fetchStats() {
    try {
      setLoading(true);

      // 전체 노트 수
      const { count: notesCount } = await supabase
        .from('notes')
        .select('*', { count: 'exact', head: true });

      // 전체 사용자 수
      const { count: usersCount } = await supabase
        .from('profiles')
        .select('*', { count: 'exact', head: true });

      // 전체 공지사항 수
      const { count: announcementsCount } = await supabase
        .from('announcements')
        .select('*', { count: 'exact', head: true });

      // 카테고리별 노트 수
      const { data: notesByCategory } = await supabase
        .from('notes')
        .select('category');

      const categoryCount: Record<string, number> = {};
      (notesByCategory || []).forEach(note => {
        categoryCount[note.category] = (categoryCount[note.category] || 0) + 1;
      });

      // 최근 노트
      const { data: recentNotes } = await supabase
        .from('notes')
        .select('id, title, author_name, created_at, category')
        .order('created_at', { ascending: false })
        .limit(5);

      // 최근 사용자
      const { data: recentUsers } = await supabase
        .from('profiles')
        .select('id, name, email, created_at, is_admin')
        .order('created_at', { ascending: false })
        .limit(5);

      setStats({
        totalNotes: notesCount || 0,
        totalUsers: usersCount || 0,
        totalAnnouncements: announcementsCount || 0,
        notesByCategory: categoryCount,
        recentNotes: recentNotes || [],
        recentUsers: recentUsers || [],
      });
    } catch (err) {
      console.error('통계 조회 실패:', err);
      toast.error('통계를 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }

  return { stats, loading, refetch: fetchStats };
}
