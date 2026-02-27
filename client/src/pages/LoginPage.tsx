import { useState, useEffect } from 'react';
import { useLocation } from 'wouter';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mail, Lock, User, Eye, EyeOff, Loader2, BookOpen,
  AlertCircle, CheckCircle, GraduationCap, KeyRound, ChevronDown,
} from 'lucide-react';
import { supabase, type Grade } from '@/lib/supabase';

type Tab = 'login' | 'signup';

const GRADES: Grade[] = ['1학년', '2학년', '3학년'];

export default function LoginPage() {
  const [, setLocation] = useLocation();
  const [tab, setTab] = useState<Tab>('login');

  // 로그인 상태
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginShowPw, setLoginShowPw] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // 회원가입 상태
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupConfirm, setSignupConfirm] = useState('');
  const [signupGrade, setSignupGrade] = useState<Grade | ''>('');
  const [signupCode, setSignupCode] = useState('');
  const [signupShowPw, setSignupShowPw] = useState(false);
  const [signupLoading, setSignupLoading] = useState(false);
  const [signupError, setSignupError] = useState('');
  const [signupSuccess, setSignupSuccess] = useState(false);

  // 이미 로그인된 경우 홈으로 이동
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setLocation('/');
    });
  }, [setLocation]);

  function switchTab(t: Tab) {
    setTab(t);
    setLoginError('');
    setSignupError('');
    setSignupSuccess(false);
  }

  // 로그인 처리
  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: loginEmail.trim(),
      password: loginPassword,
    });
    setLoginLoading(false);
    if (error) {
      if (error.message.includes('Invalid login credentials')) {
        setLoginError('이메일 또는 비밀번호가 올바르지 않습니다.');
      } else if (error.message.includes('Email not confirmed')) {
        setLoginError('이메일 인증이 필요합니다. 받은 편지함을 확인해 주세요.');
      } else {
        setLoginError(error.message);
      }
    } else {
      setLocation('/');
    }
  }

  // 초대 코드 검증
  async function validateInviteCode(code: string): Promise<boolean> {
    const { data, error } = await supabase
      .from('invite_codes')
      .select('id, is_active')
      .eq('code', code.trim().toUpperCase())
      .eq('is_active', true)
      .single();
    if (error || !data) return false;
    return true;
  }

  // 회원가입 처리
  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    setSignupError('');

    if (!signupName.trim()) {
      setSignupError('이름을 입력해 주세요.');
      return;
    }
    if (!signupGrade) {
      setSignupError('학년을 선택해 주세요.');
      return;
    }
    if (signupPassword.length < 6) {
      setSignupError('비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }
    if (signupPassword !== signupConfirm) {
      setSignupError('비밀번호가 일치하지 않습니다.');
      return;
    }
    if (!signupCode.trim()) {
      setSignupError('관리자 초대 코드를 입력해 주세요.');
      return;
    }

    setSignupLoading(true);

    // 초대 코드 검증
    const isValidCode = await validateInviteCode(signupCode);
    if (!isValidCode) {
      setSignupError('유효하지 않은 초대 코드입니다. 관리자에게 문의하세요.');
      setSignupLoading(false);
      return;
    }

    const { error } = await supabase.auth.signUp({
      email: signupEmail.trim(),
      password: signupPassword,
      options: {
        data: {
          full_name: signupName.trim(),
          name: signupName.trim(),
          grade: signupGrade,
        },
      },
    });
    setSignupLoading(false);

    if (error) {
      if (
        error.message.includes('already registered') ||
        error.message.includes('already been registered') ||
        error.message.includes('User already registered')
      ) {
        setSignupError('이미 사용 중인 이메일입니다.');
      } else {
        setSignupError(error.message);
      }
    } else {
      setSignupSuccess(true);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-14 h-14 bg-indigo-600 rounded-2xl mb-4 shadow-lg shadow-indigo-200">
            <BookOpen size={26} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">동아리 노트</h1>
          <p className="text-sm text-gray-500 mt-1">학교 동아리 활동을 기록하고 공유하세요</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          {/* Tabs */}
          <div className="flex border-b border-gray-100">
            {(['login', 'signup'] as Tab[]).map(t => (
              <button
                key={t}
                type="button"
                onClick={() => switchTab(t)}
                className={`flex-1 py-3.5 text-sm font-medium transition-colors ${
                  tab === t
                    ? 'text-indigo-600 border-b-2 border-indigo-600 bg-indigo-50/50'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {t === 'login' ? '로그인' : '회원가입'}
              </button>
            ))}
          </div>

          <div className="p-6">
            <AnimatePresence mode="wait">
              {/* ── 로그인 탭 ── */}
              {tab === 'login' && (
                <motion.form
                  key="login"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 10 }}
                  transition={{ duration: 0.2 }}
                  onSubmit={handleLogin}
                  className="flex flex-col gap-4"
                >
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">이메일</label>
                    <div className="relative">
                      <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={e => setLoginEmail(e.target.value)}
                        placeholder="example@email.com"
                        required
                        autoComplete="email"
                        className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1.5">비밀번호</label>
                    <div className="relative">
                      <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input
                        type={loginShowPw ? 'text' : 'password'}
                        value={loginPassword}
                        onChange={e => setLoginPassword(e.target.value)}
                        placeholder="비밀번호를 입력하세요"
                        required
                        autoComplete="current-password"
                        className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
                      />
                      <button
                        type="button"
                        onClick={() => setLoginShowPw(v => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                      >
                        {loginShowPw ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>

                  {loginError && (
                    <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-3 py-2.5 rounded-lg">
                      <AlertCircle size={13} className="shrink-0" />
                      {loginError}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors disabled:opacity-60 mt-1"
                  >
                    {loginLoading && <Loader2 size={15} className="animate-spin" />}
                    로그인
                  </button>

                  <p className="text-center text-xs text-gray-400">
                    계정이 없으신가요?{' '}
                    <button
                      type="button"
                      onClick={() => switchTab('signup')}
                      className="text-indigo-600 hover:underline font-medium"
                    >
                      회원가입
                    </button>
                  </p>
                </motion.form>
              )}

              {/* ── 회원가입 탭 ── */}
              {tab === 'signup' && (
                <motion.div
                  key="signup"
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {signupSuccess ? (
                    <div className="flex flex-col items-center gap-3 py-6 text-center">
                      <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
                        <CheckCircle size={28} className="text-green-600" />
                      </div>
                      <h3 className="font-semibold text-gray-900">가입 완료!</h3>
                      <p className="text-sm text-gray-500 leading-relaxed">
                        <strong>{signupEmail}</strong>로 인증 메일을 발송했습니다.<br />
                        메일함을 확인하고 인증 링크를 클릭해 주세요.
                      </p>
                      <button
                        type="button"
                        onClick={() => switchTab('login')}
                        className="mt-2 px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-medium hover:bg-indigo-700 transition-colors"
                      >
                        로그인하러 가기
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSignup} className="flex flex-col gap-4">
                      {/* 이름 */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">이름</label>
                        <div className="relative">
                          <User size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type="text"
                            value={signupName}
                            onChange={e => setSignupName(e.target.value)}
                            placeholder="홍길동"
                            required
                            autoComplete="name"
                            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
                          />
                        </div>
                      </div>

                      {/* 학년 선택 */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">학년</label>
                        <div className="relative">
                          <GraduationCap size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                          <select
                            value={signupGrade}
                            onChange={e => setSignupGrade(e.target.value as Grade | '')}
                            required
                            className="w-full pl-9 pr-8 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition appearance-none cursor-pointer"
                          >
                            <option value="" disabled>학년을 선택하세요</option>
                            {GRADES.map(g => (
                              <option key={g} value={g}>{g}</option>
                            ))}
                          </select>
                          <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                        </div>
                      </div>

                      {/* 이메일 */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">이메일</label>
                        <div className="relative">
                          <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type="email"
                            value={signupEmail}
                            onChange={e => setSignupEmail(e.target.value)}
                            placeholder="example@email.com"
                            required
                            autoComplete="email"
                            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
                          />
                        </div>
                      </div>

                      {/* 비밀번호 */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">
                          비밀번호 <span className="text-gray-400 font-normal">(6자 이상)</span>
                        </label>
                        <div className="relative">
                          <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type={signupShowPw ? 'text' : 'password'}
                            value={signupPassword}
                            onChange={e => setSignupPassword(e.target.value)}
                            placeholder="비밀번호를 입력하세요"
                            required
                            minLength={6}
                            autoComplete="new-password"
                            className="w-full pl-9 pr-10 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition"
                          />
                          <button
                            type="button"
                            onClick={() => setSignupShowPw(v => !v)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            {signupShowPw ? <EyeOff size={15} /> : <Eye size={15} />}
                          </button>
                        </div>
                      </div>

                      {/* 비밀번호 확인 */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">비밀번호 확인</label>
                        <div className="relative">
                          <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type={signupShowPw ? 'text' : 'password'}
                            value={signupConfirm}
                            onChange={e => setSignupConfirm(e.target.value)}
                            placeholder="비밀번호를 다시 입력하세요"
                            required
                            autoComplete="new-password"
                            className={`w-full pl-9 pr-4 py-2.5 rounded-lg border text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition ${
                              signupConfirm && signupPassword !== signupConfirm
                                ? 'border-red-300 focus:ring-red-500/30 focus:border-red-400'
                                : 'border-gray-200 focus:ring-indigo-500/30 focus:border-indigo-400'
                            }`}
                          />
                        </div>
                        {signupConfirm && signupPassword !== signupConfirm && (
                          <p className="text-xs text-red-500 mt-1">비밀번호가 일치하지 않습니다.</p>
                        )}
                      </div>

                      {/* 관리자 초대 코드 */}
                      <div>
                        <label className="block text-xs font-medium text-gray-600 mb-1.5">
                          관리자 초대 코드
                          <span className="ml-1 text-gray-400 font-normal">(관리자에게 문의)</span>
                        </label>
                        <div className="relative">
                          <KeyRound size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                          <input
                            type="text"
                            value={signupCode}
                            onChange={e => setSignupCode(e.target.value.toUpperCase())}
                            placeholder="초대 코드를 입력하세요"
                            required
                            className="w-full pl-9 pr-4 py-2.5 rounded-lg border border-gray-200 text-sm text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition tracking-widest font-mono"
                          />
                        </div>
                      </div>

                      {/* 에러 */}
                      {signupError && (
                        <div className="flex items-center gap-2 text-xs text-red-600 bg-red-50 px-3 py-2.5 rounded-lg">
                          <AlertCircle size={13} className="shrink-0" />
                          {signupError}
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={signupLoading}
                        className="flex items-center justify-center gap-2 w-full py-2.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium transition-colors disabled:opacity-60 mt-1"
                      >
                        {signupLoading && <Loader2 size={15} className="animate-spin" />}
                        회원가입
                      </button>

                      <p className="text-center text-xs text-gray-400">
                        이미 계정이 있으신가요?{' '}
                        <button
                          type="button"
                          onClick={() => switchTab('login')}
                          className="text-indigo-600 hover:underline font-medium"
                        >
                          로그인
                        </button>
                      </p>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <p className="text-center text-xs text-gray-400 mt-5">
          로그인하면{' '}
          <span className="text-gray-600">이용약관</span> 및{' '}
          <span className="text-gray-600">개인정보처리방침</span>에 동의하게 됩니다.
        </p>
      </motion.div>
    </div>
  );
}
