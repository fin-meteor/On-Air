import React, { useState } from 'react';
import { Card } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../ui/dropdown-menu';
import { MoreVertical, Edit, Eye, Copy, Trash2, FileAudio, Play } from 'lucide-react';

interface ProjectCardProps {
  project: {
    id: string;
    name: string;
    lastModified: string;
    status: 'draft' | 'processing' | 'completed' | 'error';
    thumbnail?: string;
  };
  isDark: boolean;
  onEdit?: (id: string) => void;
  onView?: (id: string) => void;
  onRename?: (id: string) => void;
  onDuplicate?: (id: string) => void;
  onDelete?: (id: string) => void;
}

export function ProjectCard({
  project,
  isDark,
  onEdit,
  onView,
  onRename,
  onDuplicate,
  onDelete,
}: ProjectCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-card';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const thumbnailBg = isDark ? 'bg-[#2A2A2A]' : 'bg-muted';

  const getStatusBadge = () => {
    switch (project.status) {
      case 'draft':
        return <Badge variant="outline" className="border-gray-500 text-gray-400">편집중</Badge>;
      case 'processing':
        return (
          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 animate-pulse">
            처리중
          </Badge>
        );
      case 'completed':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">완료</Badge>;
      case 'error':
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">오류</Badge>;
      default:
        return null;
    }
  };

  return (
    <Card
      className={`${bgColor} border ${borderColor} overflow-hidden transition-all duration-200 ${
        isHovered ? 'transform scale-105 shadow-xl' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Thumbnail */}
      <div className={`relative ${thumbnailBg} aspect-video flex items-center justify-center group cursor-pointer`}>
        {project.thumbnail ? (
          <img src={project.thumbnail} alt={project.name} className="w-full h-full object-cover" />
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

      {/* Content */}
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className={`${textPrimary} truncate flex-1`}>{project.name}</h3>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className={`h-8 w-8 p-0 ${textSecondary} hover:${textPrimary}`}
              >
                <MoreVertical className="w-4 h-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}
              align="end"
            >
              <DropdownMenuItem
                className={isDark ? 'hover:bg-[#333333]' : ''}
                onClick={() => onEdit?.(project.id)}
              >
                <Edit className="w-4 h-4 mr-2" />
                워크플로우 편집
              </DropdownMenuItem>
              {project.status === 'completed' && (
                <DropdownMenuItem
                  className={isDark ? 'hover:bg-[#333333]' : ''}
                  onClick={() => onView?.(project.id)}
                >
                  <Eye className="w-4 h-4 mr-2" />
                  결과 보기
                </DropdownMenuItem>
              )}
              <DropdownMenuItem
                className={isDark ? 'hover:bg-[#333333]' : ''}
                onClick={() => onRename?.(project.id)}
              >
                <Edit className="w-4 h-4 mr-2" />
                이름 바꾸기
              </DropdownMenuItem>
              <DropdownMenuItem
                className={isDark ? 'hover:bg-[#333333]' : ''}
                onClick={() => onDuplicate?.(project.id)}
              >
                <Copy className="w-4 h-4 mr-2" />
                복제하기
              </DropdownMenuItem>
              <DropdownMenuSeparator className={isDark ? 'bg-[#404040]' : ''} />
              <DropdownMenuItem
                className={`text-red-500 ${isDark ? 'hover:bg-[#333333]' : ''}`}
                onClick={() => onDelete?.(project.id)}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                삭제
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <p className={`text-xs ${textSecondary} mb-3`}>{project.lastModified}</p>

        <div className="flex items-center justify-between">
          {getStatusBadge()}
        </div>
      </div>
    </Card>
  );
}
