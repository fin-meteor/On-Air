import React, { useState } from 'react';
import { Sidebar } from './dashboard/Sidebar';
import { StatsWidget } from './dashboard/StatsWidget';
import { ProjectCard } from './dashboard/ProjectCard';
import { ProjectModeSelectionModal } from './ProjectModeSelectionModal';
import { Button } from './ui/button';
import { Input } from './ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './ui/select';
import { Sparkles, Search, Plus, FileAudio } from 'lucide-react';
import { Skeleton } from './ui/skeleton';

interface DashboardProps {
  isDark?: boolean;
  onCreateProject?: () => void;
  onEditProject?: (id: string) => void;
  onThemeToggle?: () => void;
  onViewResults?: (id: string) => void;
  onCreateManualProject?: () => void;
  onCreateCustomProject?: () => void;
  onLogout?: () => void;
}

export function Dashboard({ isDark = false, onCreateProject, onEditProject, onThemeToggle, onViewResults, onCreateManualProject, onCreateCustomProject, onLogout }: DashboardProps) {
  const [isModeSelectionOpen, setIsModeSelectionOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent');
  const [filterBy, setFilterBy] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  const bgColor = isDark ? 'bg-[#141414]' : 'bg-background';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const inputBg = isDark ? 'bg-[#1E1E1E]' : 'bg-background';
  const inputBorder = isDark ? 'border-[#2A2A2A]' : 'border-input';

  // Mock data
  const mockProjects = [
    {
      id: '1',
      name: '애니메이션 더빙 프로젝트',
      lastModified: '2시간 전 수정됨',
      status: 'processing' as const,
    },
    {
      id: '2',
      name: '영어 강의 한글 더빙',
      lastModified: '어제 수정됨',
      status: 'completed' as const,
    },
    {
      id: '3',
      name: '다큐멘터리 일본어 더빙',
      lastModified: '3일 전 수정됨',
      status: 'draft' as const,
    },
    {
      id: '4',
      name: '제품 소개 영상 더빙',
      lastModified: '1주일 전 수정됨',
      status: 'completed' as const,
    },
    {
      id: '5',
      name: '팟캐스트 다국어 더빙',
      lastModified: '2주일 전 수정됨',
      status: 'error' as const,
    },
    {
      id: '6',
      name: '유튜브 영상 더빙 테스트',
      lastModified: '3주일 전 수정됨',
      status: 'completed' as const,
    },
  ];

  const filteredProjects = mockProjects.filter((project) => {
    const matchesSearch = project.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filterBy === 'all' || project.status === filterBy;
    return matchesSearch && matchesFilter;
  });

  const handleModeSelect = (mode: 'manual' | 'custom') => {
    if (mode === 'manual') {
      onCreateManualProject?.();
    } else {
      onCreateCustomProject?.();
    }
  };

  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-20">
      <div className={`w-24 h-24 rounded-full ${isDark ? 'bg-[#1E1E1E]' : 'bg-muted'} flex items-center justify-center mb-6`}>
        <FileAudio className={`w-12 h-12 ${textSecondary}`} />
      </div>
      <h3 className={`text-xl ${textPrimary} mb-2`}>아직 프로젝트가 없네요.</h3>
      <p className={`${textSecondary} mb-6`}>첫 번째 AI 더빙 프로젝트를 시작해보세요!</p>
      <Button onClick={() => setIsModeSelectionOpen(true)} className="bg-[#00AEEF] hover:bg-[#0088CC]">
        <Plus className="w-4 h-4 mr-2" />
        새 프로젝트 시작
      </Button>
    </div>
  );

  const LoadingSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {[...Array(6)].map((_, i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="aspect-video w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
        </div>
      ))}
    </div>
  );

  return (
    <div className={`flex h-screen ${bgColor}`}>
      {/* Sidebar */}
      <Sidebar isDark={isDark} currentPage="dashboard" onThemeToggle={onThemeToggle} onLogout={onLogout} />

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className={`text-4xl ${textPrimary} mb-2`}>대시보드</h1>
              <p className={`text-lg ${textSecondary}`}>
                안녕하세요, 홍길동님! 오늘 어떤 멋진 작업을 해볼까요?
              </p>
            </div>
            <Button
              onClick={() => setIsModeSelectionOpen(true)}
              className="bg-[#00AEEF] hover:bg-[#0088CC] text-white"
              size="lg"
            >
              <Sparkles className="w-5 h-5 mr-2" />
              새 프로젝트 시작
            </Button>
          </div>

          {/* Stats Widgets */}
          <StatsWidget isDark={isDark} />

          {/* Project List Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-2xl ${textPrimary}`}>내 프로젝트</h2>
              <div className="flex items-center gap-3">
                {/* Search */}
                <div className="relative">
                  <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${textSecondary}`} />
                  <Input
                    placeholder="프로젝트 이름으로 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`pl-10 w-64 ${inputBg} ${inputBorder} ${textPrimary}`}
                  />
                </div>

                {/* Filter */}
                <Select value={filterBy} onValueChange={setFilterBy}>
                  <SelectTrigger className={`w-32 ${inputBg} ${inputBorder} ${textPrimary}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                    <SelectItem value="all">전체</SelectItem>
                    <SelectItem value="draft">편집중</SelectItem>
                    <SelectItem value="processing">처리중</SelectItem>
                    <SelectItem value="completed">완료</SelectItem>
                    <SelectItem value="error">오류</SelectItem>
                  </SelectContent>
                </Select>

                {/* Sort */}
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className={`w-32 ${inputBg} ${inputBorder} ${textPrimary}`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className={isDark ? 'bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]' : ''}>
                    <SelectItem value="recent">최신순</SelectItem>
                    <SelectItem value="oldest">오래된순</SelectItem>
                    <SelectItem value="name">이름순</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Project Grid */}
          {isLoading ? (
            <LoadingSkeleton />
          ) : filteredProjects.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  isDark={isDark}
                  onEdit={onEditProject}
                  onView={onViewResults}
                  onRename={(id) => console.log('Rename project:', id)}
                  onDuplicate={(id) => console.log('Duplicate project:', id)}
                  onDelete={(id) => console.log('Delete project:', id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Project Mode Selection Modal */}
      <ProjectModeSelectionModal
        isOpen={isModeSelectionOpen}
        onClose={() => setIsModeSelectionOpen(false)}
        onSelectMode={handleModeSelect}
        isDark={isDark}
      />
    </div>
  );
}
