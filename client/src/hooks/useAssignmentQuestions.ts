import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { AssignmentQuestion, AssignmentAnswer } from '@/lib/dbTypes';
import { toast } from 'sonner';

export function useAssignmentQuestions(assignmentId: string) {
  const [questions, setQuestions] = useState<AssignmentQuestion[]>([]);
  const [answers, setAnswers] = useState<Record<string, AssignmentAnswer[]>>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!assignmentId) return;
    fetchQuestions();
  }, [assignmentId]);

  async function fetchQuestions() {
    try {
      setLoading(true);
      const { data: questionsData, error: questionsError } = await supabase
        .from('assignment_questions')
        .select('*')
        .eq('assignment_id', assignmentId)
        .order('created_at', { ascending: false });

      if (questionsError) throw questionsError;
      setQuestions(questionsData || []);

      // 각 질문에 대한 답변 조회
      if (questionsData && questionsData.length > 0) {
        const questionIds = questionsData.map(q => q.id);
        const { data: answersData, error: answersError } = await supabase
          .from('assignment_answers')
          .select('*')
          .in('question_id', questionIds)
          .order('created_at', { ascending: true });

        if (answersError) throw answersError;

        // 질문별로 답변 그룹화
        const answersMap: Record<string, AssignmentAnswer[]> = {};
        answersData?.forEach(answer => {
          if (!answersMap[answer.question_id]) {
            answersMap[answer.question_id] = [];
          }
          answersMap[answer.question_id].push(answer);
        });
        setAnswers(answersMap);
      }
    } catch (err) {
      console.error('질문 조회 실패:', err);
      toast.error('질문을 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }

  async function addQuestion(content: string, userName: string, userId: string, clubId: string) {
    try {
      const { data, error } = await supabase
        .from('assignment_questions')
        .insert([{
          assignment_id: assignmentId,
          club_id: clubId,
          user_id: userId,
          user_name: userName,
          content,
        }])
        .select()
        .single();

      if (error) throw error;
      setQuestions(prev => [data, ...prev]);
      toast.success('질문이 등록되었습니다.');
      return data;
    } catch (err) {
      console.error('질문 등록 실패:', err);
      toast.error('질문 등록에 실패했습니다.');
      throw err;
    }
  }

  async function addAnswer(questionId: string, content: string, userName: string, userId: string) {
    try {
      const { data, error } = await supabase
        .from('assignment_answers')
        .insert([{
          question_id: questionId,
          user_id: userId,
          user_name: userName,
          content,
        }])
        .select()
        .single();

      if (error) throw error;

      // 답변 추가
      setAnswers(prev => ({
        ...prev,
        [questionId]: [...(prev[questionId] || []), data],
      }));
      toast.success('답변이 등록되었습니다.');
      return data;
    } catch (err) {
      console.error('답변 등록 실패:', err);
      toast.error('답변 등록에 실패했습니다.');
      throw err;
    }
  }

  return {
    questions,
    answers,
    loading,
    addQuestion,
    addAnswer,
    refresh: fetchQuestions,
  };
}
