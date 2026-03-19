import React, { useState } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/button';
import { RadioGroup, RadioGroupItem } from '../ui/radio-group';
import { Play, ArrowUpDown, Star } from 'lucide-react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../ui/table';
import { Progress } from '../ui/progress';

interface Candidate {
  id: string;
  name: string;
  overallScore: number;
  similarity: number;
  mos: number;
  wer: number;
}

interface ComparisonTableProps {
  isDark: boolean;
  candidates: Candidate[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function ComparisonTable({ isDark, candidates, selectedId, onSelect }: ComparisonTableProps) {
  const [sortColumn, setSortColumn] = useState<keyof Candidate>('overallScore');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-card';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';
  const hoverBg = isDark ? 'hover:bg-[#252525]' : 'hover:bg-muted/50';

  const handleSort = (column: keyof Candidate) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortColumn(column);
      setSortDirection('desc');
    }
  };

  const sortedCandidates = [...candidates].sort((a, b) => {
    const aVal = a[sortColumn];
    const bVal = b[sortColumn];
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
    }
    return 0;
  });

  const SortButton = ({ column, children }: { column: keyof Candidate; children: React.ReactNode }) => (
    <button
      onClick={() => handleSort(column)}
      className={`flex items-center gap-1 ${textSecondary} hover:${textPrimary} transition-colors`}
    >
      {children}
      <ArrowUpDown className="w-3 h-3" />
    </button>
  );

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
                <SortButton column="overallScore">종합 점수</SortButton>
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
                  <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                    <Play className="w-4 h-4" />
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
    </Card>
  );
}
