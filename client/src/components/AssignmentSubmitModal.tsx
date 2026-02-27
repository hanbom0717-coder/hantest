import { useState } from 'react';
import { X, Upload } from 'lucide-react';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { useAssignmentSubmissions } from '@/hooks/useAssignmentSubmissions';
import { ClubAssignment } from '@/lib/dbTypes';
import { toast } from 'sonner';

interface AssignmentSubmitModalProps {
  assignment: ClubAssignment | null;
  onClose: () => void;
  onSubmit?: () => void;
}

export default function AssignmentSubmitModal({
  assignment,
  onClose,
  onSubmit,
}: AssignmentSubmitModalProps) {
  const { user, profile } = useSupabaseAuth();
  const { submitAssignment } = useAssignmentSubmissions(assignment?.id || '');
  const [content, setContent] = useState('');
  const [files, setFiles] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  if (!assignment) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setFiles(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    if (!content.trim()) {
      toast.error('제출 내용을 입력해주세요.');
      return;
    }

    try {
      setSubmitting(true);

      // 파일 업로드 처리
      let fileUrls: string[] = [];
      if (files.length > 0) {
        const { supabase } = await import('@/lib/supabase');
        for (const file of files) {
          const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.name}`;
          const { data: uploadData, error } = await supabase.storage
            .from('assignment-submissions')
            .upload(`${user.id}/${fileName}`, file);

          if (!error && uploadData) {
            const { data: { publicUrl } } = supabase.storage
              .from('assignment-submissions')
              .getPublicUrl(`${user.id}/${fileName}`);
            fileUrls.push(publicUrl);
          }
        }
      }

      await submitAssignment({
        assignment_id: assignment.id as any,
        club_id: assignment.club_id,
        student_id: user.id,
        student_name: profile.name || user.email?.split('@')[0] || '익명',
        content: content.trim(),
        file_urls: fileUrls.length > 0 ? fileUrls : null,
      });

      setContent('');
      setFiles([]);
      onSubmit?.();
      onClose();
    } catch (err) {
      console.error('과제 제출 실패:', err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 sticky top-0 bg-white">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{assignment.title} 제출</h2>
            <p className="text-sm text-gray-500 mt-1">
              {assignment.category} • {new Date(assignment.created_at).toLocaleDateString('ko-KR')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {assignment.description && (
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
              <p className="text-sm text-gray-600">{assignment.description}</p>
            </div>
          )}

          {assignment.due_date && (
            <div className="text-sm text-gray-600">
              <span className="font-medium">마감일:</span>{' '}
              {new Date(assignment.due_date).toLocaleDateString('ko-KR')}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              제출 내용
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="과제 내용을 입력하세요..."
              rows={6}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={submitting}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              파일 첨부 (선택)
            </label>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors">
                <Upload size={16} className="text-gray-600" />
                <span className="text-sm text-gray-700">파일 선택</span>
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={submitting}
                />
              </label>
              {files.length > 0 && (
                <span className="text-sm text-gray-600">{files.length}개 파일 선택됨</span>
              )}
            </div>
            {files.length > 0 && (
              <div className="mt-2 space-y-1">
                {files.map((file, idx) => (
                  <div key={idx} className="text-xs text-gray-600">
                    📄 {file.name}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actions */}
          <div className="flex gap-2 pt-4 border-t border-gray-200">
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 transition-colors font-medium"
            >
              {submitting ? '제출 중...' : '제출'}
            </button>
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 disabled:bg-gray-100 transition-colors font-medium"
            >
              취소
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
