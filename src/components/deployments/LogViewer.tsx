import React, { useState, useEffect, useRef, useMemo } from 'react';
import { LogEntry, StageId } from '../../types';
import { 
  Terminal, 
  Copy, 
  Check, 
  Search, 
  ArrowDown, 
  Filter, 
  Maximize2, 
  Minimize2,
  Trash2
} from 'lucide-react';
import { cn } from '../../utils/cn';

interface LogViewerProps {
  logs: LogEntry[];
  selectedStageId?: StageId;
  onClearLogs?: () => void;
  className?: string;
}

export function LogViewer({ logs, selectedStageId, className }: LogViewerProps) {
  const [filterQuery, setFilterQuery] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [copied, setCopied] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [levelFilter, setLevelFilter] = useState<'all' | 'stdout' | 'stderr' | 'info' | 'warn' | 'success'>('all');

  const scrollRef = useRef<HTMLDivElement>(null);

  // Filter logs by search query, selected stage, and log level
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      if (selectedStageId && log.stageId && log.stageId !== selectedStageId) {
        return false;
      }
      if (levelFilter !== 'all' && log.level !== levelFilter) {
        return false;
      }
      if (filterQuery.trim()) {
        const q = filterQuery.toLowerCase();
        return log.message.toLowerCase().includes(q) || log.timestamp.includes(q);
      }
      return true;
    });
  }, [logs, selectedStageId, levelFilter, filterQuery]);

  // Auto-scroll when new logs arrive if enabled
  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [filteredLogs, autoScroll]);

  const handleCopy = () => {
    const raw = filteredLogs.map((l) => `[${l.timestamp}] [${l.level.toUpperCase()}] ${l.message}`).join('\n');
    navigator.clipboard.writeText(raw);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getLogStyle = (level: LogEntry['level']) => {
    switch (level) {
      case 'stderr':
        return 'text-rose-400 bg-rose-500/10 font-semibold';
      case 'warn':
        return 'text-amber-400 font-medium';
      case 'success':
        return 'text-emerald-400 font-medium';
      case 'info':
        return 'text-blue-400';
      case 'stdout':
      default:
        return 'text-slate-300 dark:text-zinc-300';
    }
  };

  return (
    <div
      className={cn(
        'flex flex-col rounded-xl border border-border/80 bg-[#090d16] text-slate-200 shadow-xl overflow-hidden font-mono text-xs transition-all',
        isFullscreen ? 'fixed inset-4 z-50 shadow-2xl' : 'h-[500px]',
        className
      )}
    >
      {/* Terminal Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 bg-[#0f172a]/90 border-b border-border/40 select-none">
        {/* Left: Window Dots & Title */}
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5">
            <div className="h-2.5 w-2.5 rounded-full bg-rose-500/80" />
            <div className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
            <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/80" />
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-300 font-medium pl-1">
            <Terminal className="h-3.5 w-3.5 text-blue-400" />
            <span>deployment-stream.log</span>
            {selectedStageId && (
              <span className="px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 text-[10px]">
                stage: {selectedStageId}
              </span>
            )}
          </div>
        </div>

        {/* Right: Controls & Filters */}
        <div className="flex items-center gap-2">
          {/* Search box */}
          <div className="relative flex items-center">
            <Search className="absolute left-2 h-3 w-3 text-slate-400" />
            <input
              type="text"
              placeholder="Filter logs..."
              value={filterQuery}
              onChange={(e) => setFilterQuery(e.target.value)}
              className="h-7 w-32 sm:w-44 rounded bg-slate-950/70 border border-slate-700/60 pl-7 pr-2 text-[11px] text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Log Level Dropdown */}
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value as any)}
            className="h-7 rounded bg-slate-950/70 border border-slate-700/60 px-2 text-[11px] text-slate-300 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="all">All Levels</option>
            <option value="stdout">stdout</option>
            <option value="stderr">stderr (errors)</option>
            <option value="info">info</option>
            <option value="success">success</option>
          </select>

          {/* Auto Scroll Toggle */}
          <button
            type="button"
            onClick={() => setAutoScroll(!autoScroll)}
            className={cn(
              'h-7 px-2 rounded flex items-center gap-1 text-[11px] border transition-colors',
              autoScroll
                ? 'bg-blue-600/30 text-blue-300 border-blue-500/50'
                : 'bg-slate-950/50 text-slate-400 border-slate-700/60 hover:text-slate-200'
            )}
            title="Auto-scroll on new logs"
          >
            <ArrowDown className={cn('h-3 w-3', autoScroll && 'animate-bounce')} />
            <span className="hidden sm:inline">Auto-scroll</span>
          </button>

          {/* Copy Logs Button */}
          <button
            type="button"
            onClick={handleCopy}
            className="h-7 px-2 rounded flex items-center gap-1 text-[11px] bg-slate-950/50 text-slate-300 border border-slate-700/60 hover:text-white hover:bg-slate-800 transition-colors"
            title="Copy logs to clipboard"
          >
            {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
            <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
          </button>

          {/* Fullscreen Toggle */}
          <button
            type="button"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="h-7 w-7 rounded flex items-center justify-center bg-slate-950/50 text-slate-300 border border-slate-700/60 hover:text-white hover:bg-slate-800 transition-colors"
            title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </button>
        </div>
      </div>

      {/* Terminal Body */}
      <div
        ref={scrollRef}
        className="flex-1 p-3.5 overflow-y-auto terminal-scroll divide-y divide-transparent font-mono"
      >
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-slate-500 text-xs">
            <Terminal className="h-6 w-6 mb-2 opacity-50" />
            <p>Waiting for pipeline log streaming...</p>
          </div>
        ) : (
          filteredLogs.map((log, index) => (
            <div
              key={log.id || index}
              className="flex items-start gap-2.5 py-0.5 hover:bg-slate-800/40 rounded px-1 transition-colors leading-relaxed"
            >
              {/* Line Number */}
              <span className="text-[10px] text-slate-600 select-none w-7 text-right shrink-0">
                {index + 1}
              </span>

              {/* Timestamp */}
              <span className="text-[10px] text-slate-500 select-none shrink-0 font-mono">
                [{log.timestamp}]
              </span>

              {/* Log Message */}
              <span className={cn('flex-1 break-all whitespace-pre-wrap', getLogStyle(log.level))}>
                {log.message}
              </span>
            </div>
          ))
        )}
      </div>

      {/* Terminal Status Footer */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-[#0a0f1d] border-t border-border/40 text-[10px] text-slate-400 select-none font-mono">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Live Buffer
          </span>
          <span>{filteredLogs.length} entries</span>
        </div>
        <div>UTF-8 • Kubernetes Log Tail</div>
      </div>
    </div>
  );
}
