import { memo, useState, useRef, useEffect } from 'react';
import type { NodeProps } from 'reactflow';
import { Trash2, Edit } from 'lucide-react';
import { Button } from '@/shared/components/ui/button';

interface StickyNoteData {
  text: string;
  isDark?: boolean;
  onTextChange?: (text: string) => void;
  onDelete?: () => void;
}

interface StickyNoteProps extends NodeProps {
  data: StickyNoteData;
}

export const StickyNote = memo(({ data, selected }: StickyNoteProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState(data.text);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isInitialFocusRef = useRef(false); // 초기 포커스 여부 추적

  // data.text가 변경될 때만 editText 동기화 (편집 중이 아닐 때만)
  useEffect(() => {
    if (!isEditing) {
      setEditText(data.text);
      isInitialFocusRef.current = false; // 편집 모드 종료 시 리셋
    }
  }, [data.text, isEditing]);

  // 편집 모드로 전환될 때만 포커스 및 선택 (한 번만 실행)
  useEffect(() => {
    if (isEditing && textareaRef.current && !isInitialFocusRef.current) {
      textareaRef.current.focus();
      // 편집 시작 시 전체 텍스트 선택 (한 번만 실행)
      const length = textareaRef.current.value.length;
      textareaRef.current.setSelectionRange(0, length);
      isInitialFocusRef.current = true; // 초기 포커스 완료 표시
    }
  }, [isEditing]); // isEditing이 변경될 때만 실행

  const handleSave = () => {
    if (data.onTextChange) {
      data.onTextChange(editText);
    }
    setIsEditing(false);
    isInitialFocusRef.current = false; // 저장 시 리셋
  };

  const handleCancel = () => {
    setEditText(data.text);
    setIsEditing(false);
    isInitialFocusRef.current = false; // 취소 시 리셋
  };

  const handleEditClick = () => {
    setIsEditing(true);
    isInitialFocusRef.current = false; // 편집 모드 시작 시 리셋
  };

  const textColor = 'text-gray-900';

  return (
    <div
      className={`relative rounded-lg shadow-md p-3 min-w-[180px] max-w-[250px] group ${
        data.isDark ? 'bg-[#FFE99C]' : 'bg-[#FDE68A]'
      } ${
        selected ? 'border-2 border-[#00AEEF]' : 'border border-[#FBBF24]'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <span className={`text-xs font-medium ${textColor} opacity-70`}>
          메모
        </span>
        <div className="opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="ghost"
            size="sm"
            className="h-6 w-6 p-0 hover:bg-yellow-300"
            onClick={handleEditClick}
          >
            <Edit className="w-3 h-3" />
          </Button>
          {data.onDelete && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 w-6 p-0 hover:bg-red-300 text-red-600"
              onClick={data.onDelete}
            >
              <Trash2 className="w-3 h-3" />
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      {isEditing ? (
        <div>
          <textarea
            ref={textareaRef}
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            className={`w-full bg-transparent resize-none border-none outline-none text-sm ${textColor} placeholder-gray-600`}
            placeholder="메모를 입력하세요..."
            rows={3}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && e.ctrlKey) {
                e.preventDefault();
                handleSave();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                handleCancel();
              }
            }}
          />
          <div className="flex items-center gap-1 mt-2">
            <Button
              size="sm"
              variant="default"
              className="h-6 text-xs bg-yellow-600 hover:bg-yellow-700 text-white"
              onClick={handleSave}
            >
              저장
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="h-6 text-xs border-yellow-600 text-yellow-800 hover:bg-yellow-100"
              onClick={handleCancel}
            >
              취소
            </Button>
          </div>
          <p className={`text-xs ${textColor} opacity-60 mt-1`}>
            Ctrl+Enter로 저장, Esc로 취소
          </p>
        </div>
      ) : (
        <div
          className={`text-sm ${textColor} whitespace-pre-wrap cursor-pointer min-h-[60px]`}
          onClick={handleEditClick}
        >
          {data.text || '메모를 입력하려면 클릭하세요...'}
        </div>
      )}

      {/* Paper clip effect */}
      <div className="absolute -top-2 -right-2 w-4 h-6 bg-gray-400 rounded-t-sm transform rotate-12 shadow-sm"></div>
    </div>
  );
});

StickyNote.displayName = 'StickyNote';