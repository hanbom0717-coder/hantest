import { useState } from 'react';
import { Plus, Trash2, Edit2, Calendar, Send, MessageSquare, CheckCircle } from 'lucide-react';
import { useClubAssignments } from '@/hooks/useClubAssignments';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { ClubAssignment } from '@/lib/dbTypes';
import AssignmentSubmitModal from '@/components/AssignmentSubmitModal';
import AssignmentDetailModal from '@/components/AssignmentDetailModal';
import SubmissionManagementTab from '@/components/SubmissionManagementTab';
import { toast } from 'sonner';

interface ClubAssignmentTabProps {
  clubId: string;
}

export default function ClubAssignmentTab({ clubId }: ClubAssignmentTabProps) {
  const { user, profile } = useSupabaseAuth();
  const { assignments, loading, createAssignment, updateAssignment, deleteAssignment } = useClubAssignments(clubId);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '과제',
    due_date: '',
  });
  const [selectedAssignment, setSelectedAssignment] = useState<ClubAssignment | null>(null);
  const [detailAssignment, setDetailAssignment] = useState<ClubAssignment | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'submissions'>('list');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    if (!formData.title.trim()) {
      toast.error('제목을 입력해주세요.');
      return;
    }

    try {
      if (editingId) {
        await updateAssignment(editingId, {
          title: formData.title,
          description: formData.description,
          category: formData.category,
          due_date: formData.due_date || null,
        } as Partial<ClubAssignment>);
        setEditingId(null);
      } else {
        await createAssignment({
          club_id: clubId,
          title: formData.title,
          description: formData.description,
          category: formData.category,
          due_date: formData.due_date || null,
          author_id: user.id,
          author_name: profile.name || user.email?.split('@')[0] || '익명',
          file_urls: null,
        });
      }
      setFormData({ title: '', description: '', category: '과제', due_date: '' });
      setShowForm(false);
    } catch (err) {
      console.error('과제 저장 실패:', err);
    }
  };

  const handleEdit = (assignment: ClubAssignment) => {
    setFormData({
      title: assignment.title,
      description: assignment.description || '',
      category: assignment.category,
      due_date: assignment.due_date ? assignment.due_date.split('T')[0] : '',
    });
    setEditingId(assignment.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setFormData({ title: '', description: '', category: '과제', due_date: '' });
    setEditingId(null);
    setShowForm(false);
  };

  const canEdit = profile?.is_admin || false;
  return (
    <div className="space-y-4">
      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-gray-200 justify-between items-center">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('list')}
            className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors ${
              activeTab === 'list'
                ? 'border-indigo-600 text-indigo-600'
                : 'border-transparent text-gray-600 hover:text-gray-900'
            }`}
          >
            과제 목록
          </button>
          {profile?.is_admin && (
            <button
              onClick={() => setActiveTab('submissions')}
              className={`px-4 py-2 font-medium text-sm border-b-2 transition-colors flex items-center gap-1 ${
                activeTab === 'submissions'
                  ? 'border-indigo-600 text-indigo-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <CheckCircle size={16} />
              제출 관리
            </button>
          )}
        </div>
        {profile?.is_admin && !showForm && activeTab === 'list' && (
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-3 py-1.5 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <Plus size={16} />
            과제 추가
          </button>
        )}
      </div>

      {/* Tab Content */}
      {activeTab === 'submissions' ? (
        <SubmissionManagementTab clubId={clubId} />
      ) : (
        <>


      {/* Form */}
      {showForm && canEdit && (
        <form onSubmit={handleSubmit} className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="과제 제목"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="과제 설명 (선택사항)"
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="과제">과제</option>
              <option value="질문">질문</option>
              <option value="공지">공지</option>
            </select>
            <input
              type="date"
              value={formData.due_date}
              onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="px-3 py-2 bg-indigo-600 text-white text-sm rounded-lg hover:bg-indigo-700 transition-colors"
            >
              {editingId ? '수정' : '추가'}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 py-2 bg-gray-300 text-gray-700 text-sm rounded-lg hover:bg-gray-400 transition-colors"
            >
              취소
            </button>
          </div>
        </form>
      )}

      {/* List */}
      <div className="space-y-2">
        {loading ? (
          <div className="text-center py-8 text-gray-400">로딩 중...</div>
        ) : assignments.length === 0 ? (
          <div className="text-center py-8 text-gray-400">과제가 없습니다.</div>
        ) : (
          assignments.map((assignment) => (
            <div
              key={assignment.id}
              className="p-3 bg-white border border-gray-200 rounded-lg hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-blue-100 text-blue-700 text-xs rounded font-medium">
                      {assignment.category}
                    </span>
                    <h4 className="font-semibold text-gray-900">{assignment.title}</h4>
                  </div>
                  {assignment.description && (
                    <p className="text-sm text-gray-600 mt-1">{assignment.description}</p>
                  )}
                  <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                    <span>{assignment.author_name}</span>
                    {assignment.due_date && (
                      <div className="flex items-center gap-1">
                        <Calendar size={12} />
                        {new Date(assignment.due_date).toLocaleDateString('ko-KR')}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-1 ml-2">
                  <button
                    onClick={() => setDetailAssignment(assignment)}
                    className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                    title="상세보기"
                  >
                    <MessageSquare size={14} />
                  </button>
                  <button
                    onClick={() => setSelectedAssignment(assignment)}
                    className="p-1.5 text-green-600 hover:bg-green-50 rounded transition-colors"
                    title="제출"
                  >
                    <Send size={14} />
                  </button>
                  {canEdit && (
                    <>
                      <button
                        onClick={() => handleEdit(assignment)}
                        className="p-1.5 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                        title="수정"
                      >
                        <Edit2 size={14} />
                      </button>
                      <button
                        onClick={() => {
                          if (confirm('이 과제를 삭제하시겠습니까?')) {
                            deleteAssignment(assignment.id);
                          }
                        }}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded transition-colors"
                        title="삭제"
                      >
                        <Trash2 size={14} />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
        </>
      )}

      {/* Submit Modal */}
      <AssignmentSubmitModal
        assignment={selectedAssignment}
        onClose={() => setSelectedAssignment(null)}
      />

      {/* Detail Modal */}
      {activeTab === 'list' && (
        <AssignmentDetailModal
          assignment={detailAssignment}
          clubId={clubId}
          onClose={() => setDetailAssignment(null)}
        />
      )}
    </div>
  );
}
