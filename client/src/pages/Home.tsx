import { useState, useMemo } from 'react';
import { Search, Plus, Menu, X, LogOut, User, LogIn, Tag } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { useNotes } from '@/hooks/useNotes';
import { useNoteCounts } from '@/hooks/useNoteCounts';
import { type NoteCategory, type Note } from '@/lib/supabase';

import Sidebar from '@/components/Sidebar';
import NoteCard from '@/components/NoteCard';
import NoteModal from '@/components/NoteModal';
import WriteModal from '@/components/WriteModal';
import EditModal from '@/components/EditModal';
import FilterBar, { type SortOrder } from '@/components/FilterBar';
import AnnouncementBanner from '@/components/AnnouncementBanner';
import { CATEGORIES, CATEGORY_META } from '@/lib/data';

export default function Home() {
  const { user, profile, isAuthenticated, loading: authLoading, logout } = useSupabaseAuth();

  const [activeCategory, setActiveCategory] = useState<NoteCategory | 'all'>('all');
  const [search, setSearch] = useState('');
  const [sortOrder, setSortOrder] = useState<SortOrder>('newest');
  const [activeTag, setActiveTag] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [selectedNote, setSelectedNote] = useState<Note | null>(null);
  const [writeOpen, setWriteOpen] = useState(false);
  const [editNote, setEditNote] = useState<Note | null>(null);

  const { notes, loading: notesLoading, createNote, updateNote, deleteNote } = useNotes({
    category: activeCategory,
    search: activeTag ? activeTag : search,
    sortOrder,
  });

  // 카테고리별 노트 수 (전체 노트 기반)
  const { counts: noteCounts } = useNoteCounts();

  function handleWriteClick() {
    if (!isAuthenticated) {
      toast.info('로그인 후 노트를 작성할 수 있습니다.');
      window.location.href = '/login';
      return;
    }
    setWriteOpen(true);
  }

  function handleEditOpen(note: Note) {
    setSelectedNote(null);
    setEditNote(note);
  }

  function handleTagClick(tag: string) {
    setActiveTag(prev => prev === tag ? '' : tag);
    setSearch('');
  }

  async function handleCreate(data: { title: string; content: string; category: NoteCategory; tags: string; files?: File[] }) {
    if (!user || !profile) return;
    
    // 파일 업로드 처리
    let fileUrls: string[] = [];
    if (data.files && data.files.length > 0) {
      try {
        const { supabase } = await import('@/lib/supabase');
        for (const file of data.files) {
          const fileName = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${file.name}`;
          const { data: uploadData, error } = await supabase.storage
            .from('note-files')
            .upload(`${user.id}/${fileName}`, file);
          
          if (!error && uploadData) {
            const { data: { publicUrl } } = supabase.storage
              .from('note-files')
              .getPublicUrl(`${user.id}/${fileName}`);
            fileUrls.push(publicUrl);
          }
        }
      } catch (err) {
        console.error('파일 업로드 실패:', err);
        toast.error('파일 업로드에 실패했습니다.');
      }
    }
    
    await createNote({
      ...data,
      author_id: user.id,
      author_name: profile.name ?? user.email?.split('@')[0] ?? '익명',
      pinned: false,
      file_urls: fileUrls.length > 0 ? fileUrls : null,
    });
  }

  async function handleUpdate(id: number, data: Partial<Note>) {
    await updateNote(id, data);
    setEditNote(null);
  }

  async function handleDelete(id: number) {
    await deleteNote(id);
    setSelectedNote(null);
  }

  const pageTitle = activeCategory === 'all' ? '전체 노트' : activeCategory;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Announcement Banner */}
      <AnnouncementBanner />

      <div className="flex flex-1">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 z-40 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar desktop */}
      <div className="hidden lg:flex flex-col min-h-screen border-r border-gray-100 bg-white w-56 shrink-0">
        <Sidebar
          activeCategory={activeCategory}
          onCategoryChange={setActiveCategory}
          activeClub={'all'}
          onClubChange={() => {}}
          noteCounts={noteCounts}
        />
      </div>

      {/* Sidebar mobile */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed left-0 top-0 bottom-0 w-64 bg-white border-r border-gray-100 z-50 lg:hidden overflow-y-auto"
          >
            <div className="flex justify-end p-3">
              <button onClick={() => setSidebarOpen(false)} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400">
                <X size={16} />
              </button>
            </div>
            <div className="px-4">
              <Sidebar
                activeCategory={activeCategory}
                onCategoryChange={cat => { setActiveCategory(cat); setSidebarOpen(false); }}
                activeClub={'all'}
                onClubChange={() => setSidebarOpen(false)}
                noteCounts={noteCounts}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Header */}
        <header className="bg-white border-b border-gray-100 px-4 lg:px-8 py-3.5 flex items-center gap-3 sticky top-0 z-30">
          <button
            className="lg:hidden p-2 rounded-lg hover:bg-gray-100 text-gray-500"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu size={18} />
          </button>

          {/* Search */}
          <div className="flex-1 max-w-md relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setActiveTag(''); }}
              placeholder="제목, 내용, 작성자, 태그 검색..."
              className="w-full pl-9 pr-4 py-2 rounded-lg bg-gray-50 border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
            />
          </div>

          {/* Auth */}
          <div className="ml-auto flex items-center gap-2">
            {!authLoading && (
              isAuthenticated && user ? (
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-100">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">
                      <User size={12} className="text-indigo-600" />
                    </div>
                    <span className="text-sm font-medium text-gray-700 hidden sm:block max-w-[100px] truncate">
                      {profile?.name ?? user.email?.split('@')[0] ?? '사용자'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={logout}
                    className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors"
                    title="로그아웃"
                  >
                    <LogOut size={16} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => window.location.href = '/login'}
                  className="flex items-center gap-1.5 px-4 py-2 bg-white border border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-lg transition-colors"
                >
                  <LogIn size={15} />
                  <span className="hidden sm:inline">로그인</span>
                </button>
              )
            )}

            <button
              type="button"
              onClick={handleWriteClick}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
            >
              <Plus size={15} />
              <span className="hidden sm:inline">새 노트</span>
            </button>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 px-4 lg:px-8 py-6 overflow-y-auto">
          {/* Page heading */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-xl font-bold text-gray-900">{pageTitle}</h1>
              <p className="text-sm text-gray-400 mt-0.5">{notes.length}개의 노트</p>
            </div>
          </div>

          {/* Active tag badge */}
          {activeTag && (
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-gray-500">태그 필터:</span>
              <button
                onClick={() => setActiveTag('')}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-medium hover:bg-indigo-100 transition-colors"
              >
                <Tag size={10} />
                {activeTag}
                <X size={10} />
              </button>
            </div>
          )}

          {/* Stats row */}
          {activeCategory === 'all' && !search && !activeTag && (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
              {CATEGORIES.map(cat => {
                const meta = CATEGORY_META[cat];
                const count = notes.filter(n => n.category === cat).length;
                return (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat as NoteCategory)}
                    className="flex flex-col gap-1 p-4 rounded-xl border border-gray-100 bg-white hover:shadow-sm hover:border-gray-200 transition-all text-left"
                  >
                    <span className={`text-xs font-medium ${meta.color}`}>{cat}</span>
                    <span className="text-2xl font-bold text-gray-900">{count}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Filter bar */}
          <FilterBar
            sortOrder={sortOrder}
            onSortChange={setSortOrder}
            totalCount={notes.length}
            activeTag={activeTag || null}
            onTagClear={() => setActiveTag('')}
            allTags={Array.from(new Set(notes.flatMap(n => (n.tags ?? '').split(',').map(t => t.trim()).filter(Boolean))))}
            onTagSelect={handleTagClick}
          />

          {/* Notes grid */}
          {notesLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-white border border-gray-100 rounded-xl p-5 animate-pulse">
                  <div className="h-4 bg-gray-100 rounded w-1/3 mb-3" />
                  <div className="h-5 bg-gray-100 rounded w-3/4 mb-2" />
                  <div className="h-3 bg-gray-100 rounded w-full mb-1" />
                  <div className="h-3 bg-gray-100 rounded w-2/3" />
                </div>
              ))}
            </div>
          ) : notes.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-gray-400 mt-4">
              <div className="w-14 h-14 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
                <Search size={24} className="text-gray-300" />
              </div>
              <p className="font-medium text-gray-500">노트가 없습니다</p>
              <p className="text-sm mt-1">새 노트를 작성해 보세요</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mt-4">
              {notes.map((note, i) => (
                <motion.div
                  key={note.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03, duration: 0.2 }}
                >
                  <NoteCard note={note} onClick={setSelectedNote} onTagClick={handleTagClick} />
                </motion.div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <NoteModal
        note={selectedNote}
        onClose={() => setSelectedNote(null)}
        onEdit={handleEditOpen}
        onDelete={handleDelete}
        currentUserId={user?.id ?? null}
        isAdmin={profile?.is_admin || profile?.role === 'admin'}
      />
      <WriteModal
        open={writeOpen}
        onClose={() => setWriteOpen(false)}
        onSave={handleCreate}
      />
      {editNote && (
        <EditModal
          note={editNote}
          onClose={() => setEditNote(null)}
          onSave={handleUpdate}
        />
      )}
      </div>
    </div>
  );
}
