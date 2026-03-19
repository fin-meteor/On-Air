import { useEffect } from 'react';
import type { Node } from 'reactflow';
import type { WorkflowLogEntry } from '../types/workflow.types';

interface UseKeyboardShortcutsProps {
  nodes: Node[];
  setNodes: (nodes: Node[] | ((nodes: Node[]) => Node[])) => void;
  selectedNodes: Node[];
  copiedNodes: Node[];
  setCopiedNodes: (nodes: Node[]) => void;
  handleDeleteSelectedNodes: () => void;
  handleCopyNodes: () => void;
  handlePasteNodes: () => void;
  handleDuplicateSelectedNodes: () => void;
  handleUndo: () => void;
  handleRedo: () => void;
  addLog: (type: WorkflowLogEntry['type'], message: string, nodeId?: string) => void;
}

/**
 * 키보드 단축키를 관리하는 커스텀 훅
 * 
 * 스펙 요구사항:
 * - 직관적인 마우스/키보드 단축키 지원
 */
export function useKeyboardShortcuts({
  nodes: _nodes,
  setNodes,
  selectedNodes: _selectedNodes,
  copiedNodes: _copiedNodes,
  handleDeleteSelectedNodes,
  handleCopyNodes,
  handlePasteNodes,
  handleDuplicateSelectedNodes,
  handleUndo,
  handleRedo,
  addLog,
}: UseKeyboardShortcutsProps) {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // 입력 필드에서 입력 중일 때는 무시
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        return;
      }

      // Delete: 선택된 노드 삭제
      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        handleDeleteSelectedNodes();
      }

      // Ctrl+C: 복사
      if ((event.ctrlKey || event.metaKey) && event.key === 'c') {
        event.preventDefault();
        handleCopyNodes();
      }

      // Ctrl+V: 붙여넣기
      if ((event.ctrlKey || event.metaKey) && event.key === 'v') {
        event.preventDefault();
        handlePasteNodes();
      }

      // Ctrl+D: 복제
      if ((event.ctrlKey || event.metaKey) && event.key === 'd') {
        event.preventDefault();
        handleDuplicateSelectedNodes();
      }

      // Ctrl+Z: 실행 취소
      if ((event.ctrlKey || event.metaKey) && event.key === 'z' && !event.shiftKey) {
        event.preventDefault();
        handleUndo();
      }

      // Ctrl+Shift+Z or Ctrl+Y: 다시 실행
      if (
        ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key === 'z') ||
        ((event.ctrlKey || event.metaKey) && event.key === 'y')
      ) {
        event.preventDefault();
        handleRedo();
      }

      // Ctrl+A: 전체 선택
      if ((event.ctrlKey || event.metaKey) && event.key === 'a') {
        event.preventDefault();
        setNodes((nds) => nds.map((n) => ({ ...n, selected: true })));
        addLog('info', '모든 노드 선택됨');
      }

      // Escape: 선택 해제
      if (event.key === 'Escape') {
        setNodes((nds) => nds.map((n) => ({ ...n, selected: false })));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    handleDeleteSelectedNodes,
    handleCopyNodes,
    handlePasteNodes,
    handleDuplicateSelectedNodes,
    handleUndo,
    handleRedo,
    setNodes,
    addLog,
  ]);
}

