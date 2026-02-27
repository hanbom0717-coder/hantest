import { useState } from 'react';
import { ArrowLeft, MessageSquare, CheckSquare, FileText } from 'lucide-react';
import { useLocation, useRoute } from 'wouter';

import { CLUBS } from '@/lib/data';
import ClubChatTab from '@/components/ClubChatTab';
import ClubAssignmentTab from '@/components/ClubAssignmentTab';

export default function ClubPage() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute('/club/:clubId');
  const [activeTab, setActiveTab] = useState<'info' | 'chat' | 'assignments'>('info');

  const clubId = params?.clubId || '';
  const club = CLUBS.find(c => c.id === clubId);

  if (!club) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-gray-500 mb-4">동아리를 찾을 수 없습니다.</p>
          <button
            onClick={() => setLocation('/')}
            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
          >
            홈으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button
          onClick={() => setLocation('/')}
          className="flex items-center gap-2 text-indigo-600 hover:text-indigo-700 mb-6 font-medium"
        >
          <ArrowLeft size={20} />
          돌아가기
        </button>

        <div className="bg-white rounded-lg shadow-sm">
          {/* Header */}
          <div className="p-8 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <div className="text-6xl">{club.emoji}</div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{club.name}</h1>
                <p className="text-gray-600 mt-2">{club.description}</p>
                <p className="text-sm text-gray-500 mt-4">부원 수: {club.memberCount}명</p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('info')}
              className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors ${
                activeTab === 'info'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <FileText size={18} />
              정보
            </button>
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors ${
                activeTab === 'chat'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <MessageSquare size={18} />
              채팅
            </button>
            <button
              onClick={() => setActiveTab('assignments')}
              className={`flex items-center gap-2 px-6 py-4 font-medium text-sm transition-colors ${
                activeTab === 'assignments'
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <CheckSquare size={18} />
              과제
            </button>
          </div>

          {/* Content */}
          <div className="p-8">
            {activeTab === 'info' && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-4">동아리 정보</h2>
                <p className="text-gray-600">
                  {club.description}
                </p>
                <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-700">
                    💡 이 동아리의 채팅과 과제 기능을 이용하여 부원들과 소통할 수 있습니다.
                  </p>
                </div>
              </div>
            )}
            {activeTab === 'chat' && <ClubChatTab clubId={clubId} />}
            {activeTab === 'assignments' && <ClubAssignmentTab clubId={clubId} />}
          </div>
        </div>
      </div>
    </div>
  );
}
