import { useState, useEffect, useRef } from 'react';
import { Send, Paperclip, Download, X } from 'lucide-react';
import { useClubChats } from '@/hooks/useClubChats';
import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { toast } from 'sonner';

interface ClubChatTabProps {
  clubId: string;
}

export default function ClubChatTab({ clubId }: ClubChatTabProps) {
  const { user, profile } = useSupabaseAuth();
  const { chats, loading, sendMessage, uploadChatFiles } = useClubChats(clubId);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [uploadingFiles, setUploadingFiles] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [chats]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    setSelectedFiles(prev => [...prev, ...files]);
  };

  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!message.trim() && selectedFiles.length === 0) || !user || !profile || sending) return;

    try {
      setSending(true);
      let fileUrls: string[] | null = null;

      // 파일 업로드
      if (selectedFiles.length > 0) {
        setUploadingFiles(true);
        fileUrls = await uploadChatFiles(selectedFiles);
        setUploadingFiles(false);
        setSelectedFiles([]);
      }

      // 메시지 전송
      await sendMessage(
        message.trim() || '📎 파일을 공유했습니다.',
        profile.name || user.email?.split('@')[0] || '익명',
        user.id,
        fileUrls
      );
      setMessage('');
      toast.success('메시지가 전송되었습니다.');
    } catch (err) {
      console.error('메시지 전송 실패:', err);
      toast.error('메시지 전송에 실패했습니다.');
    } finally {
      setSending(false);
      setUploadingFiles(false);
    }
  };

  const getFileName = (url: string) => {
    try {
      const urlObj = new URL(url);
      const path = urlObj.pathname;
      return path.split('/').pop() || 'file';
    } catch {
      return 'file';
    }
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center h-96 text-gray-500">
        <p>로그인 후 채팅을 이용할 수 있습니다.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-96 bg-white rounded-lg border border-gray-200">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            로딩 중...
          </div>
        ) : chats.length === 0 ? (
          <div className="flex items-center justify-center h-full text-gray-400">
            아직 메시지가 없습니다. 첫 메시지를 남겨보세요!
          </div>
        ) : (
          chats.map((chat) => (
            <div
              key={chat.id}
              className={`flex ${
                chat.sender_id === user.id ? 'justify-end' : 'justify-start'
              }`}
            >
              <div
                className={`max-w-xs px-4 py-2 rounded-lg ${
                  chat.sender_id === user.id
                    ? 'bg-indigo-600 text-white'
                    : 'bg-gray-100 text-gray-900'
                }`}
              >
                {chat.sender_id !== user.id && (
                  <p className="text-xs font-semibold mb-1 opacity-75">
                    {chat.sender_name}
                  </p>
                )}
                <p className="text-sm break-words">{chat.message}</p>

                {/* Files */}
                {chat.file_urls && chat.file_urls.length > 0 && (
                  <div className="mt-2 space-y-1">
                    {chat.file_urls.map((fileUrl, idx) => (
                      <a
                        key={idx}
                        href={fileUrl}
                        download
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-1 text-xs underline ${
                          chat.sender_id === user.id
                            ? 'text-indigo-200 hover:text-indigo-100'
                            : 'text-blue-600 hover:text-blue-700'
                        }`}
                      >
                        <Download size={12} />
                        {getFileName(fileUrl)}
                      </a>
                    ))}
                  </div>
                )}

                <p
                  className={`text-xs mt-1 ${
                    chat.sender_id === user.id
                      ? 'text-indigo-200'
                      : 'text-gray-500'
                  }`}
                >
                  {new Date(chat.created_at).toLocaleTimeString('ko-KR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* File Preview */}
      {selectedFiles.length > 0 && (
        <div className="border-t border-gray-200 p-2 bg-gray-50">
          <p className="text-xs font-semibold text-gray-600 mb-2">선택된 파일:</p>
          <div className="flex flex-wrap gap-2">
            {selectedFiles.map((file, idx) => (
              <div
                key={idx}
                className="flex items-center gap-1 px-2 py-1 bg-white border border-gray-300 rounded text-xs"
              >
                <span className="truncate max-w-[100px]">{file.name}</span>
                <button
                  type="button"
                  onClick={() => removeFile(idx)}
                  className="text-gray-400 hover:text-red-600"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Input */}
      <form
        onSubmit={handleSendMessage}
        className="border-t border-gray-200 p-3 flex gap-2"
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleFileSelect}
          multiple
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={sending || uploadingFiles}
          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors disabled:text-gray-300"
          title="파일 첨부"
        >
          <Paperclip size={18} />
        </button>
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="메시지를 입력하세요..."
          disabled={sending || uploadingFiles}
          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:bg-gray-100"
        />
        <button
          type="submit"
          disabled={(!message.trim() && selectedFiles.length === 0) || sending || uploadingFiles}
          className="p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:bg-gray-300 transition-colors"
          title="전송"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
