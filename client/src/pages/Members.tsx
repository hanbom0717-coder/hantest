import { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, Search, Mail, Calendar, Badge, Loader2 } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';

import { useSupabaseAuth } from '@/hooks/useSupabaseAuth';
import { supabase } from '@/lib/supabase';
import { CLUBS } from '@/lib/data';

interface Member {
  id: string;
  email: string;
  name: string;
  club_id: string;
  grade: string;
  created_at: string;
}

export default function Members() {
  const { isAuthenticated, loading: authLoading } = useSupabaseAuth();
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedClub, setSelectedClub] = useState<string>('all');

  useEffect(() => {
    if (!isAuthenticated && !authLoading) {
      window.location.href = '/login';
      return;
    }

    async function fetchMembers() {
      try {
        const { data, error } = await supabase
          .from('profiles')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;
        setMembers(data || []);
      } catch (err) {
        console.error('부원 조회 실패:', err);
        toast.error('부원 정보를 불러올 수 없습니다.');
      } finally {
        setLoading(false);
      }
    }

    fetchMembers();
  }, [isAuthenticated, authLoading]);

  const filteredMembers = useMemo(() => {
    return members.filter(member => {
      const matchesSearch = 
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase());
      const matchesClub = selectedClub === 'all' || member.club_id === selectedClub;
      return matchesSearch && matchesClub;
    });
  }, [members, search, selectedClub]);

  const membersByClub = useMemo(() => {
    const grouped: Record<string, Member[]> = {};
    CLUBS.forEach(club => {
      grouped[club.id] = members.filter(m => m.club_id === club.id);
    });
    return grouped;
  }, [members]);

  const getClubInfo = (clubId: string) => {
    return CLUBS.find(c => c.id === clubId);
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ko-KR', { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Loader2 size={32} className="text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center gap-3 mb-4">
            <button
              onClick={() => window.history.back()}
              className="p-2 rounded-lg hover:bg-gray-100 transition-colors text-gray-600"
            >
              <ArrowLeft size={20} />
            </button>
            <h1 className="text-2xl font-bold text-gray-900">부원 관리</h1>
          </div>

          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="이름 또는 이메일로 검색..."
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
              />
            </div>
            <select
              value={selectedClub}
              onChange={e => setSelectedClub(e.target.value)}
              className="px-4 py-2 rounded-lg border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400"
            >
              <option value="all">모든 동아리</option>
              {CLUBS.map(club => (
                <option key={club.id} value={club.id}>
                  {club.emoji} {club.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {selectedClub === 'all' ? (
          // 동아리별 그룹 뷰
          <div className="space-y-8">
            {CLUBS.map(club => {
              const clubMembers = membersByClub[club.id];
              const filteredClubMembers = clubMembers.filter(m =>
                m.name.toLowerCase().includes(search.toLowerCase()) ||
                m.email.toLowerCase().includes(search.toLowerCase())
              );

              return (
                <motion.div
                  key={club.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white rounded-xl border border-gray-100 overflow-hidden"
                >
                  {/* Club Header */}
                  <div className={`${club.color} px-6 py-4 border-b border-gray-100`}>
                    <div className="flex items-center gap-3">
                      <span className="text-3xl">{club.emoji}</span>
                      <div>
                        <h2 className="text-lg font-semibold text-gray-900">{club.name}</h2>
                        <p className="text-sm text-gray-600">{club.description}</p>
                      </div>
                      <div className="ml-auto">
                        <Badge className="bg-indigo-600 text-white">
                          {filteredClubMembers.length}명
                        </Badge>
                      </div>
                    </div>
                  </div>

                  {/* Members List */}
                  {filteredClubMembers.length > 0 ? (
                    <div className="divide-y divide-gray-100">
                      {filteredClubMembers.map((member, idx) => (
                        <motion.div
                          key={member.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.05 }}
                          className="px-6 py-4 hover:bg-gray-50 transition-colors"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <h3 className="font-medium text-gray-900">{member.name}</h3>
                              <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                                <div className="flex items-center gap-1">
                                  <Mail size={14} />
                                  {member.email}
                                </div>
                                {member.grade && (
                                  <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-medium">
                                    {member.grade}학년
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="flex items-center gap-1 text-xs text-gray-400">
                              <Calendar size={12} />
                              {formatDate(member.created_at)}
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  ) : (
                    <div className="px-6 py-8 text-center text-gray-500">
                      부원이 없습니다.
                    </div>
                  )}
                </motion.div>
              );
            })}
          </div>
        ) : (
          // 특정 동아리 뷰
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl border border-gray-100 overflow-hidden"
          >
            {/* Club Header */}
            {getClubInfo(selectedClub) && (
              <div className={`${getClubInfo(selectedClub)!.color} px-6 py-4 border-b border-gray-100`}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{getClubInfo(selectedClub)!.emoji}</span>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">{getClubInfo(selectedClub)!.name}</h2>
                    <p className="text-sm text-gray-600">{getClubInfo(selectedClub)!.description}</p>
                  </div>
                  <div className="ml-auto">
                    <Badge className="bg-indigo-600 text-white">
                      {filteredMembers.length}명
                    </Badge>
                  </div>
                </div>
              </div>
            )}

            {/* Members List */}
            {filteredMembers.length > 0 ? (
              <div className="divide-y divide-gray-100">
                {filteredMembers.map((member, idx) => (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="px-6 py-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">{member.name}</h3>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                          <div className="flex items-center gap-1">
                            <Mail size={14} />
                            {member.email}
                          </div>
                          {member.grade && (
                            <span className="px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 text-xs font-medium">
                              {member.grade}학년
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 text-xs text-gray-400">
                        <Calendar size={12} />
                        {formatDate(member.created_at)}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="px-6 py-8 text-center text-gray-500">
                부원이 없습니다.
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}
