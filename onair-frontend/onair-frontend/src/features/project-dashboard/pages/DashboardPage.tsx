import { useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import { StatsWidget } from "../components/StatsWidget";
import { ProjectCard } from "../components/ProjectCard";
import { ProjectModeSelectionModal } from "../components/ProjectModeSelectionModal";
import { RenameProjectDialog } from "../components/RenameProjectDialog";
import { DeleteProjectDialog } from "../components/DeleteProjectDialog";
import { Button } from "@/shared/components/ui/button";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/components/ui/select";
import { Sparkles, Plus, FileAudio } from "lucide-react";
import { Skeleton } from "@/shared/components/ui/skeleton";
import { useThemeStore, useAuthStore, useUIStore } from "@/stores";
import { useWorkflowStore } from "@/features/custom-dubbing/stores/workflowStore";
import { logout } from "@/features/auth/api/authService";
import { useProjectsQuery } from "../api/useProjectsQuery";
import type {
  NormalizedDashboardProject,
  ProjectStatus,
} from "../types/dashboard.types";
import {
  fetchProjectWorkflows,
  renameDashboardProject,
  deleteDashboardProject,
} from "@/api/dashboardService";
import {
  notifyError,
  notifySuccess,
  notifyWarning,
} from "@/shared/utils/notifications";
import { queryKeys } from "@/api";
import { RouteBuilders } from "@/routes/routes";

/**
 * 프로젝트 대시보드 페이지
 *
 * 사용자의 프로젝트를 관리하고 새 프로젝트를 생성하는 메인 대시보드
 */
export function DashboardPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mode, toggleTheme } = useThemeStore();
  const { clearAuth, user, userId } = useAuthStore();
  const { setLastProjectId } = useUIStore();
  const { loadDashboardWorkflow } = useWorkflowStore();
  const isDark = mode === "dark";

  const [isModeSelectionOpen, setIsModeSelectionOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"recent" | "oldest" | "name">("recent");
  const [filterBy, setFilterBy] = useState<ProjectStatus | "all">("all");
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [renameTarget, setRenameTarget] =
    useState<NormalizedDashboardProject | null>(null);
  const [deleteTarget, setDeleteTarget] =
    useState<NormalizedDashboardProject | null>(null);
  const [isRenaming, setIsRenaming] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

    useEffect(() => {
    queryClient.removeQueries({ queryKey: queryKeys.dashboard.projects() });
  }, []);
  
  const {
    data: projects = [],
    isLoading,
    isFetching,
    isError,
    error,
    refetch,
  } = useProjectsQuery();

  useEffect(() => {
    if (isError && error) {
      notifyError(error, "프로젝트 목록을 불러오지 못했습니다.");
    }
  }, [isError, error]);

  const bgColor = isDark ? "bg-[#141414]" : "bg-background";
  const textPrimary = isDark ? "text-[#E0E0E0]" : "text-foreground";
  const textSecondary = isDark ? "text-[#A0A0A0]" : "text-muted-foreground";
  const inputBg = isDark ? "bg-[#1E1E1E]" : "bg-background";
  const inputBorder = isDark ? "border-[#2A2A2A]" : "border-input";

  const filteredProjects = useMemo(() => {
    // normalizedSearch 관련 코드 제거
    // const normalizedSearch = searchQuery.trim().toLowerCase(); // 삭제

    const sorted = [...projects].sort((a, b) => {
      if (sortBy === "name") {
        return a.title.localeCompare(b.title);
      }
      if (sortBy === "oldest") {
        return (
          new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
        );
      }
      // recent
      return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
    });

    return sorted.filter((project) => {
      // 검색 필터링 로직 제거
      // const matchesSearch =
      //   !normalizedSearch ||
      //   project.title.toLowerCase().includes(normalizedSearch) ||
      //   project.description?.toLowerCase().includes(normalizedSearch);
      const matchesFilter = filterBy === "all" || project.status === filterBy;
      return matchesFilter; // matchesSearch && 제거
    });
  }, [projects, sortBy, filterBy]); // searchQuery 의존성 제거

  const totalProjects = projects.length;
  const inProgressCount = 0;
  const completedCount = projects.filter(
    (project) => project.status === "completed"
  ).length;
  const hasNoProject = !isLoading && filteredProjects.length === 0;

  // 모드 선택 핸들러 - 기존 방식으로 복원
  const handleModeSelect = (mode: "manual" | "custom") => {
    // API 호출 없이 바로 페이지 이동
    if (mode === "manual") {
      navigate("/manual-dubbing");
    } else {
      navigate("/custom-dubbing");
    }
  };

  const handleEditProject = async (project: NormalizedDashboardProject) => {
    if (project.projectType !== "custom") {
      notifyWarning("커스텀 프로젝트만 워크플로우 편집이 가능합니다.");
      return;
    }
    setEditingProjectId(project.projectId);
    try {
      const response = await fetchProjectWorkflows({
        project_id: project.projectId,
      });
      if (response.status !== "ok") {
        notifyError(
          response.message ?? "워크플로우 정보를 불러오지 못했습니다."
        );
        return;
      }
      loadDashboardWorkflow(response, {
        projectId: project.projectId,
        title: project.title,
        description: project.description,
      });
      setLastProjectId(project.projectId);
      navigate("/custom-dubbing");
    } catch (err) {
      notifyError(err, "워크플로우를 불러오지 못했습니다.");
    } finally {
      setEditingProjectId(null);
    }
  };

  // const handleViewResults = (project: NormalizedDashboardProject) => {
  //   console.log('View results:', project.projectId);
  //   navigate('/results');
  // };

  // DashboardPage.tsx 141-144줄 수정 handleview,card,click을 추가함 위에것 주석하고 projectcard.tsx 수정함
  const handleViewResults = (project: NormalizedDashboardProject) => {
    // projectId를 사용하여 결과 페이지로 이동
    navigate(RouteBuilders.results(project.projectId));
  };

  const handleCardClick = (project: NormalizedDashboardProject) => {
    // 완료된 프로젝트만 결과 페이지로 이동
    if (project.status === "completed") {
      navigate(RouteBuilders.results(project.projectId));
    }
  };

  const handleRenameRequest = (project: NormalizedDashboardProject) => {
    setRenameTarget(project);
  };

  const handleDeleteRequest = (project: NormalizedDashboardProject) => {
    setDeleteTarget(project);
  };

  const handleRenameSubmit = async (nextTitle: string) => {
    if (!renameTarget) return;
    setIsRenaming(true);
    try {
      await renameDashboardProject({
        project_id: renameTarget.projectId,
        title: nextTitle,
      });
      notifySuccess("프로젝트 이름을 변경했습니다.");
      setRenameTarget(null);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.projects(),
      });
    } catch (err) {
      notifyError(err, "프로젝트 이름 변경에 실패했습니다.");
    } finally {
      setIsRenaming(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      await deleteDashboardProject({ project_id: deleteTarget.projectId });
      notifySuccess("프로젝트를 삭제했습니다.");
      setDeleteTarget(null);
      await queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.projects(),
      });
    } catch (err) {
      notifyError(err, "프로젝트 삭제에 실패했습니다.");
    } finally {
      setIsDeleting(false);
    }
  };

  // 로그아웃
  const handleLogout = async () => {
    try {
      // 백엔드 로그아웃 API 호출
      await logout();

      // 로컬 인증 상태 클리어
      clearAuth();

      // 로그인 페이지로 이동
      navigate("/login");
    } catch (error) {
      console.error("로그아웃 중 오류:", error);

      // 오류가 발생해도 로컬 상태는 클리어하고 로그인 페이지로 이동
      clearAuth();
      navigate("/login");
    }
  };

  // Empty State 컴포넌트
  const EmptyState = () => (
    <div className="flex flex-col items-center justify-center py-20">
      <div
        className={`w-24 h-24 rounded-full ${
          isDark ? "bg-[#1E1E1E]" : "bg-muted"
        } flex items-center justify-center mb-6`}
      >
        <FileAudio className={`w-12 h-12 ${textSecondary}`} />
      </div>
      <h3 className={`text-xl ${textPrimary} mb-2`}>아직 프로젝트가 없네요.</h3>
      <p className={`${textSecondary} mb-6`}>
        첫 번째 AI 더빙 프로젝트를 시작해보세요!
      </p>
      <Button
        onClick={() => setIsModeSelectionOpen(true)}
        className="bg-[#00AEEF] hover:bg-[#0088CC]"
      >
        <Plus className="w-4 h-4 mr-2" />새 프로젝트 시작
      </Button>
    </div>
  );

  // Loading Skeleton 컴포넌트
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
      <Sidebar
        isDark={isDark}
        currentPage="dashboard"
        onThemeToggle={toggleTheme}
        onLogout={handleLogout}
        userName={user?.name ?? user?.loginId ?? undefined}
        userId={userId ?? undefined}
        userEmail={user?.email}
      />

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-7xl mx-auto p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-8">
            <div>
              <h1 className={`text-4xl ${textPrimary} mb-2`}>대시보드</h1>
              <p className={`text-lg ${textSecondary}`}>
                안녕하세요, {user?.name || user?.loginId || "사용자"}님! 오늘
                어떤 멋진 작업을 해볼까요?
              </p>
            </div>
            <Button
              onClick={() => setIsModeSelectionOpen(true)}
              className="bg-[#00AEEF] hover:bg-[#0088CC] text-white"
              size="lg"
            >
              <Sparkles className="w-5 h-5 mr-2" />새 프로젝트 시작
            </Button>
          </div>

          {/* Stats Widgets */}
          <StatsWidget
            isDark={isDark}
            totalProjects={totalProjects}
            inProgressCount={inProgressCount}
            completedCount={completedCount}
          />

          {/* Project List Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className={`text-2xl ${textPrimary}`}>내 프로젝트</h2>
              <div className="flex items-center gap-3">
                {/* Search */}
                {/* <div className="relative">
                  <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${textSecondary}`} />
                  <Input
                    placeholder="프로젝트 이름으로 검색..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className={`pl-10 w-64 ${inputBg} ${inputBorder} ${textPrimary}`}
                  />
                </div> */}

                {/* Filter */}
                <Select
                  value={filterBy}
                  onValueChange={(value) =>
                    setFilterBy(value as ProjectStatus | "all")
                  }
                >
                  <SelectTrigger
                    className={`w-32 ${inputBg} ${inputBorder} ${textPrimary}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent
                    className={
                      isDark
                        ? "bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]"
                        : ""
                    }
                  >
                    <SelectItem value="all">전체</SelectItem>
                    <SelectItem value="completed">완료</SelectItem>
                    <SelectItem value="error">오류</SelectItem>
                  </SelectContent>
                </Select>

                {/* Sort */}
                <Select
                  value={sortBy}
                  onValueChange={(value) =>
                    setSortBy(value as "recent" | "oldest" | "name")
                  }
                >
                  <SelectTrigger
                    className={`w-32 ${inputBg} ${inputBorder} ${textPrimary}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent
                    className={
                      isDark
                        ? "bg-[#2A2A2A] border-[#404040] text-[#E0E0E0]"
                        : ""
                    }
                  >
                    <SelectItem value="recent">최신순</SelectItem>
                    <SelectItem value="oldest">오래된순</SelectItem>
                    <SelectItem value="name">이름순</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Project Grid */}
          {isLoading || isFetching ? (
            <LoadingSkeleton />
          ) : hasNoProject ? (
            <EmptyState />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project) => (
                <ProjectCard
                  key={project.projectId}
                  project={project}
                  isDark={isDark}
                  isBusy={editingProjectId === project.projectId}
                  onEdit={handleEditProject}
                  onView={handleViewResults}
                  onRename={handleRenameRequest}
                  onDelete={handleDeleteRequest}
                  onCardClick={handleCardClick} // ✅ 추가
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

      <RenameProjectDialog
        isOpen={!!renameTarget}
        isDark={isDark}
        defaultValue={renameTarget?.title}
        isSubmitting={isRenaming}
        onSubmit={handleRenameSubmit}
        onClose={() => (!isRenaming ? setRenameTarget(null) : undefined)}
      />
      <DeleteProjectDialog
        isOpen={!!deleteTarget}
        isDark={isDark}
        projectTitle={deleteTarget?.title}
        isSubmitting={isDeleting}
        onConfirm={handleDeleteConfirm}
        onCancel={() => (!isDeleting ? setDeleteTarget(null) : undefined)}
      />

      {isError && (
        <div className="fixed bottom-4 right-4">
          <div className="rounded-md bg-destructive/90 text-white px-4 py-3 shadow-lg flex items-center gap-3">
            <span>프로젝트를 불러오는 중 오류가 발생했습니다.</span>
            <Button variant="secondary" size="sm" onClick={() => refetch()}>
              다시 시도
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
