import { useState } from 'react';
import { X, Send, MessageCircle, Upload } from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { useAssignmentQuestions } from '@/hooks/useAssignmentQuestions';
import { ClubAssignment } from '@/lib/dbTypes';
import AssignmentSubmitModal from '@/components/AssignmentSubmitModal';
import { toast } from 'sonner';

interface AssignmentDetailModalProps {
  assignment: ClubAssignment | null;
  clubId: string;
  onClose: () => void;
}

export default function AssignmentDetailModal({
  assignment,
  clubId,
  onClose,
}: AssignmentDetailModalProps) {
  const { user, profile } = useSupabaseAuth();
  const { questions, answers, loading, addQuestion, addAnswer } = useAssignmentQuestions(
    assignment?.id || ''
  );
  const [questionContent, setQuestionContent] = useState('');
  const [answerContent, setAnswerContent] = useState<Record<string, string>>({});
  const [submittingQuestion, setSubmittingQuestion] = useState(false);
  const [submittingAnswers, setSubmittingAnswers] = useState<Record<string, boolean>>({});
  const [showSubmitModal, setShowSubmitModal] = useState(false);

  if (!assignment) return null;

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !questionContent.trim()) return;

    try {
      setSubmittingQuestion(true);
      await addQuestion(
        questionContent.trim(),
        profile.name || user.email?.split('@')[0] || '익명',
        user.id,
        clubId
      );
      setQuestionContent('');
    } catch (err) {
      console.error('질문 등록 실패:', err);
    } finally {
      setSubmittingQuestion(false);
    }
  };

  const handleAddAnswer = async (questionId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || !answerContent[questionId]?.trim()) return;

    try {
      setSubmittingAnswers(prev => ({ ...prev, [questionId]: true }));
      await addAnswer(
        questionId,
        answerContent[questionId].trim(),
        profile.name || user.email?.split('@')[0] || '익명',
        user.id
      );
      setAnswerContent(prev => ({ ...prev, [questionId]: '' }));
    } catch (err) {
      console.error('답변 등록 실패:', err);
    } finally {
      setSubmittingAnswers(prev => ({ ...prev, [questionId]: false }));
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{assignment.title}</h2>
            <p className="text-sm text-gray-500 mt-1">
              {assignment.category} • {new Date(assignment.created_at).toLocaleDateString('ko-KR')}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {assignment.category === '과제' && user && !profile?.is_admin && (
              <button
                onClick={() => setShowSubmitModal(true)}
                className="flex items-center gap-2 px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm"
              >
                <Upload size={16} />
                제출
              </button>
            )}
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Assignment Details */}
          {assignment.description && (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <h3 className="font-semibold text-gray-900 mb-2">과제 설명</h3>
              <p className="text-sm text-gray-600 whitespace-pre-wrap">{assignment.description}</p>
            </div>
          )}

          {assignment.due_date && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">마감일:</span>{' '}
              {new Date(assignment.due_date).toLocaleDateString('ko-KR')}
            </div>
          )}

          {/* Q&A Section */}
          <div className="border-t pt-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MessageCircle size={20} />
              질문 및 답변
            </h3>

            {!user ? (
              <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                로그인 후 질문을 작성할 수 있습니다.
              </div>
            ) : (
              /* Question Form */
              <form onSubmit={handleAddQuestion} className="mb-6 p-4 bg-gray-50 rounded-lg">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={questionContent}
                    onChange={(e) => setQuestionContent(e.target.value)}
                    placeholder="질문을 입력하세요..."
                    disabled={submittingQuestion}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
                  />
                  <button
                    type="submit"
                    disabled={!questionContent.trim() || submittingQuestion}
                    className="px-3 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 transition-colors flex items-center gap-1 text-sm"
                  >
                    <Send size={16} />
                    {submittingQuestion ? '등록 중...' : '질문'}
                  </button>
                </div>
              </form>
            )}

            {/* Questions List */}
            {loading ? (
              <div className="text-center py-8 text-gray-400">로딩 중...</div>
            ) : questions.length === 0 ? (
              <div className="text-center py-8 text-gray-400">아직 질문이 없습니다.</div>
            ) : (
              <div className="space-y-4">
                {questions.map((question) => (
                  <div key={question.id} className="p-4 border border-gray-200 rounded-lg">
                    {/* Question */}
                    <div className="mb-3">
                      <div className="flex items-start justify-between mb-1">
                        <p className="font-semibold text-gray-900">{question.user_name}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(question.created_at).toLocaleString('ko-KR')}
                        </p>
                      </div>
                      <p className="text-sm text-gray-700">{question.content}</p>
                    </div>

                    {/* Answers */}
                    {answers[question.id] && answers[question.id].length > 0 && (
                      <div className="ml-4 mb-3 space-y-2 border-l-2 border-indigo-200 pl-3">
                        {answers[question.id].map((answer) => (
                          <div key={answer.id} className="bg-indigo-50 p-2 rounded">
                            <div className="flex items-start justify-between mb-1">
                              <p className="text-xs font-semibold text-indigo-900">
                                {answer.user_name}
                              </p>
                              <p className="text-xs text-indigo-600">
                                {new Date(answer.created_at).toLocaleString('ko-KR')}
                              </p>
                            </div>
                            <p className="text-xs text-indigo-800">{answer.content}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Answer Form */}
                    {user && (
                      <form
                        onSubmit={(e) => handleAddAnswer(question.id, e)}
                        className="flex gap-2"
                      >
                        <input
                          type="text"
                          value={answerContent[question.id] || ''}
                          onChange={(e) =>
                            setAnswerContent(prev => ({
                              ...prev,
                              [question.id]: e.target.value,
                            }))
                          }
                          placeholder="답변을 입력하세요..."
                          disabled={submittingAnswers[question.id]}
                          className="flex-1 px-2 py-1 border border-gray-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-indigo-500 disabled:bg-gray-100"
                        />
                        <button
                          type="submit"
                          disabled={
                            !answerContent[question.id]?.trim() ||
                            submittingAnswers[question.id]
                          }
                          className="px-2 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700 disabled:bg-gray-300 transition-colors text-xs"
                        >
                          {submittingAnswers[question.id] ? '중...' : '답변'}
                        </button>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Submit Modal */}
      {showSubmitModal && (
        <AssignmentSubmitModal
          assignment={assignment}
          clubId={clubId}
          onClose={() => setShowSubmitModal(false)}
        />
      )}
    </div>
  );
}
