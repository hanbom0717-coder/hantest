import { ChevronDown, ArrowUpDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';

export type SortOrder = 'newest' | 'oldest';

interface FilterBarProps {
  sortOrder: SortOrder;
  onSortChange: (sort: SortOrder) => void;
  activeTag: string | null;
  onTagClear: () => void;
  allTags: string[];
  onTagSelect: (tag: string) => void;
  totalCount: number;
}

export default function FilterBar({
  sortOrder,
  onSortChange,
  activeTag,
  onTagClear,
  allTags,
  onTagSelect,
  totalCount,
}: FilterBarProps) {
  const [sortOpen, setSortOpen] = useState(false);
  const [tagOpen, setTagOpen] = useState(false);
  const sortRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (sortRef.current && !sortRef.current.contains(e.target as Node)) setSortOpen(false);
      if (tagRef.current && !tagRef.current.contains(e.target as Node)) setTagOpen(false);
    }
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Sort dropdown */}
      <div className="relative" ref={sortRef}>
        <button
          onClick={() => { setSortOpen(v => !v); setTagOpen(false); }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-gray-200 bg-white text-xs font-medium text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition-colors"
        >
          <ArrowUpDown size={12} />
          {sortOrder === 'newest' ? '최신순' : '오래된순'}
          <ChevronDown size={12} className={`transition-transform ${sortOpen ? 'rotate-180' : ''}`} />
        </button>
        {sortOpen && (
          <div className="absolute left-0 top-full mt-1 w-32 bg-white rounded-xl border border-gray-100 shadow-lg z-20 overflow-hidden">
            {(['newest', 'oldest'] as SortOrder[]).map(opt => (
              <button
                key={opt}
                onClick={() => { onSortChange(opt); setSortOpen(false); }}
                className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                  sortOrder === opt ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                {opt === 'newest' ? '최신순' : '오래된순'}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Tag dropdown */}
      {allTags.length > 0 && (
        <div className="relative" ref={tagRef}>
          <button
            onClick={() => { setTagOpen(v => !v); setSortOpen(false); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors ${
              activeTag
                ? 'border-indigo-300 bg-indigo-50 text-indigo-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300 hover:bg-gray-50'
            }`}
          >
            # {activeTag ?? '태그 필터'}
            <ChevronDown size={12} className={`transition-transform ${tagOpen ? 'rotate-180' : ''}`} />
          </button>
          {tagOpen && (
            <div className="absolute left-0 top-full mt-1 w-40 bg-white rounded-xl border border-gray-100 shadow-lg z-20 overflow-hidden max-h-48 overflow-y-auto">
              {activeTag && (
                <button
                  onClick={() => { onTagClear(); setTagOpen(false); }}
                  className="w-full text-left px-3 py-2 text-xs text-gray-400 hover:bg-gray-50 border-b border-gray-50"
                >
                  필터 초기화
                </button>
              )}
              {allTags.map(tag => (
                <button
                  key={tag}
                  onClick={() => { onTagSelect(tag); setTagOpen(false); }}
                  className={`w-full text-left px-3 py-2 text-xs transition-colors ${
                    activeTag === tag ? 'bg-indigo-50 text-indigo-700 font-medium' : 'text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  #{tag}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Active tag badge */}
      {activeTag && (
        <button
          onClick={onTagClear}
          className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-medium hover:bg-indigo-200 transition-colors"
        >
          #{activeTag} ×
        </button>
      )}

      <span className="text-xs text-gray-400 ml-auto">{totalCount}개</span>
    </div>
  );
}
