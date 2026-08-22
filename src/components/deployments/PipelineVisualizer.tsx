import React from 'react';
import { PipelineStage, StageId } from '../../types';
import { 
  CheckCircle2, 
  XCircle, 
  Clock, 
  Loader2, 
  Ban, 
  GitBranch, 
  ShieldCheck, 
  Hammer, 
  CheckCheck, 
  Box, 
  CloudUpload, 
  Anchor, 
  Server, 
  HeartPulse 
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface PipelineVisualizerProps {
  stages: PipelineStage[];
  currentStageId?: StageId;
  selectedStageId?: StageId;
  onSelectStage?: (stageId: StageId) => void;
}

export function PipelineVisualizer({
  stages,
  selectedStageId,
  onSelectStage,
}: PipelineVisualizerProps) {
  const stageIcons: Record<StageId, React.ReactNode> = {
    repository: <GitBranch className="h-4 w-4" />,
    validation: <ShieldCheck className="h-4 w-4" />,
    build: <Hammer className="h-4 w-4" />,
    tests: <CheckCheck className="h-4 w-4" />,
    docker_image: <Box className="h-4 w-4" />,
    registry_push: <CloudUpload className="h-4 w-4" />,
    helm_deployment: <Anchor className="h-4 w-4" />,
    kubernetes: <Server className="h-4 w-4" />,
    health_check: <HeartPulse className="h-4 w-4" />,
  };

  return (
    <div className="w-full bg-card/80 border border-border/80 rounded-xl p-4 sm:p-5 shadow-sm overflow-hidden">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Deployment Pipeline
          </h3>
          <p className="text-xs text-foreground font-medium mt-0.5">
            Automated End-to-End Delivery Sequence
          </p>
        </div>
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" /> Succeeded
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-blue-500 animate-pulse" /> Running
          </span>
          <span className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-muted-foreground/40" /> Pending
          </span>
        </div>
      </div>

      {/* Horizontal Pipeline on Desktop / Grid on Tablet / Stack on Mobile */}
      <div className="relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-2.5">
          {stages.map((stage, idx) => {
            const isSelected = selectedStageId === stage.id;
            const isRunning = stage.status === 'RUNNING';
            const isSuccess = stage.status === 'SUCCESS';
            const isFailed = stage.status === 'FAILED';
            const isSkipped = stage.status === 'SKIPPED';
            const isPending = stage.status === 'PENDING';

            let statusIcon = <Clock className="h-3.5 w-3.5 text-muted-foreground/60" />;
            let borderColor = 'border-border/60';
            let bgGlow = 'bg-card/60';

            if (isRunning) {
              statusIcon = <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-500" />;
              borderColor = 'border-blue-500 ring-2 ring-blue-500/20';
              bgGlow = 'bg-blue-500/10';
            } else if (isSuccess) {
              statusIcon = <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />;
              borderColor = 'border-emerald-500/40 hover:border-emerald-500';
              bgGlow = 'bg-emerald-500/5';
            } else if (isFailed) {
              statusIcon = <XCircle className="h-3.5 w-3.5 text-rose-500" />;
              borderColor = 'border-rose-500/60 ring-1 ring-rose-500/20';
              bgGlow = 'bg-rose-500/10';
            } else if (isSkipped) {
              statusIcon = <Ban className="h-3.5 w-3.5 text-zinc-500" />;
              borderColor = 'border-border/40 opacity-60';
            }

            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => onSelectStage && onSelectStage(stage.id)}
                className={cn(
                  'flex flex-col text-left p-3 rounded-lg border transition-all relative group',
                  bgGlow,
                  borderColor,
                  isSelected && 'ring-2 ring-brand-500 border-brand-500 shadow-md',
                  'hover:scale-[1.02] active:scale-[0.99]'
                )}
              >
                {/* Top: Icon + Stage number */}
                <div className="flex items-center justify-between mb-2">
                  <div
                    className={cn(
                      'p-1.5 rounded-md text-foreground transition-colors',
                      isRunning ? 'bg-blue-500 text-white' : isSuccess ? 'bg-emerald-500/20 text-emerald-500' : 'bg-muted/80'
                    )}
                  >
                    {stageIcons[stage.id]}
                  </div>
                  <span className="text-[10px] font-mono text-muted-foreground font-semibold">
                    0{idx + 1}
                  </span>
                </div>

                {/* Stage Name */}
                <div className="font-semibold text-xs text-foreground tracking-tight line-clamp-1 mb-1">
                  {stage.name}
                </div>

                {/* Bottom Status & Duration */}
                <div className="mt-auto flex items-center justify-between text-[11px] pt-1">
                  <div className="flex items-center gap-1.5">
                    {statusIcon}
                    <span
                      className={cn(
                        'capitalize font-medium text-[10px]',
                        isRunning && 'text-blue-500 font-semibold',
                        isSuccess && 'text-emerald-500',
                        isFailed && 'text-rose-500',
                        isPending && 'text-muted-foreground'
                      )}
                    >
                      {stage.status.toLowerCase()}
                    </span>
                  </div>

                  {stage.durationSeconds !== undefined && stage.durationSeconds > 0 && (
                    <span className="text-[10px] font-mono text-muted-foreground bg-muted/50 px-1 rounded">
                      {stage.durationSeconds}s
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
