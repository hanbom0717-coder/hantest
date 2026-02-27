import { useState } from 'react';
import { ChevronDown, ChevronUp, Download } from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { useAssignmentSubmissionsList } from '@/hooks/useAssignmentSubmissionsList';

interface SubmissionManagementTabProps {
  clubId: string;
}

export default function SubmissionManagementTab({ clubId }: SubmissionManagementTabProps) {
  const { profile } = useSupabaseAuth();
  const { submissions, loading } = useAssignmentSubmissionsList(clubId);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [feedbackData, setFeedbackData] = useState<Record<string, { feedback: string; grade: number | null }>>({});
  const { updateFeedback } = useAssignmentSubmissionsList(clubId);

  // 관리자만 접근 가능
  if (!profile?.is_admin) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-500">
        <p>관리자만 접근할 수 있습니다.</p>
      </div>
    );
  }

  const handleSaveFeedback = async (submissionId: string) => {
    const data = feedbackData[submissionId];
    if (!data) return;

    try {
      await updateFeedback(submissionId, data.feedback, data.grade);
      setFeedbackData(prev => {
        const newData = { ...prev };
        delete newData[submissionId];
        return newData;
      });
    } catch (err) {
      console.error('피드백 저장 실패:', err);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-400">
        로딩 중...
      </div>
    );
  }

  if (submissions.length === 0) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-400">
        제출된 과제가 없습니다.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="text-sm text-gray-600 mb-4">
        총 {submissions.length}개의 제출이 있습니다.
      </div>

      {submissions.map((submission) => (
        <div key={submission.id} className="border border-gray-200 rounded-lg overflow-hidden">
          {/* Header */}
          <button
            onClick={() => setExpandedId(expandedId === submission.id ? null : submission.id)}
            className="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition-colors"
          >
            <div className="flex-1 text-left">
              <div className="flex items-center gap-3">
                <div>
                  <p className="font-semibold text-gray-900">{submission.student_name}</p>
                  <p className="text-sm text-gray-600">{submission.assignment_title}</p>
                </div>
              </div>
              <div className="mt-1 flex items-center gap-4 text-xs text-gray-500">
                <span>제출: {new Date(submission.submitted_at).toLocaleString('ko-KR')}</span>
                {submission.grade !== null && (
                  <span className="font-semibold text-indigo-600">점수: {submission.grade}점</span>
                )}
              </div>
            </div>
            {expandedId === submission.id ? (
              <ChevronUp size={20} className="text-gray-400" />
            ) : (
              <ChevronDown size={20} className="text-gray-400" />
            )}
          </button>

          {/* Content */}
          {expandedId === submission.id && (
            <div className="border-t border-gray-200 p-4 bg-gray-50 space-y-4">
              {/* Submission Content */}
              <div>
                <h4 className="font-semibold text-sm text-gray-900 mb-2">제출 내용</h4>
                <p className="text-sm text-gray-700 whitespace-pre-wrap bg-white p-3 rounded border border-gray-200">
                  {submission.content}
                </p>
              </div>

              {/* Files */}
              {submission.file_urls && submission.file_urls.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm text-gray-900 mb-2">첨부 파일</h4>
                  <div className="space-y-1">
                    {submission.file_urls.map((url, idx) => (
                      <a
                        key={idx}
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-indigo-600 hover:text-indigo-700"
                      >
                        <Download size={14} />
                        파일 {idx + 1} 다운로드
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {/* Feedback Form */}
              <div className="border-t pt-4">
                <h4 className="font-semibold text-sm text-gray-900 mb-3">피드백</h4>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      점수 (0-100)
                    </label>
                    <input
                      type="number"
                      min="0"
                      max="100"
                      value={feedbackData[submission.id]?.grade ?? submission.grade ?? ''}
                      onChange={(e) =>
                        setFeedbackData(prev => ({
                          ...prev,
                          [submission.id]: {
                            ...prev[submission.id],
                            grade: e.target.value ? parseInt(e.target.value) : null,
                          },
                        }))
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="점수를 입력하세요"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 mb-1">
                      피드백
                    </label>
                    <textarea
                      value={feedbackData[submission.id]?.feedback ?? submission.feedback ?? ''}
                      onChange={(e) =>
                        setFeedbackData(prev => ({
                          ...prev,
                          [submission.id]: {
                            ...prev[submission.id],
                            feedback: e.target.value,
                          },
                        }))
                      }
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="피드백을 입력하세요"
                    />
                  </div>

                  <button
                    onClick={() => handleSaveFeedback(submission.id)}
                    className="w-full px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                  >
                    피드백 저장
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
