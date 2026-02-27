import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { ClubChat } from '@/lib/dbTypes';
import { toast } from 'sonner';

export function useClubChats(clubId: string) {
  const [chats, setChats] = useState<ClubChat[]>([]);
  const [loading, setLoading] = useState(true);
  const subscriptionRef = useRef<any>(null);

  useEffect(() => {
    if (!clubId) return;
    fetchChats();
    setupRealtimeSubscription();

    return () => {
      if (subscriptionRef.current) {
        subscriptionRef.current.unsubscribe();
      }
    };
  }, [clubId]);

  function setupRealtimeSubscription() {
    // 기존 구독 정리
    if (subscriptionRef.current) {
      subscriptionRef.current.unsubscribe();
    }

    // 새로운 구독 설정
    const subscription = supabase
      .channel(`club_chats:${clubId}`, {
        config: {
          broadcast: { self: true },
        },
      })
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'club_chats',
          filter: `club_id=eq.${clubId}`,
        },
        (payload) => {
          const newChat = payload.new as ClubChat;
          setChats(prev => {
            // 중복 메시지 방지
            if (prev.some(c => c.id === newChat.id)) {
              return prev;
            }
            return [...prev, newChat];
          });
        }
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          console.log('채팅 실시간 구독 활성화');
        }
      });

    subscriptionRef.current = subscription;
  }

  async function fetchChats() {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('club_chats')
        .select('*')
        .eq('club_id', clubId)
        .order('created_at', { ascending: true })
        .limit(100);

      if (error) throw error;
      setChats(data || []);
    } catch (err) {
      console.error('채팅 조회 실패:', err);
      toast.error('채팅을 불러올 수 없습니다.');
    } finally {
      setLoading(false);
    }
  }

  async function sendMessage(
    message: string,
    senderName: string,
    senderId: string,
    fileUrls?: string[] | null
  ) {
    try {
      const { data, error } = await supabase
        .from('club_chats')
        .insert([{
          club_id: clubId,
          message,
          sender_name: senderName,
          sender_id: senderId,
          file_urls: fileUrls || null,
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      console.error('메시지 전송 실패:', err);
      toast.error('메시지 전송에 실패했습니다.');
      throw err;
    }
  }

  async function uploadChatFiles(files: File[]): Promise<string[]> {
    try {
      const uploadedUrls: string[] = [];

      for (const file of files) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${fileExt}`;
        const filePath = `chat-files/${clubId}/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('notes')
          .upload(filePath, file);

        if (uploadError) throw uploadError;

        // 공개 URL 생성
        const { data } = supabase.storage.from('notes').getPublicUrl(filePath);
        uploadedUrls.push(data.publicUrl);
      }

      return uploadedUrls;
    } catch (err) {
      console.error('파일 업로드 실패:', err);
      toast.error('파일 업로드에 실패했습니다.');
      throw err;
    }
  }

  return {
    chats,
    loading,
    sendMessage,
    uploadChatFiles,
    refresh: fetchChats,
  };
}
