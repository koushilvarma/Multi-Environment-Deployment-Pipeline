import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import * as projectsApi from '../../api/projects';
import { PageHeader } from '../../components/ui/PageHeader';
import { Button } from '../../components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../../components/ui/Card';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { 
  Rocket, 
  FolderGit2, 
  Search, 
  ExternalLink, 
  GitBranch, 
  Activity, 
  ArrowRight,
  Layers
} from 'lucide-react';
import { formatTimeAgo } from '../../utils/cn';

export function ProjectsList() {
  const [search, setSearch] = useState('');

  const { data: projects = [], isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: projectsApi.getProjects,
  });

  const filteredProjects = projects.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.framework.toLowerCase().includes(search.toLowerCase()) ||
      p.environment.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Registered Applications"
        description="All microservices and web applications connected to your Kubernetes cluster."
        breadcrumbs={[
          { label: 'Dashboard', href: '/dashboard' },
          { label: 'Projects' },
        ]}
        actions={
          <Link to="/deploy">
            <Button variant="brand" size="sm" leftIcon={<Rocket className="h-4 w-4" />}>
              + Deploy New Project
            </Button>
          </Link>
        }
      />

      {/* Search Input */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative w-full max-w-sm">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-3 text-xs bg-card border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-brand-500 text-foreground"
          />
        </div>
        <span className="text-xs text-muted-foreground font-mono">
          {filteredProjects.length} applications
        </span>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredProjects.map((project) => (
          <Card
            key={project.id}
            className="hover:border-brand-500/50 transition-all group flex flex-col justify-between"
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-brand-500/10 text-brand-500 shrink-0">
                    <FolderGit2 className="h-5 w-5" />
                  </div>
                  <div>
                    <Link
                      to={`/projects/${project.id}`}
                      className="text-base font-bold text-foreground hover:text-brand-500 transition-colors"
                    >
                      {project.name}
                    </Link>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mt-0.5">
                      <span className="font-medium text-foreground">{project.framework}</span>
                      <span>•</span>
                      <span className="font-mono text-[11px]">{project.runtimeVersion}</span>
                    </div>
                  </div>
                </div>

                <StatusBadge status={project.status} size="sm" />
              </div>
            </CardHeader>

            <CardContent className="space-y-3 pt-0">
              <p className="text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {project.description}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-border/50 text-[11px] font-mono">
                <div>
                  <span className="text-muted-foreground block text-[10px]">Environment:</span>
                  <span className="uppercase font-semibold text-foreground">{project.environment}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block text-[10px]">Namespace:</span>
                  <span className="text-foreground">{project.namespace}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-border/50 text-xs">
                <span className="text-muted-foreground text-[11px]">
                  Last deployed {project.lastDeployedAt ? formatTimeAgo(project.lastDeployedAt) : 'recently'}
                </span>

                <Link
                  to={`/projects/${project.id}`}
                  className="text-brand-500 hover:text-brand-400 font-semibold inline-flex items-center gap-1 group-hover:translate-x-0.5 transition-transform"
                >
                  Manage <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
