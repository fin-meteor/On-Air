import { useMemo, useEffect, useRef } from 'react';
import { Card } from '@/shared/components/ui/Card';
import { Button } from '@/shared/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group';
import { Play, Pause, ArrowUpDown, ArrowUp, ArrowDown, Star } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/components/ui/table';
import { Progress } from '@/shared/components/ui/Progress';
import { useResultsStore } from '../stores/resultsStore';
import type { SortableColumn } from '../types/results.types';

interface Candidate {
  id: string;
  name: string;
  overallScore: number;
  similarity: number;
  mos: number;
  wer: number;
  audioUrl?: string;
}

interface ComparisonTableProps {
  isDark: boolean;
  candidates: Candidate[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function ComparisonTable({ isDark, candidates, selectedId, onSelect }: ComparisonTableProps) {
  // Zustand store에서 정렬 상태와 오디오 재생 상태 가져오기
  const { sortColumn, sortDirection, audioPlayingId, setSortConfig, toggleAudio } = useResultsStore();

  // 미리듣기용 audio element ref
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-card';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const hoverBg = isDark ? 'hover:bg-[#252525]' : 'hover:bg-muted/50';

  // 오디오 재생/정지 제어
  useEffect(() => {
    if (!audioRef.current) return;

    if (audioPlayingId) {
      const candidate = candidates.find((c) => c.id === audioPlayingId);
      if (candidate?.audioUrl) {
        audioRef.current.src = candidate.audioUrl;
        audioRef.current.play().catch((err) => {
          console.error('Audio play error:', err);
          toggleAudio(audioPlayingId); // 에러 시 상태 초기화
        });
      } else {
        toggleAudio(audioPlayingId);
      }
    } else {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [audioPlayingId, candidates, toggleAudio]);

  // 정렬 핸들러 - Zustand store 업데이트
  const handleSort = (column: SortableColumn) => {
    if (sortColumn === column) {
      setSortConfig(column, sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortConfig(column, 'desc');
    }
  };

  // 정렬된 후보 목록 - useMemo로 성능 최적화
  const sortedCandidates = useMemo(() => {
    if (!sortColumn) return candidates;

    // SortableColumn을 Candidate 키로 매핑
    const columnMap: Record<SortableColumn, keyof Candidate> = {
      overall: 'overallScore',
      similarity: 'similarity',
      mos: 'mos',
      wer: 'wer',
    };

    const mappedColumn = columnMap[sortColumn];

    return [...candidates].sort((a, b) => {
      const aVal = a[mappedColumn];
      const bVal = b[mappedColumn];

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }
      return 0;
    });
  }, [candidates, sortColumn, sortDirection]);

  // 정렬 버튼 컴포넌트 - 현재 정렬 상태 표시
  const SortButton = ({ column, children }: { column: SortableColumn; children: React.ReactNode }) => {
    const isActive = sortColumn === column;
    const Icon = !isActive ? ArrowUpDown : sortDirection === 'asc' ? ArrowUp : ArrowDown;

    return (
      <button
        onClick={() => handleSort(column)}
        className={`flex items-center gap-1 transition-colors ${
          isActive
            ? 'text-[#00AEEF]'
            : `${textSecondary} ${isDark ? 'hover:text-[#E0E0E0]' : 'hover:text-foreground'}`
        }`}
      >
        {children}
        <Icon className="w-3 h-3" />
      </button>
    );
  };

  return (
    <Card className={`${bgColor} border ${borderColor} p-6 mb-8`}>
      <h2 className={`text-2xl ${textPrimary} mb-6`}>전체 더빙 후보 비교</h2>

      <div className="overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow className={borderColor}>
              <TableHead className={textSecondary}>선택</TableHead>
              <TableHead className={textSecondary}>후보</TableHead>
              <TableHead className={textSecondary}>미리듣기</TableHead>
              <TableHead className={textSecondary}>
                <SortButton column="overall">종합 점수</SortButton>
              </TableHead>
              <TableHead className={textSecondary}>
                <SortButton column="similarity">유사도</SortButton>
              </TableHead>
              <TableHead className={textSecondary}>
                <SortButton column="mos">음질 (MOS)</SortButton>
              </TableHead>
              <TableHead className={textSecondary}>
                <SortButton column="wer">발음 정확도</SortButton>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {sortedCandidates.map((candidate) => (
              <TableRow
                key={candidate.id}
                className={`${borderColor} ${hoverBg} transition-colors cursor-pointer ${
                  selectedId === candidate.id ? (isDark ? 'bg-[#00AEEF]/10' : 'bg-[#00AEEF]/5') : ''
                }`}
                onClick={() => onSelect(candidate.id)}
              >
                <TableCell>
                  <RadioGroup value={selectedId} onValueChange={onSelect}>
                    <RadioGroupItem value={candidate.id} />
                  </RadioGroup>
                </TableCell>
                <TableCell className={textPrimary}>{candidate.name}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={(e) => {
                      e.stopPropagation(); // 행 클릭 이벤트 전파 방지
                      toggleAudio(candidate.id);
                    }}
                    disabled={!candidate.audioUrl}
                  >
                    {audioPlayingId === candidate.id ? (
                      <Pause className="w-4 h-4 text-[#00AEEF]" />
                    ) : (
                      <Play className="w-4 h-4" />
                    )}
                  </Button>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Progress value={candidate.overallScore} className="w-20 h-2" />
                    <span className={`${textPrimary} min-w-[3ch]`}>{candidate.overallScore}</span>
                  </div>
                </TableCell>
                <TableCell className={textPrimary}>{candidate.similarity}%</TableCell>
                <TableCell>
                  <div className="flex items-center gap-1">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3 h-3 ${
                          i < Math.floor(candidate.mos)
                            ? 'fill-yellow-400 text-yellow-400'
                            : 'text-gray-400'
                        }`}
                      />
                    ))}
                    <span className={`ml-2 ${textSecondary} text-sm`}>{candidate.mos}/5.0</span>
                  </div>
                </TableCell>
                <TableCell className={textPrimary}>{candidate.wer}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* Hidden audio element for preview playback */}
      <audio
        ref={audioRef}
        onEnded={() => toggleAudio(audioPlayingId || '')}
        onError={() => toggleAudio(audioPlayingId || '')}
        className="hidden"
      />
    </Card>
  );
}
