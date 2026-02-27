import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export interface DailyActivity {
  date: string;
  notes: number;
  users: number;
  chats: number;
}

export function useActivityTrend() {
  const [data, setData] = useState<DailyActivity[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchActivityTrend();
  }, []);

  async function fetchActivityTrend() {
    try {
      setLoading(true);
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toISOString().split('T')[0];
      });

      const activityData: DailyActivity[] = [];

      for (const date of last7Days) {
        const startOfDay = new Date(date + 'T00:00:00Z');
        const endOfDay = new Date(date + 'T23:59:59Z');

        // 해당 날짜의 노트 수
        const { count: notesCount } = await supabase
          .from('notes')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfDay.toISOString())
          .lt('created_at', endOfDay.toISOString());

        // 해당 날짜의 새 사용자 수
        const { count: usersCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfDay.toISOString())
          .lt('created_at', endOfDay.toISOString());

        // 해당 날짜의 채팅 수
        const { count: chatsCount } = await supabase
          .from('club_chats')
          .select('*', { count: 'exact', head: true })
          .gte('created_at', startOfDay.toISOString())
          .lt('created_at', endOfDay.toISOString());

        activityData.push({
          date: new Date(date).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' }),
          notes: notesCount || 0,
          users: usersCount || 0,
          chats: chatsCount || 0,
        });
      }

      setData(activityData);
    } catch (err) {
      console.error('활동 트렌드 조회 실패:', err);
    } finally {
      setLoading(false);
    }
  }

  return { data, loading, refetch: fetchActivityTrend };
}
