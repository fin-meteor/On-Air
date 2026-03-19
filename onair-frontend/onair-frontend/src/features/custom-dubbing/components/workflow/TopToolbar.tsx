import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Play,
  // Undo2,
  // Redo2,
  User,
  Eye,
  Loader2,
  ArrowLeft,
  Save
} from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { ThemeToggle } from './ThemeToggle';

interface TopToolbarProps {
  onRun: () => void;
  onSave: () => void;
  isDark: boolean;
  onThemeToggle: () => void;
  onBack?: () => void;
  onViewResults?: () => void;
  onOpenTemplates?: () => void;
  isExecuting?: boolean;
  isSaved?: boolean;
  hasUnsavedChanges?: boolean;
}

export function TopToolbar({
  onRun,
  onSave,
  isDark,
  onThemeToggle,
  onBack,
  onViewResults,
  onOpenTemplates,
  isExecuting = false,
  isSaved = false,
  hasUnsavedChanges = false
}: TopToolbarProps) {
  const navigate = useNavigate();
  const [projectName, setProjectName] = useState('커스텀 더빙 워크플로우');
  const [isEditing, setIsEditing] = useState(false);

  const handleBack = () => {
    if (onBack) {
      onBack();
    } else {
      navigate(-1); // 기본적으로 브라우저 뒤로가기
    }
  };

  return (
    <div className={`h-14 flex items-center px-4 justify-between border-b ${
      isDark 
        ? 'bg-[#121212] border-[#2A2A2A]' 
        : 'bg-white border-border'
    }`}>
      {/* Left: Project Name */}
      <div className="flex items-center gap-4 flex-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleBack}
          className={`${isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]' : ''}`}
          title="뒤로 가기"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        {isEditing ? (
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            onBlur={() => setIsEditing(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
            className={`border rounded px-3 py-1 outline-none transition-colors ${
              isDark
                ? 'bg-[#242424] border-[#333333] text-[#E0E0E0] focus:border-[#00AEEF]'
                : 'bg-white border-input text-foreground focus:border-ring'
            }`}
            autoFocus
          />
        ) : (
          <div 
            onClick={() => setIsEditing(true)}
            className={`cursor-pointer transition-colors ${
              isDark 
                ? 'text-[#E0E0E0] hover:text-[#00AEEF]' 
                : 'text-foreground hover:text-primary'
            }`}
          >
            {projectName}
          </div>
        )}
      </div>

      {/* Center: Control Buttons */}
      <div className="flex items-center gap-2 flex-1 justify-center">
        {/* Run Button */}
        {isExecuting ? (
          <Button
            onClick={onRun}
            disabled
            className="bg-[#00AEEF] hover:bg-[#0099D6] text-white h-9 px-6 disabled:opacity-50"
          >
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            실행 중...
          </Button>
        ) : (
          <Button
            onClick={onRun}
            className="bg-[#00AEEF] hover:bg-[#0099D6] text-white h-9 px-6"
          >
            <Play className="w-4 h-4 mr-2" />
            실행
          </Button>
        )}

        {/* <div className={`w-px h-6 mx-2 ${isDark ? 'bg-[#333333]' : 'bg-border'}`} />
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 ${
            isDark
              ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]'
              : ''
          }`}
          title="실행 취소"
        >
          <Undo2 className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 ${
            isDark
              ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]'
              : ''
          }`}
          title="다시 실행"
        >
          <Redo2 className="w-4 h-4" />
        </Button> */}
      </div>

      {/* Right: Management Buttons */}
      <div className="flex items-center gap-2 flex-1 justify-end">
        {/* Save Button */}
        <Button
          onClick={onSave}
          variant="outline"
          className={`h-9 ${
            isDark
              ? 'bg-transparent border-[#333333] text-[#E0E0E0] hover:bg-[#242424]'
              : ''
          } ${hasUnsavedChanges ? 'border-orange-500 text-orange-500' : ''}`}
          title={isSaved ? '저장됨' : hasUnsavedChanges ? '저장되지 않은 변경사항이 있습니다' : '저장'}
        >
          <Save className="w-4 h-4 mr-2" />
          {isSaved ? '저장됨' : '저장'}
        </Button>

        {onViewResults && (
          <Button
            onClick={onViewResults}
            variant="outline"
            className={`h-9 ${
              isDark
                ? 'bg-transparent border-[#333333] text-[#E0E0E0] hover:bg-[#242424]'
                : ''
            }`}
          >
            <Eye className="w-4 h-4 mr-2" />
            결과 보기
          </Button>
        )}
        
        {onOpenTemplates && (
          <Button
            onClick={onOpenTemplates}
            variant="outline"
            className={`h-9 ${
              isDark
                ? 'bg-transparent border-[#333333] text-[#E0E0E0] hover:bg-[#242424]'
                : ''
            }`}
          >
            템플릿
          </Button>
        )}

        <ThemeToggle isDark={isDark} onToggle={onThemeToggle} />

        <div className={`w-px h-6 mx-2 ${isDark ? 'bg-[#333333]' : 'bg-border'}`} />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className={`h-9 w-9 rounded-full ${
                isDark
                  ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]'
                  : ''
              }`}
            >
              <User className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent className={isDark ? 'bg-[#242424] border-[#333333] text-[#E0E0E0]' : ''} align="end">
            <DropdownMenuItem className={isDark ? 'hover:bg-[#2A2A2A] focus:bg-[#2A2A2A]' : ''}>
              계정 설정
            </DropdownMenuItem>
            <DropdownMenuItem className={isDark ? 'hover:bg-[#2A2A2A] focus:bg-[#2A2A2A]' : ''}>
              워크플로우 내보내기
            </DropdownMenuItem>
            <DropdownMenuItem className={isDark ? 'hover:bg-[#2A2A2A] focus:bg-[#2A2A2A]' : ''}>
              로그아웃
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
