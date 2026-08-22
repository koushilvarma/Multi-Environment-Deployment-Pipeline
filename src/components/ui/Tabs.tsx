import React from 'react';
import { cn } from '../../utils/cn';

interface TabsListProps {
  children: React.ReactNode;
  className?: string;
}

export function TabsList({ children, className }: TabsListProps) {
  return (
    <div
      className={cn(
        'inline-flex items-center gap-1 border-b border-border/80 w-full overflow-x-auto no-scrollbar',
        className
      )}
    >
      {children}
    </div>
  );
}

interface TabTriggerProps {
  active: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  badge?: string | number;
  children: React.ReactNode;
  className?: string;
}

export function TabTrigger({
  active,
  onClick,
  icon,
  badge,
  children,
  className,
}: TabTriggerProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-2 px-3.5 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors relative whitespace-nowrap focus-visible:outline-none',
        active
          ? 'border-brand-500 text-brand-500 font-semibold dark:text-brand-400'
          : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border',
        className
      )}
    >
      {icon && <span className="shrink-0">{icon}</span>}
      <span>{children}</span>
      {badge !== undefined && (
        <span
          className={cn(
            'px-1.5 py-0.5 text-[10px] font-semibold rounded-full shrink-0',
            active
              ? 'bg-brand-500/15 text-brand-600 dark:text-brand-400'
              : 'bg-muted text-muted-foreground'
          )}
        >
          {badge}
        </span>
      )}
    </button>
  );
}
