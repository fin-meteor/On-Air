import React, { useState } from 'react';
import { 
  Play, 
  Square, 
  Undo2, 
  Redo2, 
  Save, 
  FolderOpen, 
  ChevronDown,
  User,
  Eye
} from 'lucide-react';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { ThemeToggle } from './ThemeToggle';

interface TopToolbarProps {
  onRun: () => void;
  onStop: () => void;
  isDark: boolean;
  onThemeToggle: () => void;
  onBack?: () => void;
  onViewResults?: () => void;
  onOpenTemplates?: () => void;
}

export function TopToolbar({ onRun, onStop, isDark, onThemeToggle, onBack, onViewResults, onOpenTemplates }: TopToolbarProps) {
  const [projectName, setProjectName] = useState('ON-AIR 워크플로우');
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className={`h-14 flex items-center px-4 justify-between border-b ${
      isDark 
        ? 'bg-[#121212] border-[#2A2A2A]' 
        : 'bg-white border-border'
    }`}>
      {/* Left: Project Name */}
      <div className="flex items-center gap-4 flex-1">
        {onBack && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onBack}
            className={isDark ? 'text-[#A0A0A0] hover:text-[#E0E0E0]' : ''}
          >
            ←
          </Button>
        )}
        {isEditing ? (
          <input
            type="text"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            onBlur={() => setIsEditing(false)}
            onKeyDown={(e) => e.key === 'Enter' && setIsEditing(false)}
            className={`border rounded px-3 py-1 outline-none ${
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
        <Button
          onClick={onRun}
          className="bg-[#00AEEF] hover:bg-[#0099D6] text-white h-9 px-6"
        >
          <Play className="w-4 h-4 mr-2" />
          실행
        </Button>
        <Button
          onClick={onStop}
          variant="outline"
          className={`h-9 ${
            isDark
              ? 'bg-transparent border-[#333333] text-[#E0E0E0] hover:bg-[#242424]'
              : ''
          }`}
        >
          <Square className="w-4 h-4 mr-2" />
          중지
        </Button>
        <div className={`w-px h-6 mx-2 ${isDark ? 'bg-[#333333]' : 'bg-border'}`} />
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 ${
            isDark
              ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]'
              : ''
          }`}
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
        >
          <Redo2 className="w-4 h-4" />
        </Button>
      </div>

      {/* Right: Management Buttons */}
      <div className="flex items-center gap-2 flex-1 justify-end">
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
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 ${
            isDark
              ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]'
              : ''
          }`}
        >
          <Save className="w-4 h-4" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className={`h-9 w-9 ${
            isDark
              ? 'text-[#A0A0A0] hover:text-[#E0E0E0] hover:bg-[#242424]'
              : ''
          }`}
        >
          <FolderOpen className="w-4 h-4" />
        </Button>
        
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
              로그아웃
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
