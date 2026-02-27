import { motion, AnimatePresence } from 'framer-motion';
import { X, Pin, Tag, Calendar, User, Trash2, Pencil } from 'lucide-react';
import { CATEGORY_META, formatDate } from '@/lib/data';
import type { Note } from '@/lib/dbTypes';

interface NoteModalProps {
  note: Note | null;
  onClose: () => void;
  currentUserId?: string | null;
  isAdmin?: boolean;
  onDelete?: (id: number) => void;
  onEdit?: (note: Note) => void;
}

export default function NoteModal({ note, onClose, currentUserId, isAdmin, onDelete, onEdit }: NoteModalProps) {
  if (!note) return null;
  const meta = CATEGORY_META[note.category] ?? CATEGORY_META['자유게시판'];
  const canModify = currentUserId && (note.author_id === currentUserId || isAdmin);

  return (
    <AnimatePresence>
      {note && (
        <>
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
            onClick={onClose}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[600px] md:max-h-[80vh] bg-white rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${meta.bg} ${meta.color}`}>
                <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
                {note.category}
              </span>
              <div className="flex items-center gap-1">
                {note.pinned && (
                  <span className="flex items-center gap-1 text-xs text-gray-400 mr-1">
                    <Pin size={12} className="fill-gray-300" /> 고정됨
                  </span>
                )}
                {canModify && (
                  <>
                    <button
                      onClick={() => { onEdit?.(note); }}
                      className="p-1.5 rounded-lg hover:bg-indigo-50 text-gray-400 hover:text-indigo-600 transition-colors"
                      title="수정"
                    >
                      <Pencil size={15} />
                    </button>
                    <button
                      onClick={() => { onDelete?.(note.id); }}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                      title="삭제"
                    >
                      <Trash2 size={15} />
                    </button>
                  </>
                )}
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors text-gray-400 hover:text-gray-700"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-5">
              <h2 className="text-xl font-bold text-gray-900 leading-snug mb-4">{note.title}</h2>

              <div className="flex flex-wrap gap-4 mb-5 text-xs text-gray-400">
                <span className="flex items-center gap-1.5"><User size={12} />{note.author_name ?? '익명'}</span>
                <span className="flex items-center gap-1.5"><Calendar size={12} />{formatDate(note.created_at)}</span>
              </div>

              <div className="text-gray-700 text-sm leading-7 whitespace-pre-line">{note.content}</div>

              {note.tags && note.tags.trim() && (
                <div className="flex flex-wrap gap-1.5 mt-6 pt-5 border-t border-gray-100">
                  {note.tags.split(',').filter(Boolean).map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1 text-xs text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                      <Tag size={10} />{tag.trim()}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
