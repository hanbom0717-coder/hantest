import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export interface SubmissionWithDetails {
  id: string;
  assignment_id: string;
  student_id: string;
  student_name: string;
  content: string;
  file_urls: string[] | null;
  submitted_at: string;
  feedback: string | null;
  grade: number | null;
  assignment_title?: string;
}

export function useAssignmentSubmissionsList(clubId: string) {
  const [submissions, setSubmissions] = useState<SubmissionWithDetails[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!clubId) return;
    fetchSubmissions();
  }, [clubId]);

  async function fetchSubmissions() {
    try {
      setLoading(true);
      // 과제 제출 조회
      const { data: submissionsData, error: submissionsError } = await supabase
        .from('assignment_submissions')
        .select('*')
        .eq('club_id', clubId)
        .order('submitted_at', { ascending: false });

      if (submissionsError) throw submissionsError;

      // 각 제출에 대한 과제 정보 조회
      if (submissionsData && submissionsData.length > 0) {
        const assignmentIds = [...new Set(submissionsData.map(s => s.assignment_id))];
        const { data: assignmentsData, error: assignmentsError } = await supabase
          .from('club_assignments')
          .select('id, title')
          .in('id', assignmentIds);

        if (assignmentsError) throw assignmentsError;

        // 과제 정보 매핑
        const assignmentMap = new Map(assignmentsData?.map(a => [a.id, a.title]) || []);
        const enrichedSubmissions = submissionsData.map(s => ({
          ...s,
          assignment_title: assignmentMap.get(s.assignment_id) || '알 수 없음',
        }));

        setSubmissions(enrichedSubmissions);
      } else {
        setSubmissions([]);
      }
    } catch (err) {
      console.error('제출 현황 조회 실패:', err);
      toast.error('제출 현황을 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }

  async function updateFeedback(
    submissionId: string,
    feedback: string,
    grade?: number
  ) {
    try {
      const { data: updated, error } = await supabase
        .from('assignment_submissions')
        .update({ feedback, grade: grade ?? null })
        .eq('id', submissionId)
        .select()
        .single();

      if (error) throw error;

      // 로컬 상태 업데이트
      setSubmissions(prev =>
        prev.map(s =>
          s.id === submissionId
            ? { ...s, feedback: updated.feedback, grade: updated.grade }
            : s
        )
      );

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
    updateFeedback,
    refresh: fetchSubmissions,
  };
}
