import React from 'react';
import { Card } from '../ui/card';
import { Progress } from '../ui/progress';

interface StatsWidgetProps {
  isDark: boolean;
}

export function StatsWidget({ isDark }: StatsWidgetProps) {
  const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-card';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';

  return (
    <div className="mb-8">
      {/* Project Stats */}
      <Card className={`${bgColor} border ${borderColor} p-6`}>
        <h3 className={`text-sm ${textSecondary} mb-4`}>나의 현황</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className={textPrimary}>진행 중인 프로젝트</span>
            <span className="text-2xl text-[#00AEEF]">3</span>
          </div>
          <div className="flex items-center justify-between">
            <span className={textPrimary}>완료된 프로젝트</span>
            <span className={`text-2xl ${textPrimary}`}>12</span>
          </div>
        </div>
      </Card>
    </div>
  );
}
