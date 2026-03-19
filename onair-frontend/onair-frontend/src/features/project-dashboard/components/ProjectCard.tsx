import { useMemo, useState } from 'react';
import { Card } from '@/shared/components/ui/Card';
import { Badge } from '@/shared/components/ui/badge';
import { Button } from '@/shared/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu';
import { Loader2, MoreVertical, Edit, Eye, Trash2, FileAudio, Play } from 'lucide-react';
import type { NormalizedDashboardProject } from '../types/dashboard.types';

interface ProjectCardProps {
  project: NormalizedDashboardProject & { thumbnail?: string };
  isDark: boolean;
  isBusy?: boolean;
  onEdit?: (project: NormalizedDashboardProject) => void;
  onView?: (project: NormalizedDashboardProject) => void;
  onRename?: (project: NormalizedDashboardProject) => void;
  onDelete?: (project: NormalizedDashboardProject) => void;
  onCardClick?: (project: NormalizedDashboardProject) => void; 
}

const formatUpdatedLabel = (updatedAt: string) => {
  if (!updatedAt) return '업데이트 정보 없음';
  try {
    const date = new Date(updatedAt);
    return new Intl.DateTimeFormat('ko-KR', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(date);
  } catch {
    return updatedAt;
  }
};

export function ProjectCard({
  project,
  isDark,
  isBusy = false,
  onEdit,
  onView,
  onRename,
  onDelete,
  onCardClick, 

}: ProjectCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-card';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const thumbnailBg = isDark ? 'bg-[#2A2A2A]' : 'bg-muted';
  const isCustomProject = project.projectType === 'custom';

  const lastUpdatedLabel = useMemo(() => formatUpdatedLabel(project.updatedAt), [project.updatedAt]);

  const getStatusBadge = () => {
  return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">완료</Badge>;
};

  const handleCardClick = (e: React.MouseEvent) => {
    // 드롭다운 메뉴 클릭은 무시
    if ((e.target as HTMLElement).closest('[role="menu"]')) {
      return;
    }
    onCardClick?.(project);
  };

  return (
    <Card
      className={`${bgColor} border ${borderColor} overflow-hidden transition-all duration-200 relative ${
        isHovered ? 'transform scale-105 shadow-xl' : ''
      }${onCardClick ? 'cursor-pointer' : ''}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={handleCardClick} 
    >
      {/* Thumbnail */}
      <div className={`relative ${thumbnailBg} aspect-video flex items-center justify-center group cursor-pointer`}>
        {project.thumbnail ? (
          <img src={project.thumbnail} alt={project.title} className="w-full h-full object-cover" />
        ) : (
          <FileAudio className={`w-16 h-16 ${textSecondary}`} />
        )}
        {isHovered && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-[#00AEEF] flex items-center justify-center">
              <Play className="w-6 h-6 text-white ml-0.5" />
            </div>
          </div>
        )}
      </div>

      {isBusy && (
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-10">
          <Loader2 className="w-6 h-6 text-white animate-spin" />
        </div>
      )}

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className={`${textPrimary} truncate flex-1`}>{project.title}</h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={`h-8 w-8 p-0 ${textSecondary} hover:${textPrimary}`}
                disabled={isBusy}
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}
              align="end"
            >
              {isCustomProject && (
                <DropdownMenuItem
                  className={isDark ? 'hover:bg-[#333333]' : ''}
                  onClick={() => onEdit?.(project)}
                  disabled={isBusy}
                >
                  <Edit className="w-4 h-4 mr-2" />
                  워크플로우 편집
                </DropdownMenuItem>
              )}
              {project.status === 'completed' && (
                <DropdownMenuItem
                  className={isDark ? 'hover:bg-[#333333]' : ''}
                  onClick={() => onView?.(project)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  결과 보기
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                className={isDark ? 'hover:bg-[#333333]' : ''}
                onClick={() => onRename?.(project)}
                disabled={isBusy}
              >
                <Edit className="w-4 h-4 mr-2" />
                이름 바꾸기
              </DropdownMenuItem>
              <DropdownMenuSeparator className={isDark ? 'bg-[#404040]' : ''} />
              <DropdownMenuItem
                className={`text-red-500 ${isDark ? 'hover:bg-[#333333]' : ''}`}
                onClick={() => onDelete?.(project)}
                disabled={isBusy}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                삭제
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <p className={`text-xs ${textSecondary} mb-3`}>{lastUpdatedLabel}</p>

        <div className="flex items-center justify-between">
          {getStatusBadge()}
        </div>
      </div>
    </Card>
  );
}

