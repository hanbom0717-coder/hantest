import { useMemo } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { AdminStats } from '@/hooks/useAdminStats';
import { DailyActivity } from '@/hooks/useActivityTrend';

interface AdminChartsSectionProps {
  stats: AdminStats | null;
  activityData: DailyActivity[];
  loading: boolean;
}

const COLORS = ['#4f46e5', '#06b6d4', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function AdminChartsSection({ stats, activityData, loading }: AdminChartsSectionProps) {
  // 카테고리 데이터 변환
  const categoryChartData = useMemo(() => {
    if (!stats?.notesByCategory) return [];
    return Object.entries(stats.notesByCategory).map(([name, value]) => ({
      name,
      value,
    }));
  }, [stats?.notesByCategory]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {[1, 2].map(i => (
          <div key={i} className="bg-white rounded-lg shadow-sm p-6 animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-4" />
            <div className="h-64 bg-gray-100 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 활동 트렌드 */}
      {activityData.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4">최근 7일 활동 추이</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={activityData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="date" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
                formatter={(value) => [value, '']}
              />
              <Legend />
              <Line
                type="monotone"
                dataKey="notes"
                stroke="#4f46e5"
                strokeWidth={2}
                dot={{ fill: '#4f46e5', r: 4 }}
                activeDot={{ r: 6 }}
                name="노트"
              />
              <Line
                type="monotone"
                dataKey="chats"
                stroke="#06b6d4"
                strokeWidth={2}
                dot={{ fill: '#06b6d4', r: 4 }}
                activeDot={{ r: 6 }}
                name="채팅"
              />
              <Line
                type="monotone"
                dataKey="users"
                stroke="#10b981"
                strokeWidth={2}
                dot={{ fill: '#10b981', r: 4 }}
                activeDot={{ r: 6 }}
                name="신규 사용자"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* 카테고리별 분포 */}
        {categoryChartData.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">카테고리별 노트 분포</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryChartData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [value, '노트']} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* 일일 활동 비교 */}
        {activityData.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">일일 활동 비교</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={activityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis dataKey="date" stroke="#6b7280" />
                <YAxis stroke="#6b7280" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                  }}
                />
                <Legend />
                <Bar dataKey="notes" fill="#4f46e5" name="노트" radius={[8, 8, 0, 0]} />
                <Bar dataKey="chats" fill="#06b6d4" name="채팅" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 통계 요약 카드 */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-blue-200">
            <p className="text-sm font-medium text-blue-700">총 노트</p>
            <p className="text-2xl font-bold text-blue-900 mt-2">{stats.totalNotes}</p>
            <p className="text-xs text-blue-600 mt-1">
              {stats.notesByCategory ? Object.keys(stats.notesByCategory).length : 0}개 카테고리
            </p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-green-200">
            <p className="text-sm font-medium text-green-700">총 사용자</p>
            <p className="text-2xl font-bold text-green-900 mt-2">{stats.totalUsers}</p>
            <p className="text-xs text-green-600 mt-1">
              {stats.recentUsers.filter(u => u.is_admin).length}명 관리자
            </p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
            <p className="text-sm font-medium text-purple-700">공지사항</p>
            <p className="text-2xl font-bold text-purple-900 mt-2">{stats.totalAnnouncements}</p>
            <p className="text-xs text-purple-600 mt-1">플랫폼 공지</p>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-4 border border-orange-200">
            <p className="text-sm font-medium text-orange-700">평균 활동</p>
            <p className="text-2xl font-bold text-orange-900 mt-2">
              {Math.round(stats.totalNotes / (stats.totalUsers || 1))}
            </p>
            <p className="text-xs text-orange-600 mt-1">사용자당 노트</p>
          </div>
        </div>
      )}
    </div>
  );
}
