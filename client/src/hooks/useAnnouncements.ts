import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Announcement } from '@/lib/dbTypes';
import { toast } from 'sonner';

export function useAnnouncements() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  async function fetchAnnouncements() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAnnouncements(data || []);
    } catch (err) {
      console.error('공지사항 조회 실패:', err);
      toast.error('공지사항을 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }

  async function createAnnouncement(data: Omit<Announcement, 'id' | 'created_at'>) {
    try {
      const { data: newAnnouncement, error } = await supabase
        .from('announcements')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      setAnnouncements(prev => [newAnnouncement, ...prev]);
      toast.success('공지사항이 작성되었습니다.');
      return newAnnouncement;
    } catch (err) {
      console.error('공지사항 작성 실패:', err);
      toast.error('공지사항 작성에 실패했습니다.');
      throw err;
    }
  }

  async function updateAnnouncement(id: string, updates: Partial<Announcement>) {
    try {
      const { data: updated, error } = await supabase
        .from('announcements')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setAnnouncements(prev => prev.map(a => a.id === id ? updated : a));
      toast.success('공지사항이 수정되었습니다.');
      return updated;
    } catch (err) {
      console.error('공지사항 수정 실패:', err);
      toast.error('공지사항 수정에 실패했습니다.');
      throw err;
    }
  }

  async function deleteAnnouncement(id: string) {
    try {
      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setAnnouncements(prev => prev.filter(a => a.id !== id));
      toast.success('공지사항이 삭제되었습니다.');
    } catch (err) {
      console.error('공지사항 삭제 실패:', err);
      toast.error('공지사항 삭제에 실패했습니다.');
      throw err;
    }
  }

  return {
    announcements,
    loading,
    createAnnouncement,
    updateAnnouncement,
    deleteAnnouncement,
    refresh: fetchAnnouncements,
  };
}
