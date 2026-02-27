import { useEffect, useState } from 'react';
import { X, Bell } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { Announcement } from '@/lib/dbTypes';

export default function AnnouncementBanner() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    fetchAnnouncements();
  }, []);

  async function fetchAnnouncements() {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setAnnouncements(data || []);
    } catch (err) {
      console.error('공지사항 조회 실패:', err);
    }
  }

  if (announcements.length === 0 || dismissed) {
    return null;
  }

  const current = announcements[currentIndex];

  return (
    <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-4 py-3 flex items-center gap-3">
      <Bell size={18} className="shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm">{current.title}</p>
        <p className="text-xs text-indigo-100 truncate">{current.content}</p>
      </div>
      
      {announcements.length > 1 && (
        <div className="flex gap-1 shrink-0">
          {announcements.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentIndex(idx)}
              className={`w-1.5 h-1.5 rounded-full transition-all ${
                idx === currentIndex ? 'bg-white w-3' : 'bg-indigo-300 hover:bg-indigo-200'
              }`}
              aria-label={`공지사항 ${idx + 1}`}
            />
          ))}
        </div>
      )}

      <button
        onClick={() => setDismissed(true)}
        className="p-1 hover:bg-indigo-500 rounded transition-colors shrink-0"
        title="닫기"
      >
        <X size={16} />
      </button>
    </div>
  );
}
