import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Loader2, Upload, File, Trash2 } from 'lucide-react';
import { CATEGORIES } from '@/lib/data';
import type { NoteCategory } from '@/lib/dbTypes';

export interface WriteNoteInput {
  title: string;
  content: string;
  category: NoteCategory;
  tags: string;
  files?: File[];
}

interface WriteModalProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: WriteNoteInput) => void;
  isPending?: boolean;
}

export default function WriteModal({ open, onClose, onSave, isPending }: WriteModalProps) {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<NoteCategory>('자유게시판');
  const [tags, setTags] = useState('');
  const [files, setFiles] = useState<File[]>([]);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (e.target.files) {
      setFiles(prev => [...prev, ...Array.from(e.target.files!)]);
    }
  }

  function removeFile(index: number) {
    setFiles(prev => prev.filter((_, i) => i !== index));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    onSave({ 
      title: title.trim(), 
      content: content.trim(), 
      category, 
      tags: tags.trim(),
      files: files.length > 0 ? files : undefined
    });
    setTitle(''); 
    setContent(''); 
    setCategory('자유게시판'); 
    setTags('');
    setFiles([]);
    onClose();
  }

  return (
    <AnimatePresence>
      {open && (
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
            className="fixed inset-4 md:inset-auto md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:w-[560px] md:max-h-[85vh] bg-white rounded-2xl shadow-2xl z-50 flex flex-col overflow-hidden"
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-900">새 노트 작성</h2>
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-700 transition-colors">
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">
              {/* Category */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">카테고리</label>
                <div className="flex flex-wrap gap-2">
                  {CATEGORIES.map(cat => (
                    <button
                      key={cat} type="button"
                      onClick={() => setCategory(cat as NoteCategory)}
                      className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                        category === cat
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-white text-gray-600 border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Title */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">제목 <span className="text-red-400">*</span></label>
                <input
                  value={title} onChange={e => setTitle(e.target.value)}
                  placeholder="노트 제목을 입력하세요"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
                  required
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">내용 <span className="text-red-400">*</span></label>
                <textarea
                  value={content} onChange={e => setContent(e.target.value)}
                  placeholder="내용을 입력하세요..."
                  rows={6}
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition resize-none"
                  required
                />
              </div>

              {/* Tags */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">태그 (쉼표로 구분)</label>
                <input
                  value={tags} onChange={e => setTags(e.target.value)}
                  placeholder="예: 스터디, 공지, 중요"
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
                />
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-1.5">파일 첨부</label>
                <div className="relative">
                  <input
                    type="file"
                    multiple
                    onChange={handleFileChange}
                    className="hidden"
                    id="file-input"
                  />
                  <label
                    htmlFor="file-input"
                    className="flex items-center justify-center gap-2 w-full px-4 py-3 rounded-lg border-2 border-dashed border-gray-200 hover:border-indigo-400 hover:bg-indigo-50/30 cursor-pointer transition-colors"
                  >
                    <Upload size={16} className="text-gray-400" />
                    <span className="text-sm text-gray-600">파일을 선택하거나 드래그하세요</span>
                  </label>
                </div>

                {/* File List */}
                {files.length > 0 && (
                  <div className="mt-2 space-y-1.5">
                    {files.map((file, idx) => (
                      <div key={idx} className="flex items-center justify-between px-3 py-2 rounded-lg bg-gray-50 border border-gray-200">
                        <div className="flex items-center gap-2 min-w-0">
                          <File size={14} className="text-gray-400 flex-shrink-0" />
                          <span className="text-xs text-gray-700 truncate">{file.name}</span>
                          <span className="text-xs text-gray-400 flex-shrink-0">({(file.size / 1024).toFixed(1)}KB)</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFile(idx)}
                          className="p-1 rounded hover:bg-gray-200 text-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors">
                  취소
                </button>
                <button
                  type="submit"
                  disabled={isPending}
                  className="flex items-center gap-1.5 px-5 py-2 rounded-lg text-sm font-medium bg-indigo-600 text-white hover:bg-indigo-700 transition-colors disabled:opacity-60"
                >
                  {isPending && <Loader2 size={14} className="animate-spin" />}
                  저장
                </button>
              </div>
            </form>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
