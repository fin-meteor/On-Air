import { useState } from 'react';
import type { Node, Edge } from 'reactflow';
import { X } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/shared/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog';
import { useTemplateStore } from '../../stores/templateStore';
import { deserializeTemplateToWorkflow } from '../../utils/templateUtils';
import { getTemplateById } from '../../data/templates';
import type { TemplateLibraryItem } from '../../types/template.types';

interface TemplateLibraryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadTemplate: (nodes: Node[], edges: Edge[]) => void;
  isDark: boolean;
  hasExistingWork?: boolean;
}

export function TemplateLibraryModal({
  isOpen,
  onClose,
  onLoadTemplate,
  isDark,
  hasExistingWork = false,
}: TemplateLibraryModalProps) {
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateLibraryItem | null>(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const templateStore = useTemplateStore();

  // Styles
  const bgColor = isDark ? 'bg-[#242424]' : 'bg-white';
  const borderColor = isDark ? 'border-[#333333]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const cardBg = isDark ? 'bg-[#2A2A2A]' : 'bg-white';
  const cardHoverShadow = isDark ? 'hover:shadow-xl hover:shadow-black/20' : 'hover:shadow-lg';

  // Get all templates
  const allTemplates = templateStore.getAllTemplates();

  // Get emoji for template based on title
  const getTemplateEmoji = (title: string): string => {
    if (title.includes('음원 분리')) return '🎵';
    if (title.includes('음성-텍스트 변환') || title.includes('STT')) return '📝';
    if (title.includes('번역')) return '🌐';
    if (title.includes('더빙') && !title.includes('워크플로우')) return '🎬';
    if (title.includes('품질')) return '⭐';
    if (title.includes('유사도')) return '🔍';
    if (title.includes('기본 더빙 워크플로우') || title.includes('스탠다드')) return '🎯';
    return '🎬'; // default
  };

  const handleTemplateClick = (template: TemplateLibraryItem) => {
    setSelectedTemplate(template);
    
    if (hasExistingWork) {
      setShowConfirmDialog(true);
    } else {
      loadSelectedTemplate();
    }
  };

  const loadSelectedTemplate = () => {
    if (!selectedTemplate) return;

    // Find the template
    const template = getTemplateById(selectedTemplate.id) || templateStore.getTemplate(selectedTemplate.id);

    if (!template) {
      console.error('Template not found:', selectedTemplate.id);
      return;
    }

    // Deserialize and load
    const { nodes, edges } = deserializeTemplateToWorkflow(template, isDark);
    onLoadTemplate(nodes, edges);

    // Increment usage if user template
    if (selectedTemplate.isUserTemplate) {
      templateStore.incrementUsage(selectedTemplate.id);
    }

    setShowConfirmDialog(false);
    setSelectedTemplate(null);
    onClose();
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
          className={`max-w-[1400px] w-[90vw] h-[80vh] p-0 gap-0 ${bgColor} ${borderColor} ${textPrimary} [&>button]:hidden`}
        >
          {/* 접근성을 위한 DialogTitle과 DialogDescription 추가 */}
          <DialogTitle className="text-xl font-semibold px-6 py-4 border-b border-transparent">
            워크플로우 템플릿 선택
          </DialogTitle>
          <DialogDescription className="sr-only">
            사용할 워크플로우 템플릿을 선택하세요
          </DialogDescription>

          {/* Header */}
          <div className={`px-6 py-4 border-b ${borderColor} flex items-center justify-end`}>
            <button
              onClick={onClose}
              className={`${textSecondary} hover:text-[#E0E0E0] rounded p-1 transition-colors`}
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Templates Grid */}
          <div className="flex-1 p-6 overflow-auto">
            {allTemplates.length === 0 ? (
              <div className={`flex flex-col items-center justify-center h-full ${textSecondary} text-center`}>
                <p>템플릿이 없습니다.</p>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {allTemplates.map((template) => {
                  const isSelected = selectedTemplate?.id === template.id;

                  return (
                    <div
                      key={template.id}
                      onClick={() => handleTemplateClick(template)}
                      className={`${cardBg} rounded-lg border-2 overflow-hidden transition-all ${cardHoverShadow} hover:scale-[1.02] cursor-pointer ${
                        isSelected
                          ? 'border-[#00AEEF] shadow-lg shadow-[#00AEEF]/20'
                          : borderColor
                      }`}
                    >
                      {/* Preview */}
                      <div className={`h-[120px] ${isDark ? 'bg-[#1A1A1A]' : 'bg-muted/30'} flex items-center justify-center relative`}>
                        <div className="text-center">
                          <div className="text-3xl mb-2">{getTemplateEmoji(template.title)}</div>
                          <div className={`text-xs ${textSecondary}`}>
                            {template.nodeCount}개 노드
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-2">
                        <div>
                          <h3 className={`${textPrimary} font-medium text-base mb-1`}>
                            {template.title}
                          </h3>
                          <p className={`text-sm ${textSecondary} line-clamp-2`}>
                            {template.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent className={`!z-[9999] [&>div:first-child]:!z-[9998] ${isDark ? 'bg-[#242424] border-[#333333] text-[#E0E0E0]' : 'bg-white border-gray-200 text-gray-900'}`}>
          <AlertDialogHeader>
            <AlertDialogTitle className={textPrimary}>워크플로우 불러오기</AlertDialogTitle>
            <AlertDialogDescription className={textSecondary}>
              현재 캔버스의 작업 내용이 모두 삭제됩니다. 계속하시겠습니까?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className={isDark ? 'border-[#333333] text-[#E0E0E0] hover:bg-[#2A2A2A]' : ''}>
              취소
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={loadSelectedTemplate}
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