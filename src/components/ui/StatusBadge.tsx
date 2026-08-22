import React from 'react';
import { DeploymentStatus, StageStatus } from '../../types';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Loader2, 
  AlertTriangle, 
  Ban, 
  PlayCircle 
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface StatusBadgeProps {
  status: DeploymentStatus | StageStatus | string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  showText?: boolean;
}

export function StatusBadge({ status, size = 'md', className, showText = true }: StatusBadgeProps) {
  const normStatus = status.toUpperCase();

  let colorClasses = 'bg-muted text-muted-foreground border-border';
  let Icon = Clock;
  let label = status;
  let animate = false;

  switch (normStatus) {
    case 'RUNNING':
    case 'SUCCESS':
    case 'HEALTHY':
    case 'OPERATIONAL':
      colorClasses = 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
      Icon = CheckCircle2;
      label = normStatus === 'RUNNING' ? 'Running' : normStatus === 'SUCCESS' ? 'Succeeded' : 'Healthy';
      break;

    case 'QUEUED':
    case 'PENDING':
      colorClasses = 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      Icon = Clock;
      label = 'Queued';
      break;

    case 'VALIDATING':
    case 'BUILDING':
    case 'TESTING':
    case 'DOCKER_BUILD':
    case 'PUSHING':
    case 'DEPLOYING':
    case 'HEALTH_CHECK':
      colorClasses = 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30';
      Icon = Loader2;
      animate = true;
      if (normStatus === 'VALIDATING') label = 'Validating';
      else if (normStatus === 'BUILDING') label = 'Building';
      else if (normStatus === 'TESTING') label = 'Testing';
      else if (normStatus === 'DOCKER_BUILD') label = 'Docker Build';
      else if (normStatus === 'PUSHING') label = 'Pushing Image';
      else if (normStatus === 'DEPLOYING') label = 'Deploying Helm';
      else if (normStatus === 'HEALTH_CHECK') label = 'Health Check';
      else label = 'In Progress';
      break;

    case 'FAILED':
    case 'UNHEALTHY':
    case 'OUTAGE':
      colorClasses = 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20';
      Icon = XCircle;
      label = 'Failed';
      break;

    case 'DEGRADED':
    case 'WARNING':
      colorClasses = 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      Icon = AlertTriangle;
      label = 'Degraded';
      break;

    case 'CANCELLED':
    case 'SKIPPED':
      colorClasses = 'bg-zinc-500/10 text-zinc-500 dark:text-zinc-400 border-zinc-500/20';
      Icon = Ban;
      label = normStatus === 'SKIPPED' ? 'Skipped' : 'Cancelled';
      break;

    default:
      colorClasses = 'bg-muted text-muted-foreground border-border';
      Icon = PlayCircle;
      label = status;
  }

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-[11px] gap-1',
    md: 'px-2.5 py-1 text-xs gap-1.5',
    lg: 'px-3 py-1.5 text-sm gap-2',
  };

  const iconSizes = {
    sm: 'h-3 w-3',
    md: 'h-3.5 w-3.5',
    lg: 'h-4 w-4',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full border shadow-sm select-none',
        colorClasses,
        sizeClasses[size],
        className
      )}
    >
      <Icon className={cn(iconSizes[size], animate && 'animate-spin')} />
      {showText && <span>{label}</span>}
    </span>
  );
}
