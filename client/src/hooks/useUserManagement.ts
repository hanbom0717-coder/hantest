import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { toast } from 'sonner';

export interface UserProfile {
  id: string;
  name: string | null;
  email: string | null;
  grade: string | null;
  is_admin: boolean | null;
  role: string;
  created_at: string;
}

export function useUserManagement() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  async function fetchUsers() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data as UserProfile[]);
    } catch (err) {
      console.error('사용자 조회 실패:', err);
      toast.error('사용자 목록을 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }

  async function toggleAdminStatus(userId: string, isAdmin: boolean) {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_admin: !isAdmin })
        .eq('id', userId);

      if (error) throw error;

      // 로컬 상태 업데이트
      setUsers(prev =>
        prev.map(u =>
          u.id === userId ? { ...u, is_admin: !isAdmin } : u
        )
      );

      toast.success(!isAdmin ? '관리자 권한이 부여되었습니다.' : '관리자 권한이 제거되었습니다.');
    } catch (err) {
      console.error('권한 변경 실패:', err);
      toast.error('권한 변경에 실패했습니다.');
    }
  }

  async function deleteUser(userId: string) {
    try {
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', userId);

      if (error) throw error;

      setUsers(prev => prev.filter(u => u.id !== userId));
      toast.success('사용자가 삭제되었습니다.');
    } catch (err) {
      console.error('사용자 삭제 실패:', err);
      toast.error('사용자 삭제에 실패했습니다.');
    }
  }

  return { users, loading, refetch: fetchUsers, toggleAdminStatus, deleteUser };
}
