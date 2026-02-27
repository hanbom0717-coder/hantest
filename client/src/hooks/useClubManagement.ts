import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface Club {
  id: string;
  name: string;
  description: string;
  emoji: string;
  member_count: number;
  created_at: string;
}

export function useClubManagement() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchClubs();
  }, []);

  async function fetchClubs() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('clubs')
        .select('*')
        .order('created_at', { ascending: true });

      if (error) throw error;
      setClubs(data || []);
    } catch (err) {
      console.error('동아리 조회 실패:', err);
    } finally {
      setLoading(false);
    }
  }

  async function updateClub(clubId: string, updates: Partial<Club>) {
    try {
      const { error } = await supabase
        .from('clubs')
        .update(updates)
        .eq('id', clubId);

      if (error) throw error;
      
      // 로컬 상태 업데이트
      setClubs(clubs.map(c => c.id === clubId ? { ...c, ...updates } : c));
      return true;
    } catch (err) {
      console.error('동아리 수정 실패:', err);
      return false;
    }
  }

  async function createClub(clubData: Omit<Club, 'id' | 'created_at'>) {
    try {
      const { data, error } = await supabase
        .from('clubs')
        .insert([clubData])
        .select()
        .single();

      if (error) throw error;
      
      setClubs([...clubs, data]);
      return data;
    } catch (err) {
      console.error('동아리 생성 실패:', err);
      return null;
    }
  }

  async function deleteClub(clubId: string) {
    try {
      const { error } = await supabase
        .from('clubs')
        .delete()
        .eq('id', clubId);

      if (error) throw error;
      
      setClubs(clubs.filter(c => c.id !== clubId));
      return true;
    } catch (err) {
      console.error('동아리 삭제 실패:', err);
      return false;
    }
  }

  return { clubs, loading, updateClub, createClub, deleteClub, refetch: fetchClubs };
}
