import React, { useState } from 'react';
import { X, Star, Folder, Mic, BookOpen, Zap, Save } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '../ui/alert-dialog';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';

interface Template {
  id: string;
  title: string;
  description: string;
  category: string;
  tags: Array<{ label: string; color: string }>;
  preview: string;
}

interface TemplateLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadTemplate: (template: Template) => void;
  isDark: boolean;
  hasExistingWork?: boolean;
}

const templates: Template[] = [
  {
    id: '1',
    title: '기본 다국어 더빙',
    description: '가장 간단한 더빙 파이프라인입니다. 오디오 입력 → STT → 번역 → TTS 순서로 진행됩니다.',
    category: '추천',
    tags: [
      { label: 'STT', color: '#3B82F6' },
      { label: 'Translate', color: '#10B981' },
      { label: 'TTS', color: '#8B5CF6' },
    ],
    preview: 'basic',
  },
  {
    id: '2',
    title: '고급 다국어 변환',
    description: '음원 분리, 운율 분석, 품질 평가까지 포함된 고품질 더빙 워크플로우입니다.',
    category: '추천',
    tags: [
      { label: 'Demucs', color: '#F59E0B' },
      { label: 'STT', color: '#3B82F6' },
      { label: 'Prosody', color: '#EC4899' },
      { label: 'Translate', color: '#10B981' },
      { label: 'TTS', color: '#8B5CF6' },
      { label: 'Eval', color: '#EF4444' },
    ],
    preview: 'advanced',
  },
  {
    id: '3',
    title: '품질 평가 플로우',
    description: '이미 생성된 더빙 결과물의 품질을 다각도로 평가하는 전용 워크플로우입니다.',
    category: '추천',
    tags: [
      { label: 'Similarity', color: '#EC4899' },
      { label: 'MOS', color: '#EF4444' },
      { label: 'WER', color: '#F59E0B' },
    ],
    preview: 'evaluation',
  },
  {
    id: '4',
    title: '유튜브 콘텐츠 번역',
    description: '유튜브 동영상을 위한 최적화된 더빙 템플릿입니다.',
    category: '콘텐츠 제작',
    tags: [
      { label: 'STT', color: '#3B82F6' },
      { label: 'Translate', color: '#10B981' },
      { label: 'TTS', color: '#8B5CF6' },
    ],
    preview: 'youtube',
  },
  {
    id: '5',
    title: '오디오북 제작',
    description: '긴 텍스트를 자연스러운 음성으로 변환하는 오디오북 제작 워크플로우입니다.',
    category: '오디오북 & 팟캐스트',
    tags: [
      { label: 'TTS', color: '#8B5CF6' },
      { label: 'Prosody', color: '#EC4899' },
      { label: 'Quality', color: '#EF4444' },
    ],
    preview: 'audiobook',
  },
  {
    id: '6',
    title: '팟캐스트 다국어화',
    description: '팟캐스트를 여러 언어로 자동 번역 및 더빙하는 워크플로우입니다.',
    category: '오디오북 & 팟캐스트',
    tags: [
      { label: 'Demucs', color: '#F59E0B' },
      { label: 'STT', color: '#3B82F6' },
      { label: 'Translate', color: '#10B981' },
      { label: 'TTS', color: '#8B5CF6' },
    ],
    preview: 'podcast',
  },
  {
    id: '7',
    title: '빈 워크플로우',
    description: '아무 노드도 없는 빈 캔버스에서 시작합니다.',
    category: '기본',
    tags: [],
    preview: 'blank',
  },
];

const categories = [
  { id: '추천', label: '⭐ 추천', icon: Star },
  { id: '기본', label: '기본', icon: Folder },
  { id: '콘텐츠 제작', label: '콘텐츠 제작', icon: Mic },
  { id: '오디오북 & 팟캐스트', label: '오디오북 & 팟캐스트', icon: BookOpen },
  { id: '고급', label: '고급', icon: Zap },
  { id: '나의 템플릿', label: '💾 나의 템플릿', icon: Save },
];

