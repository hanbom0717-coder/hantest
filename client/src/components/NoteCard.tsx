import { motion } from 'framer-motion';
import { Pin, Tag } from 'lucide-react';
import { CATEGORY_META, formatDateShort } from '@/lib/data';
import type { Note } from '@/lib/dbTypes';

interface NoteCardProps {
  note: Note;
  onClick?: (note: Note) => void;
  onTagClick?: (tag: string) => void;
}

export default function NoteCard({ note, onClick, onTagClick }: NoteCardProps) {
  const meta = CATEGORY_META[note.category] ?? CATEGORY_META['자유게시판'];
  const tags = note.tags ? note.tags.split(',').filter(Boolean).map(t => t.trim()) : [];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      whileHover={{ y: -2, transition: { duration: 0.15 } }}
      onClick={() => onClick?.(note)}
      className="bg-white border border-gray-100 rounded-xl p-5 cursor-pointer hover:shadow-md hover:border-gray-200 transition-all duration-200 flex flex-col gap-3"
    >
      {/* Category + Pin */}
      <div className="flex items-center justify-between">
        <span className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-full ${meta.bg} ${meta.color}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`} />
          {note.category}
        </span>
        {note.pinned && <Pin size={13} className="text-gray-400 fill-gray-300" />}
      </div>

      {/* Title */}
      <h3 className="font-semibold text-gray-900 text-sm leading-snug line-clamp-2">
        {note.title}
      </h3>

      {/* Content preview */}
      <p className="text-gray-500 text-xs leading-relaxed line-clamp-2 flex-1">
        {note.content}
      </p>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {tags.slice(0, 3).map(tag => (
            <button
              key={tag}
              onClick={e => { e.stopPropagation(); onTagClick?.(tag); }}
              className="inline-flex items-center gap-0.5 text-[10px] text-gray-400 bg-gray-50 hover:bg-indigo-50 hover:text-indigo-600 px-1.5 py-0.5 rounded transition-colors"
            >
              <Tag size={8} />
              {tag}
            </button>
          ))}
        </div>
      )}

      {/* Footer */}
      <div className="flex items-center justify-between pt-1 border-t border-gray-50">
        <span className="text-xs text-gray-400">{note.author_name ?? '익명'}</span>
        <span className="text-xs text-gray-400">{formatDateShort(note.created_at)}</span>
      </div>
    </motion.div>
  );
}
