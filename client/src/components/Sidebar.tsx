import { BookOpen, Bell, FileText, FolderOpen, MessageSquare, Home, Users, ChevronRight, Settings } from 'lucide-react';
import { useLocation } from 'wouter';
import { CATEGORIES, CATEGORY_META, CLUBS } from '@/lib/data';
import type { NoteCategory } from '@/lib/dbTypes';

interface SidebarProps {
  activeCategory: NoteCategory | 'all';
  onCategoryChange: (cat: NoteCategory | 'all') => void;
  activeClub: string | 'all';
  onClubChange: (id: string | 'all') => void;
  noteCounts: Record<string, number>;
}

const CATEGORY_ICONS: Record<NoteCategory, React.ReactNode> = {
  '공지사항': <Bell size={15} />,
  '과제':   <FileText size={15} />,
  '활동일지': <BookOpen size={15} />,
  '자료실':   <FolderOpen size={15} />,
  '자유게시판': <MessageSquare size={15} />,
};

export default function Sidebar({ activeCategory, onCategoryChange, activeClub, onClubChange, noteCounts }: SidebarProps) {
  const [, setLocation] = useLocation();
  
  return (
    <aside className="w-60 shrink-0 flex flex-col gap-6 py-6 pr-4">
      {/* Logo */}
      <div className="flex items-center gap-2.5 px-2">
        <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center">
          <BookOpen size={16} className="text-white" />
        </div>
        <span className="font-bold text-gray-900 text-base tracking-tight">동아리 노트</span>
      </div>

      {/* 전체 */}
      <nav className="flex flex-col gap-0.5">
        <button
          onClick={() => { onCategoryChange('all'); onClubChange('all'); }}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors w-full text-left ${
            activeCategory === 'all' && activeClub === 'all'
              ? 'bg-indigo-50 text-indigo-700 font-medium'
              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
          }`}
        >
          <Home size={15} />
          전체 노트
          <span className="ml-auto text-xs text-gray-400">{noteCounts['all'] ?? 0}</span>
        </button>
      </nav>

      {/* 카테고리 */}
      <div>
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest px-3 mb-1.5">카테고리</p>
        <nav className="flex flex-col gap-0.5">
          {CATEGORIES.map(cat => {
            const meta = CATEGORY_META[cat];
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => { onCategoryChange(cat as NoteCategory); onClubChange('all'); }}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors w-full text-left ${
                  isActive
                    ? `${meta.bg} ${meta.color} font-medium`
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                {CATEGORY_ICONS[cat as NoteCategory]}
                {cat}
                <span className="ml-auto text-xs text-gray-400">{noteCounts[cat] ?? 0}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* 동아리 */}
      <div>
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest px-3 mb-1.5">동아리</p>
        <nav className="flex flex-col gap-0.5">
          {CLUBS.map(club => {
            const isActive = activeClub === club.id;
            return (
              <button
                key={club.id}
                onClick={() => setLocation(`/club/${club.id}`)}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors w-full text-left ${
                  isActive
                    ? 'bg-gray-100 text-gray-900 font-medium'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`}
              >
                <span className={`w-6 h-6 rounded-md ${club.color} flex items-center justify-center text-sm shrink-0`}>
                  {club.emoji}
                </span>
                <span className="truncate">{club.name}</span>
                {isActive && <ChevronRight size={13} className="ml-auto text-gray-400 shrink-0" />}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom links */}
      <div className="mt-auto space-y-1">
        <a href="/members" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors w-full">
          <Users size={15} />
          부원 관리
        </a>
        <a href="/admin" className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 hover:text-gray-900 transition-colors w-full">
          <Settings size={15} />
          어드민
        </a>
      </div>
    </aside>
  );
}
