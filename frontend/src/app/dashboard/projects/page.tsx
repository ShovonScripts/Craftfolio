'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FolderKanban, Trash2 } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import {
  createProject,
  deleteProject,
  fetchProjects,
  updateProject,
} from '@/lib/projects';
import messages from '@/messages/en.json';

export default function DashboardProjectsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const t = messages.dashboard;

  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchProjects(),
  });

  const createMutation = useMutation({
    mutationFn: () =>
      createProject({
        type: 'video',
        title: 'Untitled Project',
        is_published: false,
      }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast('Project created.', 'success');
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ ulid, published }: { ulid: string; published: boolean }) =>
      updateProject(ulid, { is_published: published }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast(t.projectDeleted, 'success');
    },
  });

  const projects = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-50">
            {t.projectsTitle}
          </h1>
          <p className="mt-1 text-sm text-zinc-400">{t.projectsSubtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => createMutation.mutate()}
          disabled={createMutation.isPending}
          className="min-h-[44px] rounded-lg bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition-colors hover:bg-amber-300 disabled:opacity-60"
        >
          {t.quickCreateProject}
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-10 w-10" />}
          title={t.projectsEmptyTitle}
          description={t.projectsEmptyBody}
          actionLabel={t.quickCreateProject}
          onAction={() => createMutation.mutate()}
        />
      ) : (
        <ul className="space-y-3">
          {projects.map((project) => (
            <li
              key={project.ulid}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate font-medium text-zinc-100">
                  {project.title}
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {project.type.replace('_', ' ')} · /{project.slug}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    toggleMutation.mutate({
                      ulid: project.ulid,
                      published: !project.is_published,
                    })
                  }
                  className={`min-h-[44px] rounded-lg border px-3 text-xs font-medium ${
                    project.is_published
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-zinc-700 text-zinc-400'
                  }`}
                >
                  {project.is_published ? t.publishedBadge : t.draftBadge}
                </button>
                <button
                  type="button"
                  aria-label={`${t.delete} ${project.title}`}
                  onClick={() => deleteMutation.mutate(project.ulid)}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
