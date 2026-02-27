import { useState, useEffect, useCallback } from 'react';
import { supabase, type NoteCategory } from '@/lib/supabase';
import { CATEGORIES } from '@/lib/data';

interface NoteCountsType {
  all: number;
  [key: string]: number;
}

export function useNoteCounts() {
  const [counts, setCounts] = useState<NoteCountsType>({ all: 0 });
  const [loading, setLoading] = useState(true);

  const fetchCounts = useCallback(async () => {
    setLoading(true);
    try {
      // 모든 노트를 조회하여 카테고리별로 집계
      const { data, error } = await supabase
        .from('notes')
        .select('category', { count: 'exact' });

      if (error) throw error;

      // 카테고리별 개수 계산
      const newCounts: NoteCountsType = { all: data?.length || 0 };
      
      CATEGORIES.forEach(cat => {
        newCounts[cat] = (data || []).filter(n => n.category === cat).length;
      });

      setCounts(newCounts);
    } catch (err) {
      console.error('Failed to fetch note counts:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCounts();
  }, [fetchCounts]);

  // 실시간 구독
  useEffect(() => {
    const channel = supabase
      .channel('notes_count_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'notes' }, () => {
        fetchCounts();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [fetchCounts]);

  return { counts, loading, refetch: fetchCounts };
}
