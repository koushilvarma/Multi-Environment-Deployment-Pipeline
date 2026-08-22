import React, { useState } from 'react';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Deployment } from '../../types';
import { RotateCcw, AlertTriangle, GitCommit, Check } from 'lucide-react';

interface RollbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  deployment: Deployment | null;
  onConfirmRollback: (deploymentId: string) => Promise<void>;
}

export function RollbackModal({
  isOpen,
  onClose,
  deployment,
  onConfirmRollback,
}: RollbackModalProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);

  if (!deployment) return null;

  const handleRollback = async () => {
    try {
      setIsLoading(true);
      await onConfirmRollback(deployment.id);
      onClose();
    } catch (err) {
      console.error('Failed to execute rollback', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={`Rollback ${deployment.projectName}`}
      description={`Deploy target version from deployment ${deployment.id}`}
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="destructive"
            size="sm"
            isLoading={isLoading}
            disabled={!acknowledged}
            onClick={handleRollback}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
          >
            Execute Rollback
          </Button>
        </>
      }
    >
      <div className="space-y-4 text-xs">
        <div className="flex items-start gap-3 p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="font-semibold">Zero-Downtime Rollback Trigger</p>
            <p className="text-muted-foreground text-[11px] leading-relaxed">
              This action will trigger an automated rolling update in Kubernetes namespace{' '}
              <code className="font-mono text-foreground">{deployment.namespace}</code> to redeploy the exact container image artifact from commit{' '}
              <code className="font-mono text-foreground">{deployment.commitHash}</code>.
            </p>
          </div>
        </div>

        <div className="p-3 rounded-lg border border-border/80 bg-muted/20 space-y-2 font-mono">
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Target Deployment:</span>
            <span className="font-semibold text-foreground">{deployment.id}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Environment:</span>
            <span className="font-semibold uppercase text-brand-500">{deployment.environment}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Commit Hash:</span>
            <span className="flex items-center gap-1 text-foreground">
              <GitCommit className="h-3 w-3" /> {deployment.commitHash}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Image Tag:</span>
            <span className="text-[11px] text-foreground truncate max-w-[200px]">{deployment.imageTag}</span>
          </div>
        </div>

        <label className="flex items-start gap-2.5 p-2 rounded hover:bg-muted/40 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            className="mt-0.5 rounded border-border text-brand-600 focus:ring-brand-500"
          />
          <span className="text-muted-foreground text-[11px] leading-snug">
            I confirm that I want to rollback to this release and trigger automated pod replacement.
          </span>
        </label>
      </div>
    </Modal>
  );
}
