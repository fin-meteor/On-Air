import { Home, LogOut, Radio, Sun, Moon } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar';

interface SidebarProps {
  isDark: boolean;
  currentPage?: string;
  onNavigate?: (page: string) => void;
  onThemeToggle?: () => void;
  onLogout?: () => void;
  userName?: string | null;
  userId?: string | null;
  userEmail?: string | null;
}

export function Sidebar({
  isDark,
  currentPage = 'dashboard',
  onNavigate,
  onThemeToggle,
  onLogout,
  userName,
  userId,
  userEmail,
}: SidebarProps) {
  const bgColor = isDark ? 'bg-[#1A1A1A]' : 'bg-card';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const hoverBg = isDark ? 'hover:bg-[#242424]' : 'hover:bg-muted';

  const menuItems = [
    { id: 'dashboard', icon: Home, label: '대시보드' },
  ];

  const displayName = userName ?? '사용자';
  const displayIdentifier = userId ?? userEmail ?? 'ID 정보 없음';
  const avatarFallback = displayName.trim().slice(0, 1) || 'O';

  return (
    <div className={`w-64 ${bgColor} border-r ${borderColor} flex flex-col h-screen`}>
      {/* Logo/Brand */}
      <div className={`p-6 border-b ${borderColor}`}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#00AEEF] to-[#0088CC] rounded-lg flex items-center justify-center">
            <Radio className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className={`text-xl ${textPrimary}`}>ON-AIR</h1>
            <p className={`text-xs ${textSecondary}`}>AI 더빙 스튜디오</p>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <nav className="flex-1 p-4">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <li key={item.id}>
                <button
                  onClick={() => onNavigate?.(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-[#00AEEF]/10 text-[#00AEEF]'
                      : `${textSecondary} ${hoverBg}`
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </button>
              </li>
            );
          })}
        </ul>

        {/* Theme Toggle */}
        {onThemeToggle && (
          <div className={`mt-4 pt-4 border-t ${borderColor}`}>
            <Button
              variant="ghost"
              size="sm"
              onClick={onThemeToggle}
              aria-label={isDark ? '라이트 모드로 전환' : '다크 모드로 전환'}
              className={`w-full justify-start gap-3 ${textSecondary} ${hoverBg}`}
            >
              {isDark ? (
                <>
                  <Sun className="w-5 h-5" />
                  <span>라이트 모드</span>
                </>
              ) : (
                <>
                  <Moon className="w-5 h-5" />
                  <span>다크 모드</span>
                </>
              )}
            </Button>
          </div>
        )}
      </nav>

      {/* User Profile */}
      <div className={`p-4 border-t ${borderColor}`}>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg ${hoverBg} transition-colors`}>
              <Avatar className="w-9 h-9">
                <AvatarFallback className="bg-[#00AEEF] text-white">{avatarFallback}</AvatarFallback>
              </Avatar>
              <div className="flex-1 text-left">
                <div className={`text-sm ${textPrimary}`}>{displayName}</div>
                <div className={`text-xs ${textSecondary}`}>{displayIdentifier}</div>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent 
            className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : 'bg-white border-border'}
            align="end"
          >
            <DropdownMenuItem 
              className={isDark ? 'hover:bg-[#333333]' : ''}
              onClick={onLogout}
            >
              <LogOut className="w-4 h-4 mr-2" />
              로그아웃
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

