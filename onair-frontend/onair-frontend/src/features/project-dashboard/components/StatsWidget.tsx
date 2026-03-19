import { Card } from '@/shared/components/ui/Card';

interface StatsWidgetProps {
  isDark: boolean;
  totalProjects: number;
  inProgressCount: number;
  completedCount: number;
}

export function StatsWidget({ isDark, totalProjects, inProgressCount, completedCount }: StatsWidgetProps) {
  const bgColor = isDark ? 'bg-[#1E1E1E]' : 'bg-card';
  const borderColor = isDark ? 'border-[#2A2A2A]' : 'border-border';
  const textPrimary = isDark ? 'text-[#E0E0E0]' : 'text-foreground';
  const textSecondary = isDark ? 'text-[#A0A0A0]' : 'text-muted-foreground';

  const summaryItems = [
    {
      label: '전체 프로젝트',
      value: totalProjects,
      highlight: false,
    },
    {
      label: '진행 중',
      value: inProgressCount,
      highlight: true,
    },
    {
      label: '완료됨',
      value: completedCount,
      highlight: false,
    },
  ];

  return (
    <div className="mb-8">
      <Card className={`${bgColor} border ${borderColor} p-6`}>
        <h3 className={`text-sm ${textSecondary} mb-4`}>나의 현황</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {summaryItems.map(({ label, value, highlight }) => (
            <div key={label} className="space-y-1">
              <span className={`text-sm ${textSecondary}`}>{label}</span>
              <div
                className={`text-3xl font-semibold ${
                  highlight ? 'text-[#00AEEF]' : textPrimary
                }`}
              >
                {value}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}

