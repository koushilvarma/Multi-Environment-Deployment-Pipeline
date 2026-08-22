import React from 'react';
import { Menu, Search, Rocket, Terminal, ExternalLink } from 'lucide-react';
import { ThemeToggle } from '../common/ThemeToggle';
import { NotificationDropdown } from '../common/NotificationDropdown';
import { Link } from 'react-router-dom';

interface HeaderProps {
  onOpenMobileMenu: () => void;
  onOpenCommandPalette: () => void;
}

export function Header({ onOpenMobileMenu, onOpenCommandPalette }: HeaderProps) {
  return (
    <header className="sticky top-0 z-20 flex h-14 w-full items-center justify-between border-b border-border/80 bg-background/80 px-4 sm:px-6 backdrop-blur-md">
      {/* Left side: Mobile menu toggle + Global Search trigger */}
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden p-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent/60"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        {/* Global Search Bar (opens command palette) */}
        <button
          type="button"
          onClick={onOpenCommandPalette}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-input bg-card/60 text-xs text-muted-foreground hover:border-brand-500/50 hover:text-foreground transition-all sm:w-64 md:w-80 justify-between group"
        >
          <div className="flex items-center gap-2 truncate">
            <Search className="h-3.5 w-3.5 text-muted-foreground group-hover:text-brand-500 transition-colors shrink-0" />
            <span className="truncate">Search deployments, repos, or jump...</span>
          </div>
          <kbd className="hidden sm:inline-flex items-center rounded border border-border/80 px-1.5 py-0.5 text-[10px] font-mono text-muted-foreground bg-muted/40 shrink-0">
            Ctrl K
          </kbd>
        </button>
      </div>

      {/* Right side: Quick Action + Notifications + Theme */}
      <div className="flex items-center gap-2">
        <Link
          to="/deploy"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-brand-600 hover:bg-brand-500 text-white font-medium text-xs shadow-sm transition-all"
        >
          <Rocket className="h-3.5 w-3.5" />
          <span>New Deploy</span>
        </Link>

        <a
          href="https://github.com/koushilvarma/Multi-Environment-Deployment-Pipeline"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden md:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-mono text-muted-foreground hover:text-foreground hover:bg-accent/60 transition-colors"
        >
          <Terminal className="h-3.5 w-3.5" />
          <span>GitHub Pipeline Repo</span>
          <ExternalLink className="h-2.5 w-2.5 ml-0.5" />
        </a>

        <div className="h-4 w-px bg-border/80 mx-1 hidden sm:block" />

        <NotificationDropdown />
        <ThemeToggle />
      </div>
    </header>
  );
}
