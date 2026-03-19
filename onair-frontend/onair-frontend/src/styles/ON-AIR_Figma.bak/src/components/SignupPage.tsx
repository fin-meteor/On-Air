import { useState } from "react";
import { motion } from "motion/react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Checkbox } from "./ui/checkbox";
import { Zap, ArrowLeft, Eye, EyeOff, Check } from "lucide-react";

interface SignupPageProps {
  onBack: () => void;
  onSignup: () => void;
  onLogin: () => void;
}

export function SignupPage({ onBack, onSignup, onLogin }: SignupPageProps) {
  const [username, setUsername] = useState("");
  const [name, setName] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [agreePrivacy, setAgreePrivacy] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      alert("비밀번호가 일치하지 않습니다.");
      return;
    }
    if (!agreeTerms || !agreePrivacy) {
      alert("약관에 동의해주세요.");
      return;
    }
    // 실제로는 여기서 회원가입 로직 실행
    onSignup();
  };

  const passwordStrength = password.length > 0 ? (
    password.length < 6 ? "약함" :
    password.length < 10 ? "보통" :
    "강함"
  ) : "";

  const passwordStrengthColor = 
    passwordStrength === "약함" ? "text-red-600" :
    passwordStrength === "보통" ? "text-yellow-600" :
    "text-green-600";

  return (
    <div className="min-h-screen bg-gradient-to-b from-purple-50 via-white to-white flex items-center justify-center px-6 py-12" style={{ fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif' }}>
      {/* Back Button */}
      <Button
        variant="ghost"
        className="fixed top-6 left-6 text-gray-600 hover:text-gray-900 hover:bg-gray-100"
        onClick={onBack}
      >
        <ArrowLeft className="w-4 h-4 mr-2" />
        돌아가기
      </Button>

      {/* Signup Card */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        {/* Logo */}
        <div className="flex items-center justify-center gap-2 mb-12">
          <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl text-gray-900" style={{ fontWeight: 700 }}>ON-AIR</span>
        </div>

        {/* Signup Form */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-xl p-10">
          <h1 className="text-3xl text-gray-900 mb-3" style={{ fontWeight: 700, lineHeight: 1.2 }}>
            회원가입
          </h1>
          <p className="text-gray-600 mb-10" style={{ lineHeight: 1.6 }}>
            ON-AIR에 오신 것을 환영합니다
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Username */}
            <div className="space-y-2">
              <Label htmlFor="username" className="text-gray-900">
                아이디
              </Label>
              <Input
                id="username"
                type="text"
                placeholder="영문, 숫자 조합 4-16자"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="h-12 bg-gray-50 border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                required
                minLength={4}
                maxLength={16}
              />
            </div>

            {/* Name */}
            <div className="space-y-2">
              <Label htmlFor="name" className="text-gray-900">
                이름
              </Label>
              <Input
                id="name"
                type="text"
                placeholder="홍길동"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-12 bg-gray-50 border-gray-200 focus:border-purple-500 focus:ring-purple-500"
                required
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <Label htmlFor="password" className="text-gray-900">
                비밀번호
              </Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-12 bg-gray-50 border-gray-200 focus:border-purple-500 focus:ring-purple-500 pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {passwordStrength && (
                <p className={`text-sm ${passwordStrengthColor}`}>
                  비밀번호 강도: {passwordStrength}
                </p>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <Label htmlFor="confirmPassword" className="text-gray-900">
                비밀번호 확인
              </Label>
              <div className="relative">
                <Input
                  id="confirmPassword"
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="h-12 bg-gray-50 border-gray-200 focus:border-purple-500 focus:ring-purple-500 pr-12"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>
              {confirmPassword && password !== confirmPassword && (
                <p className="text-sm text-red-600">
                  비밀번호가 일치하지 않습니다
                </p>
              )}
              {confirmPassword && password === confirmPassword && (
                <p className="text-sm text-green-600 flex items-center gap-1">
                  <Check className="w-4 h-4" />
                  비밀번호가 일치합니다
                </p>
              )}
            </div>

            {/* Terms Agreement */}
            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-3">
                <Checkbox
                  id="terms"
                  checked={agreeTerms}
                  onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
                  className="mt-1"
                />
                <label htmlFor="terms" className="text-sm text-gray-700 cursor-pointer" style={{ lineHeight: 1.6 }}>
                  <a href="#" className="text-purple-600 hover:text-purple-700">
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
                  className="mt-1"
                />
                <label htmlFor="privacy" className="text-sm text-gray-700 cursor-pointer" style={{ lineHeight: 1.6 }}>
                  <a href="#" className="text-purple-600 hover:text-purple-700">
                    개인정보 처리방침
                  </a>
                  에 동의합니다 (필수)
                </label>
              </div>
            </div>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-12 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white border-0"
              size="lg"
              disabled={!agreeTerms || !agreePrivacy}
            >
              회원가입
            </Button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white text-gray-500">또는</span>
            </div>
          </div>

          {/* Login Link */}
          <div className="text-center">
            <span className="text-gray-600">이미 계정이 있으신가요? </span>
            <button
              onClick={onLogin}
              className="text-purple-600 hover:text-purple-700"
              style={{ fontWeight: 600 }}
            >
              로그인
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
