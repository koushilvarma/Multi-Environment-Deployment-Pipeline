import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Rocket, 
  Layers, 
  FolderGit2, 
  Server, 
  Activity, 
  History, 
  Settings, 
  HelpCircle,
  LogOut,
  Github
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../utils/cn';

interface SidebarProps {
  isOpen?: boolean;
  onClose?: () => void;
}

export function Sidebar({ isOpen, onClose }: SidebarProps) {
  const { user, logout } = useAuth();

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'Deployments', href: '/deployments', icon: Layers },
    { name: 'Projects', href: '/projects', icon: FolderGit2 },
    { name: 'Environments', href: '/environments', icon: Server },
    { name: 'Monitoring', href: '/monitoring', icon: Activity },
    { name: 'Activity', href: '/activity', icon: History },
  ];

  const secondaryNav = [
    { name: 'Settings', href: '/settings', icon: Settings },
    { name: 'Documentation', href: 'https://github.com/koushilvarma/Multi-Environment-Deployment-Pipeline', icon: HelpCircle, external: true },
  ];

  const content = (
    <div className="flex flex-col h-full bg-card/60 backdrop-blur-xl border-r border-border/80 text-foreground w-64 select-none">
      {/* Brand Logo */}
      <div className="p-4 border-b border-border/60 flex items-center justify-between">
        <NavLink to="/dashboard" className="flex items-center gap-2.5 font-bold text-base tracking-tight text-foreground">
          <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20">
            <Rocket className="h-4 w-4" />
          </div>
          <div>
            <span className="bg-gradient-to-r from-foreground to-foreground/80 bg-clip-text">DevDeploy</span>
            <span className="block text-[10px] text-muted-foreground font-mono font-normal">K8s Orchestrator</span>
          </div>
        </NavLink>
      </div>

      {/* Main Nav */}
      <div className="flex-1 py-4 px-3 space-y-6 overflow-y-auto">
        <div className="space-y-1">
          <p className="px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Platform
          </p>
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group',
                    isActive
                      ? 'bg-brand-500/15 text-brand-600 dark:text-brand-400 font-semibold shadow-xs'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-105" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>

        <div className="space-y-1">
          <p className="px-3 text-[10px] font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            Preferences
          </p>
          {secondaryNav.map((item) => {
            const Icon = item.icon;
            if (item.external) {
              return (
                <a
                  key={item.name}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium text-muted-foreground hover:bg-accent/60 hover:text-foreground transition-all group"
                >
                  <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-105" />
                  <span>{item.name}</span>
                </a>
              );
            }
            return (
              <NavLink
                key={item.name}
                to={item.href}
                onClick={onClose}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-all group',
                    isActive
                      ? 'bg-brand-500/15 text-brand-600 dark:text-brand-400 font-semibold shadow-xs'
                      : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0 transition-transform group-hover:scale-105" />
                <span>{item.name}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Fast Action */}
        <div className="pt-2">
          <NavLink
            to="/deploy"
            onClick={onClose}
            className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-lg bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white font-medium text-xs shadow-md shadow-brand-500/20 transition-all hover:scale-[1.01]"
          >
            <Rocket className="h-3.5 w-3.5" />
            <span>+ New Deployment</span>
          </NavLink>
        </div>
      </div>

      {/* User Footer */}
      <div className="p-3 border-t border-border/60 bg-muted/20">
        <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-card/80 border border-border/40">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="relative shrink-0">
              <img
                src={user?.avatarUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=128&h=128&fit=crop&crop=faces'}
                alt={user?.name || 'User'}
                className="h-8 w-8 rounded-full border border-border object-cover"
              />
              {user?.githubConnected && (
                <div className="absolute -bottom-1 -right-1 p-0.5 bg-background rounded-full border border-border">
                  <Github className="h-2.5 w-2.5 text-foreground" />
                </div>
              )}
            </div>
            <div className="min-w-0 leading-tight">
              <p className="text-xs font-semibold text-foreground truncate">{user?.name || 'Koushil Varma'}</p>
              <p className="text-[10px] text-muted-foreground truncate">{user?.email || 'koushil@devdeploy.io'}</p>
            </div>
          </div>
          <button
            onClick={logout}
            className="p-1.5 rounded text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
            title="Sign out"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col shrink-0 fixed inset-y-0 left-0 z-30 w-64">
        {content}
      </aside>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-background/80 backdrop-blur-sm" onClick={onClose} />
          <div className="relative flex-1 flex flex-col max-w-xs w-full animate-fade-in z-10">
            {content}
          </div>
        </div>
      )}
    </>
  );
}
