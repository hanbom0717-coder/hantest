import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export interface AssignmentSubmission {
  id: string;
  assignment_id: string;
  club_id: string;
  student_id: string;
  student_name: string;
  content: string;
  file_urls: string[] | null;
  submitted_at: string;
  feedback: string | null;
  grade: number | null;
}

export function useAssignmentSubmissions(assignmentId: string) {
  const [submissions, setSubmissions] = useState<AssignmentSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!assignmentId) return;
    fetchSubmissions();
  }, [assignmentId]);

  async function fetchSubmissions() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('assignment_submissions')
        .select('*')
        .eq('assignment_id', assignmentId)
        .order('submitted_at', { ascending: false });

      if (error) throw error;
      setSubmissions(data || []);
    } catch (err) {
      console.error('제출 조회 실패:', err);
      toast.error('제출 내역을 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }

  async function submitAssignment(data: Omit<AssignmentSubmission, 'id' | 'submitted_at'>) {
    try {
      const { data: newSubmission, error } = await supabase
        .from('assignment_submissions')
        .insert([data])
        .select()
        .single();

      if (error) throw error;
      setSubmissions(prev => [newSubmission, ...prev]);
      toast.success('과제가 제출되었습니다.');
      return newSubmission;
    } catch (err) {
      console.error('과제 제출 실패:', err);
      toast.error('과제 제출에 실패했습니다.');
      throw err;
    }
  }

  async function updateFeedback(id: string, feedback: string, grade?: number) {
    try {
      const { data: updated, error } = await supabase
        .from('assignment_submissions')
        .update({ feedback, grade: grade ?? null })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      setSubmissions(prev => prev.map(s => s.id === id ? updated : s));
      toast.success('피드백이 저장되었습니다.');
      return updated;
    } catch (err) {
      console.error('피드백 저장 실패:', err);
      toast.error('피드백 저장에 실패했습니다.');
      throw err;
    }
  }

  return {
    submissions,
    loading,
    submitAssignment,
    updateFeedback,
    refresh: fetchSubmissions,
  };
}
