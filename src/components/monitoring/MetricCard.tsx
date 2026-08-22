import React from 'react';
import { Card, CardContent } from '../ui/Card';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { cn } from '../../utils/cn';

interface MetricCardProps {
  title: string;
  value: string | number;
  unit?: string;
  trend?: number; // e.g. +2.4 or -1.2
  trendLabel?: string;
  icon?: React.ReactNode;
  description?: string;
  className?: string;
}

export function MetricCard({
  title,
  value,
  unit,
  trend,
  trendLabel = 'vs last hour',
  icon,
  description,
  className,
}: MetricCardProps) {
  const isPositive = trend !== undefined && trend > 0;
  const isNegative = trend !== undefined && trend < 0;

  return (
    <Card className={cn('overflow-hidden', className)}>
      <CardContent className="p-5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
          </span>
          {icon && <div className="p-2 rounded-lg bg-muted/60 text-muted-foreground">{icon}</div>}
        </div>

        <div className="mt-2 flex items-baseline gap-1.5">
          <span className="text-2xl font-bold tracking-tight text-foreground">{value}</span>
          {unit && <span className="text-xs font-mono text-muted-foreground">{unit}</span>}
        </div>

        <div className="mt-3 flex items-center justify-between text-xs">
          {trend !== undefined ? (
            <div className="flex items-center gap-1">
              <span
                className={cn(
                  'inline-flex items-center gap-0.5 font-medium text-[11px] px-1.5 py-0.5 rounded',
                  isPositive
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : isNegative
                    ? 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    : 'bg-muted text-muted-foreground'
                )}
              >
                {isPositive ? (
                  <TrendingUp className="h-3 w-3" />
                ) : isNegative ? (
                  <TrendingDown className="h-3 w-3" />
                ) : (
                  <Minus className="h-3 w-3" />
                )}
                {trend > 0 ? `+${trend}` : trend}%
              </span>
              <span className="text-[10px] text-muted-foreground">{trendLabel}</span>
            </div>
          ) : (
            description && <span className="text-[10px] text-muted-foreground">{description}</span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
