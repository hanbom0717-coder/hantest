import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { ClubAssignment } from '@/lib/dbTypes';
import { toast } from 'sonner';

export function useClubAssignments(clubId: string) {
  const [assignments, setAssignments] = useState<ClubAssignment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!clubId) return;
    fetchAssignments();
  }, [clubId]);

  async function fetchAssignments() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('club_assignments')
        .select('*')
        .eq('club_id', clubId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setAssignments(data || []);
    } catch (err) {
      console.error('과제 조회 실패:', err);
      toast.error('과제를 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }

  async function createAssignment(data: Omit<ClubAssignment, 'id' | 'created_at'>) {
    try {
      const { data: newAssignment, error } = await supabase
        .from('club_assignments')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      setAssignments(prev => [newAssignment, ...prev]);
      toast.success('과제가 작성되었습니다.');
      return newAssignment;
    } catch (err) {
      console.error('과제 작성 실패:', err);
      if (err instanceof Error) {
        console.error('에러 메시지:', err.message);
      }
      toast.error('과제 작성에 실패했습니다.');
      throw err;
    }
  }

  async function updateAssignment(id: string, updates: Partial<ClubAssignment>) {
    try {
      const { data: updated, error } = await supabase
        .from('club_assignments')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setAssignments(prev => prev.map(a => a.id === id ? updated : a));
      toast.success('과제가 수정되었습니다.');
      return updated;
    } catch (err) {
      console.error('과제 수정 실패:', err);
      toast.error('과제 수정에 실패했습니다.');
      throw err;
    }
  }

  async function deleteAssignment(id: string) {
    try {
      const { error } = await supabase
        .from('club_assignments')
        .delete()
        .eq('id', id);

      if (error) throw error;
      setAssignments(prev => prev.filter(a => a.id !== id));
      toast.success('과제가 삭제되었습니다.');
    } catch (err) {
      console.error('과제 삭제 실패:', err);
      toast.error('과제 삭제에 실패했습니다.');
      throw err;
    }
  }

  return {
    assignments,
    loading,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    refresh: fetchAssignments,
  };
}
