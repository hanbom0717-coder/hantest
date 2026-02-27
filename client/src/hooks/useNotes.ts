import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase, type Note, type NoteCategory, type InsertNote, type UpdateNote } from '@/lib/supabase';
import { toast } from 'sonner';

interface UseNotesOptions {
  category?: NoteCategory | 'all';
  search?: string;
  sortOrder?: 'newest' | 'oldest';
}

export function useNotes(options: UseNotesOptions = {}) {
  const { category = 'all', search = '', sortOrder = 'newest' } = options;
  const [notes, setNotes] = useState<Note[]>([]);
  const [loading, setLoading] = useState(true);
  const subscriptionRef = useRef<any>(null);

  const fetchNotes = useCallback(async () => {
    setLoading(true);
    try {
      let query = supabase
        .from('notes')
        .select('*')
        .order('pinned', { ascending: false })
        .order('created_at', { ascending: sortOrder === 'oldest' });

      if (category !== 'all') {
        query = query.eq('category', category);
      }

      if (search.trim()) {
        query = query.or(
          `title.ilike.%${search}%,content.ilike.%${search}%,author_name.ilike.%${search}%,tags.ilike.%${search}%`
        );
      }

      const { data, error } = await query;
      if (error) throw error;
      setNotes(data as Note[]);
    } catch (err) {
      console.error('Failed to fetch notes:', err);
    } finally {
      setLoading(false);
    }
  }, [category, search, sortOrder]);

  useEffect(() => {
    fetchNotes();
  }, [fetchNotes]);

  // 실시간 구독 최적화
  useEffect(() => {
    // 기존 구독 정리
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
    }

    // 새로운 구독 설정
    const channel = supabase
      .channel('notes_realtime', {
        config: {
          broadcast: { self: true },
        },
      })
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'notes' },
        (payload) => {
          const newNote = payload.new as Note;
          setNotes(prev => {
            // 중복 방지
            if (prev.some(n => n.id === newNote.id)) {
              return prev;
            }
            // 필터 조건 확인 후 추가
            const matchesCategory = category === 'all' || newNote.category === category;
            const matchesSearch = !search.trim() || 
              newNote.title.toLowerCase().includes(search.toLowerCase()) ||
              newNote.content.toLowerCase().includes(search.toLowerCase()) ||
              (newNote.author_name?.toLowerCase().includes(search.toLowerCase())) ||
              (newNote.tags?.toLowerCase().includes(search.toLowerCase()));
            
            if (matchesCategory && matchesSearch) {
              return [newNote, ...prev];
            }
            return prev;
          });
        }
      )
      .on(
        'postgres_changes',
        { event: 'UPDATE', schema: 'public', table: 'notes' },
        (payload) => {
          const updatedNote = payload.new as Note;
          setNotes(prev =>
            prev.map(n => (n.id === updatedNote.id ? updatedNote : n))
          );
        }
      )
      .on(
        'postgres_changes',
        { event: 'DELETE', schema: 'public', table: 'notes' },
        (payload) => {
          const deletedId = payload.old.id;
          setNotes(prev => prev.filter(n => n.id !== deletedId));
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('노트 실시간 구독 활성화');
        }
      });

    subscriptionRef.current = channel;

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
      }
    };
  }, [category, search]);

  async function createNote(data: InsertNote): Promise<Note | null> {
    const { data: created, error } = await supabase
      .from('notes')
      .insert(data)
      .select()
      .single();
    if (error) {
      console.error('노트 작성 실패:', error);
      toast.error('노트 작성에 실패했습니다.');
      return null;
    }
    toast.success('노트가 저장되었습니다.');
    return created as Note;
  }

  async function updateNote(id: number, data: UpdateNote): Promise<boolean> {
    const { error } = await supabase
      .from('notes')
      .update(data)
      .eq('id', id);
    if (error) {
      console.error('노트 수정 실패:', error);
      toast.error('노트 수정에 실패했습니다.');
      return false;
    }
    toast.success('노트가 수정되었습니다.');
    return true;
  }

  async function deleteNote(id: number): Promise<boolean> {
    const { error } = await supabase
      .from('notes')
      .delete()
      .eq('id', id);
    if (error) {
      console.error('노트 삭제 실패:', error);
      toast.error('노트 삭제에 실패했습니다.');
      return false;
    }
    toast.success('노트가 삭제되었습니다.');
    return true;
  }

  return { notes, loading, refetch: fetchNotes, createNote, updateNote, deleteNote };
}