export function TemplateLibraryModal({
  isOpen,
  onClose,
  onLoadTemplate,
  isDark,
  hasExistingWork = false,
}: TemplateLibraryModalProps) {
  const [selectedCategory, setSelectedCategory] = useState('추천');
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const bgColor = isDark ? 'bg-[#242424]' : 'bg-background';
  const borderColor = isDark ? 'border-[#333333]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const sidebarBg = isDark ? 'bg-[#1A1A1A]' : 'bg-muted/30';
  const hoverBg = isDark ? 'hover:bg-[#2A2A2A]' : 'hover:bg-muted/50';
  const selectedBg = isDark ? 'bg-[#00AEEF]/20' : 'bg-[#00AEEF]/10';
  const cardBg = isDark ? 'bg-[#2A2A2A]' : 'bg-card';
  const cardHoverShadow = isDark ? 'hover:shadow-xl hover:shadow-black/20' : 'hover:shadow-lg';

  const filteredTemplates = templates.filter(
    (t) => t.category === selectedCategory || selectedCategory === '나의 템플릿'
  );

  const handleLoadTemplate = () => {
    if (!selectedTemplate) return;

    if (hasExistingWork) {
      setShowConfirmDialog(true);
    } else {
      onLoadTemplate(selectedTemplate);
      onClose();
    }
  };

  const confirmLoadTemplate = () => {
    if (selectedTemplate) {
      onLoadTemplate(selectedTemplate);
      setShowConfirmDialog(false);
      onClose();
    }
  };

  const renderTemplatePreview = (preview: string) => {
    // Simple node diagram preview
    return (
      <div className="w-full h-full flex items-center justify-center gap-2 p-4">
        <div className="w-12 h-12 rounded-lg bg-[#3B82F6]/20 border-2 border-[#3B82F6] flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-[#3B82F6]" />
        </div>
        <div className={`w-8 h-0.5 ${isDark ? 'bg-[#404040]' : 'bg-border'}`} />
        <div className="w-12 h-12 rounded-lg bg-[#10B981]/20 border-2 border-[#10B981] flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-[#10B981]" />
        </div>
        <div className={`w-8 h-0.5 ${isDark ? 'bg-[#404040]' : 'bg-border'}`} />
        <div className="w-12 h-12 rounded-lg bg-[#8B5CF6]/20 border-2 border-[#8B5CF6] flex items-center justify-center">
          <div className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
        </div>
      </div>
    );
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
          className={`max-w-[1200px] h-[600px] p-0 gap-0 ${bgColor} ${borderColor} ${textPrimary} [&>button]:hidden`}
          style={{ fontFamily: 'Inter, system-ui, sans-serif' }}
        >
          {/* Header */}
          <DialogHeader className={`px-6 py-4 border-b ${borderColor}`}>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-xl">템플릿 라이브러리</DialogTitle>
              <button
                onClick={onClose}
                className={`${textSecondary} ${hoverBg} rounded p-1 transition-colors`}
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <DialogDescription className="sr-only">
              사전 제작된 AI 더빙 워크플로우 템플릿을 선택하여 불러올 수 있습니다.
            </DialogDescription>
          </DialogHeader>

          {/* Body */}
          <div className="flex flex-1 overflow-hidden">
            {/* Left Sidebar - Categories */}
            <div className={`w-[200px] ${sidebarBg} border-r ${borderColor} p-3`}>
              <ScrollArea className="h-full">
                <div className="space-y-1">
                  {categories.map((category) => {
                    const Icon = category.icon;
                    const isSelected = selectedCategory === category.id;
                    return (
                      <button
                        key={category.id}
                        onClick={() => setSelectedCategory(category.id)}
                        className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-all ${
                          isSelected
                            ? `${selectedBg} text-[#00AEEF] border border-[#00AEEF]/50`
                            : `${textSecondary} ${hoverBg}`
                        }`}
                      >
                        {category.id === '나의 템플릿' ? (
                          <span className="text-base">💾</span>
                        ) : category.id === '추천' ? (
                          <span className="text-base">⭐</span>
                        ) : (
                          <Icon className="w-4 h-4" />
                        )}
                        <span className="text-sm">
                          {category.id === '나의 템플릿' || category.id === '추천'
                            ? category.label.split(' ')[1]
                            : category.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </ScrollArea>
            </div>

            {/* Main Grid - Templates */}
            <div className="flex-1 p-6">
              <ScrollArea className="h-full">
                {filteredTemplates.length === 0 ? (
                  <div className={`flex items-center justify-center h-full ${textSecondary}`}>
                    <p>이 카테고리에는 아직 템플릿이 없습니다.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-6">
                    {filteredTemplates.map((template) => {
                      const isSelected = selectedTemplate?.id === template.id;
                      return (
                        <button
                          key={template.id}
                          onClick={() => setSelectedTemplate(template)}
                          className={`${cardBg} rounded-lg border-2 overflow-hidden transition-all ${cardHoverShadow} hover:scale-[1.02] ${
                            isSelected
                              ? 'border-[#00AEEF] shadow-lg shadow-[#00AEEF]/20'
                              : borderColor
                          } text-left`}
                        >
                          {/* Preview */}
                          <div className={`h-[120px] ${isDark ? 'bg-[#1A1A1A]' : 'bg-muted/30'}`}>
                            {renderTemplatePreview(template.preview)}
                          </div>

                          {/* Content */}
                          <div className="p-4 space-y-3">
                            {/* Title & Description */}
                            <div>
                              <h3 className={`${textPrimary} mb-1`}>{template.title}</h3>
                              <p className={`text-xs ${textSecondary} line-clamp-2`}>
                                {template.description}
                              </p>
                            </div>

                            {/* Tags */}
                            {template.tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5">
                                {template.tags.map((tag, idx) => (
                                  <Badge
                                    key={idx}
                                    variant="outline"
                                    className="text-xs px-2 py-0.5 rounded-full border"
                                    style={{
                                      borderColor: tag.color,
                                      color: tag.color,
                                      backgroundColor: `${tag.color}15`,
                                    }}
                                  >
                                    {tag.label}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className={`px-6 py-4 border-t ${borderColor} flex items-center justify-end gap-3`}>
            <Button
              variant="outline"
              onClick={onClose}
              className={isDark ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#2A2A2A]' : ''}
            >
              취소
            </Button>
            <Button
              onClick={handleLoadTemplate}
              disabled={!selectedTemplate}
              className="bg-[#00AEEF] hover:bg-[#0099D6] text-white"
            >
              워크플로우 불러오기
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className={isDark ? 'bg-[#242424] border-[#333333] text-[#E0E0E0]' : ''}>
          <AlertDialogHeader>
            <AlertDialogTitle className={textPrimary}>워크플로우 불러오기</AlertDialogTitle>
            <AlertDialogDescription className={textSecondary}>
              현재 캔버스의 작업 내용이 사라집니다. 계속하시겠습니까?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              className={isDark ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#2A2A2A]' : ''}
            >
              취소
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmLoadTemplate}
              className="bg-[#00AEEF] hover:bg-[#0099D6] text-white"
            >
              확인
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
