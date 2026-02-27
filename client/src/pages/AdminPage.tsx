import { useState } from 'react';
import { ArrowLeft, Trash2, Edit2, Plus, BarChart3, Users, FileText, Bell, Shield, ShieldOff } from 'lucide-react';
import { useLocation } from 'wouter';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { useAnnouncements } from '@/hooks/useAnnouncements';
import { useAdminStats } from '@/hooks/useAdminStats';
import { useUserManagement } from '@/hooks/useUserManagement';
import { useActivityTrend } from '@/hooks/useActivityTrend';
import { useClubManagement } from '@/hooks/useClubManagement';
import AdminChartsSection from '@/components/AdminChartsSection';
import { Announcement } from '@/lib/dbTypes';
import { toast } from 'sonner';

type TabType = 'dashboard' | 'announcements' | 'users' | 'clubs';

export default function AdminPage() {
  const [, setLocation] = useLocation();
  const { user, profile } = useSupabaseAuth();
  const { announcements, loading: announcementsLoading, createAnnouncement, updateAnnouncement, deleteAnnouncement } = useAnnouncements();
  const { stats, loading: statsLoading } = useAdminStats();
  const { users, loading: usersLoading, toggleAdminStatus, deleteUser } = useUserManagement();
  const { data: activityData, loading: activityLoading } = useActivityTrend();
  const { clubs, loading: clubsLoading, updateClub, createClub, deleteClub } = useClubManagement();
  
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [showCharts, setShowCharts] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    is_active: true,
  });

  // 어드민 권한 확인
  if (!profile?.is_admin) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <div className="text-center">
          <p className="text-gray-500 mb-4">관리자 권한이 필요합니다.</p>
          <button
            onClick={() => setLocation('/')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            홈으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('제목과 내용을 입력해주세요.');
      return;
    }

    try {
      if (editingId) {
        await updateAnnouncement(editingId, {
          title: formData.title,
          content: formData.content,
          is_active: formData.is_active,
        } as Partial<Announcement>);
        setEditingId(null);
      } else {
        await createAnnouncement({
          title: formData.title,
          content: formData.content,
          author_id: user.id,
          author_name: profile.name || user.email?.split('@')[0] || '관리자',
          is_active: formData.is_active,
          starts_at: null,
          ends_at: null,
        });
      }
      setFormData({ title: '', content: '', is_active: true });
      setShowForm(false);
    } catch (err) {
      console.error('공지사항 저장 실패:', err);
    }
  };

  const handleEdit = (announcement: Announcement) => {
    setFormData({
      title: announcement.title,
      content: announcement.content,
      is_active: announcement.is_active,
    });
    setEditingId(announcement.id);
    setShowForm(true);
  };

  const handleCancel = () => {
    setFormData({ title: '', content: '', is_active: true });
    setEditingId(null);
    setShowForm(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <button
              onClick={() => setLocation('/')}
              className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-4 font-medium transition-colors"
            >
              <ArrowLeft size={20} />
              돌아가기
            </button>
            <h1 className="text-4xl font-bold text-gray-900">관리자 대시보드</h1>
            <p className="text-gray-500 mt-2">한봄 노트 플랫폼 관리</p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-8 bg-white rounded-lg shadow-sm p-2">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'dashboard'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <BarChart3 size={18} />
            대시보드
          </button>
          <button
            onClick={() => setActiveTab('announcements')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'announcements'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Bell size={18} />
            공지사항
          </button>
          <button
            onClick={() => setActiveTab('users')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'users'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <Users size={18} />
            사용자 관리
          </button>
          <button
            onClick={() => setActiveTab('clubs')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
              activeTab === 'clubs'
                ? 'bg-indigo-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <FileText size={18} />
            동아리 관리
          </button>
        </div>

        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Stats Cards */}
            {statsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
                    <div className="h-4 bg-gray-200 rounded w-1/3 mb-3" />
                    <div className="h-8 bg-gray-200 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-blue-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">전체 노트</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalNotes || 0}</p>
                    </div>
                    <FileText size={32} className="text-blue-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-green-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">전체 사용자</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalUsers || 0}</p>
                    </div>
                    <Users size={32} className="text-green-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-purple-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">공지사항</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">{stats?.totalAnnouncements || 0}</p>
                    </div>
                    <Bell size={32} className="text-purple-500 opacity-20" />
                  </div>
                </div>

                <div className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-orange-500">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-gray-500 text-sm font-medium">활성 공지</p>
                      <p className="text-3xl font-bold text-gray-900 mt-2">
                        {announcements.filter(a => a.is_active).length}
                      </p>
                    </div>
                    <BarChart3 size={32} className="text-orange-500 opacity-20" />
                  </div>
                </div>
              </div>
            )}

            {/* Recent Activity */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Notes */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">최근 노트</h2>
                {stats?.recentNotes && stats.recentNotes.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentNotes.map(note => (
                      <div key={note.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">{note.title}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {note.author_name} • {new Date(note.created_at).toLocaleDateString('ko-KR')}
                          </p>
                          <span className="inline-block mt-2 px-2 py-1 bg-indigo-100 text-indigo-700 text-xs rounded font-medium">
                            {note.category}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">노트가 없습니다.</p>
                )}
              </div>

              {/* Recent Users */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4">최근 가입자</h2>
                {stats?.recentUsers && stats.recentUsers.length > 0 ? (
                  <div className="space-y-3">
                    {stats.recentUsers.map(user => (
                      <div key={user.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900">{user.name || '이름 없음'}</p>
                          <p className="text-sm text-gray-500 truncate">{user.email}</p>
                        </div>
                        {user.is_admin && (
                          <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded font-medium">
                            관리자
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500 text-center py-4">사용자가 없습니다.</p>
                )}
              </div>
            </div>

            {/* Charts Section */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">상세 분석</h2>
                <button
                  onClick={() => setShowCharts(!showCharts)}
                  className="px-3 py-1 bg-indigo-100 text-indigo-700 rounded-lg text-sm font-medium hover:bg-indigo-200 transition-colors"
                >
                  {showCharts ? '접기' : '펼치기'}
                </button>
              </div>
              {showCharts && (
                <AdminChartsSection
                  stats={stats}
                  activityData={activityData}
                  loading={statsLoading || activityLoading}
                />
              )}
            </div>
          </div>
        )}

        {/* Announcements Tab */}
        {activeTab === 'announcements' && (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <div className="flex items-center justify-between mb-8">
              <h2 className="text-2xl font-bold text-gray-900">공지사항 관리</h2>
              {!showForm && (
                <button
                  onClick={() => setShowForm(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  <Plus size={20} />
                  공지사항 작성
                </button>
              )}
            </div>

            {/* 공지사항 작성 폼 */}
            {showForm && (
              <form onSubmit={handleSubmit} className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">
                  {editingId ? '공지사항 수정' : '새 공지사항 작성'}
                </h3>
                
                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">제목</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="공지사항 제목을 입력하세요"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">내용</label>
                  <textarea
                    value={formData.content}
                    onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    placeholder="공지사항 내용을 입력하세요"
                    rows={6}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div className="mb-6 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="is_active"
                    checked={formData.is_active}
                    onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                    className="w-4 h-4 text-indigo-600 rounded focus:ring-2 focus:ring-indigo-500"
                  />
                  <label htmlFor="is_active" className="text-sm font-medium text-gray-700">
                    활성화 (메인 페이지에 표시)
                  </label>
                </div>

                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                  >
                    {editingId ? '수정' : '작성'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="px-4 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition-colors font-medium"
                  >
                    취소
                  </button>
                </div>
              </form>
            )}

            {/* 공지사항 목록 */}
            {announcementsLoading ? (
              <div className="text-center py-8 text-gray-500">로딩 중...</div>
            ) : announcements.length === 0 ? (
              <div className="text-center py-8 text-gray-500">공지사항이 없습니다.</div>
            ) : (
              <div className="space-y-4">
                {announcements.map((announcement) => (
                  <div
                    key={announcement.id}
                    className={`p-4 rounded-lg border transition-all ${
                      announcement.is_active
                        ? 'bg-white border-gray-200 hover:shadow-md'
                        : 'bg-gray-100 border-gray-300 opacity-60'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <h3 className="text-lg font-semibold text-gray-900">{announcement.title}</h3>
                        <p className="text-sm text-gray-500 mt-1">
                          작성자: {announcement.author_name} • {new Date(announcement.created_at).toLocaleDateString('ko-KR')}
                        </p>
                        {!announcement.is_active && (
                          <span className="inline-block mt-2 px-2 py-1 bg-gray-300 text-gray-700 text-xs rounded font-medium">
                            비활성화됨
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2 ml-4">
                        <button
                          onClick={() => handleEdit(announcement)}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                          title="수정"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={() => {
                            if (confirm('이 공지사항을 삭제하시겠습니까?')) {
                              deleteAnnouncement(announcement.id);
                            }
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="삭제"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-700 whitespace-pre-wrap">{announcement.content}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="bg-white rounded-lg shadow-sm p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">사용자 관리</h2>
            {usersLoading ? (
              <div className="text-center py-8 text-gray-500">로딩 중...</div>
            ) : users.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200">
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">이름</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">이메일</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">학년</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">가입일</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">권한</th>
                      <th className="text-left py-3 px-4 font-semibold text-gray-700">작업</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map(user => (
                      <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                        <td className="py-3 px-4 text-gray-900 font-medium">{user.name || '이름 없음'}</td>
                        <td className="py-3 px-4 text-gray-600">{user.email || '-'}</td>
                        <td className="py-3 px-4 text-gray-600">{user.grade || '-'}</td>
                        <td className="py-3 px-4 text-gray-600">{new Date(user.created_at).toLocaleDateString('ko-KR')}</td>
                        <td className="py-3 px-4">
                          {user.is_admin ? (
                            <span className="px-3 py-1 bg-red-100 text-red-700 text-xs rounded-full font-medium flex items-center gap-1 w-fit">
                              <Shield size={12} />
                              관리자
                            </span>
                          ) : (
                            <span className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded-full font-medium">
                              사용자
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <button
                              onClick={() => {
                                if (confirm(user.is_admin ? '관리자 권한을 제거하시겠습니까?' : '관리자 권한을 부여하시겠습니까?')) {
                                  toggleAdminStatus(user.id, user.is_admin || false);
                                }
                              }}
                              className={`p-2 rounded-lg transition-colors ${
                                user.is_admin
                                  ? 'text-orange-600 hover:bg-orange-50'
                                  : 'text-green-600 hover:bg-green-50'
                              }`}
                              title={user.is_admin ? '관리자 권한 제거' : '관리자 권한 부여'}
                            >
                              {user.is_admin ? <ShieldOff size={18} /> : <Shield size={18} />}
                            </button>
                            <button
                              onClick={() => {
                                if (confirm('이 사용자를 삭제하시겠습니까?')) {
                                  deleteUser(user.id);
                                }
                              }}
                              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                              title="사용자 삭제"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="text-center py-8 text-gray-500">사용자가 없습니다.</p>
            )}
          </div>
        )}

        {/* Clubs Tab */}
        {activeTab === 'clubs' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">동아리 관리</h2>
              <button
                onClick={() => {
                  setShowForm(!showForm);
                  setEditingId(null);
                  setFormData({ title: '', content: '', is_active: true });
                }}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Plus size={18} />
                새 동아리
              </button>
            </div>

            {clubsLoading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[1, 2, 3, 4].map(i => (
                  <div key={i} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
                    <div className="h-6 bg-gray-200 rounded w-1/3 mb-3" />
                    <div className="h-4 bg-gray-100 rounded w-full mb-2" />
                    <div className="h-4 bg-gray-100 rounded w-2/3" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {clubs.map(club => (
                  <div key={club.id} className="bg-white rounded-lg shadow-sm p-6 border-l-4 border-indigo-500">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <span className="text-4xl">{club.emoji}</span>
                        <div>
                          <h3 className="text-lg font-bold text-gray-900">{club.name}</h3>
                          <p className="text-sm text-gray-500">주른 {club.member_count}명</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setEditingId(club.id);
                            setFormData({
                              title: club.name,
                              content: club.description,
                              is_active: true,
                            });
                            setShowForm(true);
                          }}
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <Edit2 size={18} />
                        </button>
                        <button
                          onClick={async () => {
                            if (confirm('동아리를 삭제하시겠습니까?')) {
                              const success = await deleteClub(club.id);
                              if (success) {
                                toast.success('동아리가 삭제되었습니다.');
                              } else {
                                toast.error('동아리 삭제에 실패했습니다.');
                              }
                            }
                          }}
                          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </div>
                    <p className="text-gray-600 text-sm">{club.description}</p>
                  </div>
                ))}
              </div>
            )}

            {showForm && (
              <div className="bg-white rounded-lg shadow-sm p-6 border-t-4 border-indigo-500">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  {editingId ? '동아리 수정' : '새 동아리'}
                </h3>
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!formData.title.trim() || !formData.content.trim()) {
                      toast.error('모든 필드를 입력해주세요.');
                      return;
                    }

                    if (editingId) {
                      const success = await updateClub(editingId, {
                        name: formData.title,
                        description: formData.content,
                      });
                      if (success) {
                        toast.success('동아리가 수정되었습니다.');
                        setShowForm(false);
                        setEditingId(null);
                      } else {
                        toast.error('동아리 수정에 실패했습니다.');
                      }
                    } else {
                      const newClub = await createClub({
                        name: formData.title,
                        description: formData.content,
                        emoji: '📚',
                        member_count: 0,
                      });
                      if (newClub) {
                        toast.success('동아리가 생성되었습니다.');
                        setShowForm(false);
                        setFormData({ title: '', content: '', is_active: true });
                      } else {
                        toast.error('동아리 생성에 실패했습니다.');
                      }
                    }
                  }}
                  className="space-y-4"
                >
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">동아리 이름</label>
                    <input
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      placeholder="동아리 이름을 입력하세요"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">동아리 설명</label>
                    <textarea
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                      rows={4}
                      placeholder="동아리 설명을 입력하세요"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="submit"
                      className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                    >
                      {editingId ? '수정' : '생성'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowForm(false);
                        setEditingId(null);
                        setFormData({ title: '', content: '', is_active: true });
                      }}
                      className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors font-medium"
                    >
                      취소
                    </button>
                  </div>
                </form>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
