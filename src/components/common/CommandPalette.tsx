import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search, 
  Rocket, 
  Layers, 
  Activity, 
  Server, 
  Settings, 
  FolderGit2, 
  ArrowRight,
  Terminal
} from 'lucide-react';
import { INITIAL_PROJECTS, INITIAL_DEPLOYMENTS } from '../../mock/data';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

interface PaletteItem {
  id: string;
  title: string;
  subtitle?: string;
  category: string;
  icon: React.ReactNode;
  path: string;
}

export function CommandPalette({ isOpen, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
        else setQuery('');
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const filteredItems = useMemo(() => {
    const q = query.toLowerCase().trim();

    const quickActions: PaletteItem[] = [
      {
        id: 'act-deploy',
        title: 'Deploy New Application',
        subtitle: 'Start a new GitHub to Kubernetes pipeline',
        category: 'Actions',
        icon: <Rocket className="h-4 w-4 text-brand-500" />,
        path: '/deploy',
      },
      {
        id: 'act-deployments',
        title: 'View Deployments Pipeline',
        subtitle: 'Live delivery stages and log tail',
        category: 'Navigation',
        icon: <Layers className="h-4 w-4 text-blue-500" />,
        path: '/deployments',
      },
      {
        id: 'act-projects',
        title: 'View All Projects',
        subtitle: 'Registered applications directory',
        category: 'Navigation',
        icon: <FolderGit2 className="h-4 w-4 text-purple-500" />,
        path: '/projects',
      },
      {
        id: 'act-monitoring',
        title: 'Open Cluster Monitoring',
        subtitle: 'Prometheus metrics and pod health',
        category: 'Navigation',
        icon: <Activity className="h-4 w-4 text-emerald-500" />,
        path: '/monitoring',
      },
      {
        id: 'act-environments',
        title: 'View Kubernetes Environments',
        subtitle: 'Dev, Staging & Prod clusters',
        category: 'Navigation',
        icon: <Server className="h-4 w-4 text-amber-500" />,
        path: '/environments',
      },
      {
        id: 'act-settings',
        title: 'Platform Settings & GitHub',
        subtitle: 'Manage credentials and theme',
        category: 'Navigation',
        icon: <Settings className="h-4 w-4 text-zinc-400" />,
        path: '/settings',
      },
    ];

    const projectItems: PaletteItem[] = INITIAL_PROJECTS.map((p) => ({
      id: `p-${p.id}`,
      title: p.name,
      subtitle: `${p.framework} • ${p.environment}`,
      category: 'Projects',
      icon: <FolderGit2 className="h-4 w-4 text-indigo-400" />,
      path: `/projects/${p.id}`,
    }));

    const deploymentItems: PaletteItem[] = INITIAL_DEPLOYMENTS.map((d) => ({
      id: `d-${d.id}`,
      title: `${d.id} (${d.projectName})`,
      subtitle: `${d.environment} • ${d.status}`,
      category: 'Deployments',
      icon: <Terminal className="h-4 w-4 text-emerald-400" />,
      path: `/deployments/${d.id}`,
    }));

    const all = [...quickActions, ...projectItems, ...deploymentItems];

    if (!q) return all.slice(0, 8);

    return all.filter(
      (item) =>
        item.title.toLowerCase().includes(q) ||
        (item.subtitle && item.subtitle.toLowerCase().includes(q)) ||
        item.category.toLowerCase().includes(q)
    );
  }, [query]);

  if (!isOpen) return null;

  const handleSelect = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 animate-fade-in">
      <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />

      <div className="relative w-full max-w-xl rounded-xl border border-border/80 bg-card text-card-foreground shadow-2xl overflow-hidden z-10">
        <div className="flex items-center px-4 border-b border-border/60">
          <Search className="h-4 w-4 text-muted-foreground shrink-0" />
          <input
            type="text"
            placeholder="Search projects, deployments, environments, or actions... (Esc to close)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            autoFocus
            className="w-full bg-transparent px-3 py-3.5 text-sm outline-none placeholder:text-muted-foreground/60 text-foreground"
          />
          <kbd className="hidden sm:inline-flex items-center rounded border border-border/80 px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground bg-muted/40">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2 space-y-1">
          {filteredItems.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No matching results found for "{query}"
            </div>
          ) : (
            filteredItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleSelect(item.path)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-left text-xs sm:text-sm hover:bg-accent/70 transition-colors group"
              >
                <div className="flex items-center gap-3">
                  <div className="p-1.5 rounded-md bg-muted/60 text-foreground shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <span className="font-medium text-foreground block">{item.title}</span>
                    {item.subtitle && (
                      <span className="text-xs text-muted-foreground">{item.subtitle}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-muted-foreground/70 uppercase tracking-wider font-mono">
                    {item.category}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </button>
            ))
          )}
        </div>

        <div className="px-4 py-2 bg-muted/20 border-t border-border/60 text-[11px] text-muted-foreground flex items-center justify-between">
          <span>Navigate with click or shortcuts</span>
          <span className="font-mono">DevDeploy Platform v1.0</span>
        </div>
      </div>
    </div>
  );
}
