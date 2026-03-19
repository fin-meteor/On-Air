import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/shared/components/ui/button';
import { Input } from '@/shared/components/ui/input';
import { Label } from '@/shared/components/ui/Label';
import { Checkbox } from '@/shared/components/ui/checkbox';
import { Zap, Eye, EyeOff, Check, X, ArrowRight, Sparkles, Radio } from 'lucide-react';
import { signup } from '../api/authService';
import { useAuthStore } from '@/stores';

/**
 * 회원가입 페이지 - 새로운 디자인
 * 좌우 분할 레이아웃: 왼쪽(브랜딩), 오른쪽(회원가입 폼)
 */
export function SignupPage() {
  const navigate = useNavigate();
  const { setUser, setAuthenticated } = useAuthStore();
  
  const [loginId, setLoginId] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // 비밀번호 강도 계산
  const getPasswordStrength = () => {
    if (!password) return null;
    if (password.length < 6) return { text: '약함', color: 'text-red-600', bg: 'bg-red-100' };
    if (password.length < 10) return { text: '보통', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { text: '강함', color: 'text-green-600', bg: 'bg-green-100' };
  };

  const passwordStrength = getPasswordStrength();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('비밀번호가 일치하지 않습니다.');
      return;
    }

    if (!agreeTerms || !agreePrivacy) {
      setError('약관에 동의해주세요.');
      return;
    }

    if (password.length < 6) {
      setError('비밀번호는 최소 6자 이상이어야 합니다.');
      return;
    }

    setIsLoading(true);

    try {
      await signup({ loginId, password, name });
      navigate('/login', { 
        state: { message: '회원가입이 완료되었습니다. 로그인해주세요.' }
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : '회원가입에 실패했습니다.';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  // 테스트 계정으로 바로 시작
  const handleTestStart = () => {
    const testUser = {
      id: 1,
      loginId: 'testuser',
      name: '테스트 사용자'
    };
    
    setUser(testUser);
    setAuthenticated(true);
    
    // 대시보드로 이동
    navigate('/dashboard');
  };

  // 테스트 계정으로 결과 페이지로 바로 이동
  const handleTestStartToResults = () => {
    const testUser = {
      id: 1,
      loginId: 'testuser',
      name: '테스트 사용자'
    };
    
    setUser(testUser);
    setAuthenticated(true);
    
    // 결과 페이지로 바로 이동
    navigate('/project/test-project-001/results');
  };

  return (
    <div className="min-h-screen flex">
      {/* 왼쪽: 브랜딩 영역 */}
      <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-purple-700 relative overflow-hidden">
        {/* 배경 패턴 */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute inset-0" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
        </div>

        {/* 플로팅 요소들 */}
        <div className="absolute top-24 right-20 w-20 h-20 bg-white/10 rounded-2xl backdrop-blur-sm animate-float" style={{ animationDelay: '0s' }} />
        <div className="absolute top-48 left-32 w-16 h-16 bg-white/10 rounded-full backdrop-blur-sm animate-float" style={{ animationDelay: '1.5s' }} />
        <div className="absolute bottom-32 right-32 w-24 h-24 bg-white/10 rounded-3xl backdrop-blur-sm animate-float" style={{ animationDelay: '2.5s' }} />

        {/* 콘텐츠 */}
        <div className="relative z-10 flex flex-col justify-center px-16 text-white w-full">
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-2xl">
                <Zap className="w-8 h-8 text-blue-600" />
              </div>
              <span className="text-4xl font-bold">ON-AIR</span>
            </div>
            <h1 className="text-5xl font-bold mb-4 leading-tight">
              지금 바로<br />
              시작하세요
            </h1>
            <p className="text-xl text-blue-100 leading-relaxed">
              무료로 가입하고 AI 더빙의<br />
              모든 기능을 경험해보세요
            </p>
          </div>

          <div className="space-y-4 mt-8">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <Check className="w-5 h-5" />
              </div>
              <span className="text-lg">무료 체험 가능</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <Sparkles className="w-5 h-5" />
              </div>
              <span className="text-lg">드래그 앤 드롭 워크플로우</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                <Radio className="w-5 h-5" />
              </div>
              <span className="text-lg">실시간 품질 분석</span>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0px); }
            50% { transform: translateY(-20px); }
          }
          .animate-float {
            animation: float 3s ease-in-out infinite;
          }
        `}</style>
      </div>

      {/* 오른쪽: 회원가입 폼 */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-gray-50">
        <div className="w-full max-w-md">
          {/* 모바일용 로고 */}
          <div className="lg:hidden flex items-center justify-center gap-2 mb-8">
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold text-gray-900">ON-AIR</span>
          </div>

          <div className="bg-white rounded-3xl shadow-xl p-10 border border-gray-100">
            <div className="mb-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-2">계정 만들기</h2>
              <p className="text-gray-600">간편하게 가입하고 시작하세요</p>
            </div>

            {error && (
              <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg">
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="loginId" className="text-sm font-semibold text-gray-700 mb-2 block">
                  아이디
                </Label>
                <Input
                  id="loginId"
                  type="text"
                  placeholder="영문, 숫자 조합 4-16자"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  className="h-11 text-base border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  required
                  minLength={4}
                  maxLength={16}
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="name" className="text-sm font-semibold text-gray-700 mb-2 block">
                  이름
                </Label>
                <Input
                  id="name"
                  type="text"
                  placeholder="홍길동"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-11 text-base border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-all"
                  required
                  disabled={isLoading}
                />
              </div>

              <div>
                <Label htmlFor="password" className="text-sm font-semibold text-gray-700 mb-2 block">
                  비밀번호
                </Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    placeholder="최소 6자 이상"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-11 text-base border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 pr-12 transition-all"
                    required
                    minLength={6}
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    disabled={isLoading}
                    tabIndex={-1}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {passwordStrength && (
                  <div className="mt-2 flex items-center gap-2">
                    <span className={`text-xs font-medium px-2 py-1 rounded ${passwordStrength.bg} ${passwordStrength.color}`}>
                      {passwordStrength.text}
                    </span>
                  </div>
                )}
              </div>

              <div>
                <Label htmlFor="confirmPassword" className="text-sm font-semibold text-gray-700 mb-2 block">
                  비밀번호 확인
                </Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    placeholder="비밀번호 재입력"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="h-11 text-base border-gray-200 focus:border-blue-500 focus:ring-2 focus:ring-blue-200 pr-12 transition-all"
                    required
                    disabled={isLoading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                    disabled={isLoading}
                    tabIndex={-1}
                  >
                    {showConfirmPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                {confirmPassword && (
                  <div className="mt-2">
                    {password === confirmPassword ? (
                      <p className="text-xs text-green-600 flex items-center gap-1">
                        <Check className="w-3 h-3" />
                        비밀번호가 일치합니다
                      </p>
                    ) : (
                      <p className="text-xs text-red-600 flex items-center gap-1">
                        <X className="w-3 h-3" />
                        비밀번호가 일치하지 않습니다
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div className="space-y-3 pt-4">
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="terms"
                    checked={agreeTerms}
                    onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
                    disabled={isLoading}
                    className="mt-0.5"
                  />
                  <label htmlFor="terms" className="text-sm text-gray-700 cursor-pointer leading-relaxed">
                    <a href="#" className="text-blue-600 hover:underline font-medium">
                      이용약관
                    </a>
                    에 동의합니다 (필수)
                  </label>
                </div>
                <div className="flex items-start gap-3">
                  <Checkbox
                    id="privacy"
                    checked={agreePrivacy}
                    onCheckedChange={(checked) => setAgreePrivacy(checked as boolean)}
                    disabled={isLoading}
                    className="mt-0.5"
                  />
                  <label htmlFor="privacy" className="text-sm text-gray-700 cursor-pointer leading-relaxed">
                    <a href="#" className="text-blue-600 hover:underline font-medium">
                      개인정보 처리방침
                    </a>
                    에 동의합니다 (필수)
                  </label>
                </div>
              </div>

              <Button
                type="submit"
                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all mt-6"
                disabled={!agreeTerms || !agreePrivacy || isLoading}
              >
                {isLoading ? (
                  '회원가입 중...'
                ) : (
                  <>
                    회원가입
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </form>

            {/* 테스트 계정 버튼들 */}
            <div className="mt-4 space-y-2">
              <Button
                type="button"
                onClick={handleTestStart}
                variant="outline"
                className="w-full h-12 text-base font-semibold border-2 border-blue-200 text-blue-600 hover:bg-blue-50 transition-all"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                테스트 계정으로 바로 시작
              </Button>
              <Button
                type="button"
                onClick={handleTestStartToResults}
                variant="outline"
                className="w-full h-11 text-sm font-semibold border-2 border-purple-200 text-purple-600 hover:bg-purple-50 transition-all"
              >
                <Radio className="w-4 h-4 mr-2" />
                결과 페이지로 바로가기
              </Button>
            </div>

            <div className="mt-8 text-center">
              <p className="text-sm text-gray-600">
                이미 계정이 있으신가요?{' '}
                <Link
                  to="/login"
                  className="font-semibold text-blue-600 hover:text-blue-700 hover:underline transition-all"
                >
                  로그인
                </Link>
              </p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/')}
              className="text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              ← 홈으로 돌아가기
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
