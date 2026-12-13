'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ExternalLink,
  FolderKanban,
  Pencil,
  Plus,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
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
import type { CreateProjectPayload, Project } from '@/types/api';

interface ProjectFormState {
  ulid: string | null;
  title: string;
  type: 'video' | 'gallery' | 'case_study';
  summary: string;
  description: string;
  client_name: string;
  role: string;
  year: string;
  video_url: string;
  tools: string;
  is_featured: boolean;
  is_published: boolean;
}

const EMPTY_FORM: ProjectFormState = {
  ulid: null,
  title: '',
  type: 'video',
  summary: '',
  description: '',
  client_name: '',
  role: '',
  year: String(new Date().getFullYear()),
  video_url: '',
  tools: '',
  is_featured: false,
  is_published: true,
};

function toFormState(project: Project): ProjectFormState {
  return {
    ulid: project.ulid,
    title: project.title,
    type: project.type,
    summary: project.summary ?? '',
    description: project.description ?? '',
    client_name: project.client_name ?? '',
    role: project.role ?? '',
    year: project.year ? String(project.year) : '',
    video_url: project.video_url ?? '',
    tools: project.tools.join(', '),
    is_featured: project.is_featured,
    is_published: project.is_published,
  };
}

export default function DashboardProjectsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const t = messages.dashboard;

  const [editorOpen, setEditorOpen] = useState(false);
  const [form, setForm] = useState<ProjectFormState>(EMPTY_FORM);

  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchProjects(),
  });

  const saveMutation = useMutation({
    mutationFn: async (state: ProjectFormState) => {
      const parsedYear = state.year.trim() ? Number(state.year) : null;
      const payload: CreateProjectPayload = {
        type: state.type,
        title: state.title.trim(),
        summary: state.summary.trim() || null,
        description: state.description.trim() || null,
        client_name: state.client_name.trim() || null,
        role: state.role.trim() || null,
        year: parsedYear && !Number.isNaN(parsedYear) ? parsedYear : null,
        video_url: state.video_url.trim() || null,
        tools: state.tools
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean),
        is_featured: state.is_featured,
        is_published: state.is_published,
      };

      if (state.ulid) {
        return updateProject(state.ulid, payload);
      }
      return createProject(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast(t.projectSaved, 'success');
      setEditorOpen(false);
      setForm(EMPTY_FORM);
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to save project',
        'error',
      );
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

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setEditorOpen(true);
  };

  const openEdit = (project: Project) => {
    setForm(toFormState(project));
    setEditorOpen(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    saveMutation.mutate(form);
  };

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
          onClick={openCreate}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-lg bg-amber-400 px-4 text-sm font-semibold text-zinc-950 transition-all hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t.quickCreateProject}
        </button>
      </div>

      {editorOpen && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-xl border border-amber-400/30 bg-zinc-900/80 p-5 sm:p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-100">
              {form.ulid ? `Edit: ${form.title}` : t.quickCreateProject}
            </h2>
            <button
              type="button"
              aria-label={t.closeEditor}
              onClick={() => setEditorOpen(false)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="proj-title"
                className="block text-xs font-medium text-zinc-400"
              >
                Title
              </label>
              <input
                id="proj-title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div>
              <label
                htmlFor="proj-type"
                className="block text-xs font-medium text-zinc-400"
              >
                Format
              </label>
              <select
                id="proj-type"
                value={form.type}
                onChange={(e) =>
                  setForm({
                    ...form,
                    type: e.target.value as 'video' | 'gallery' | 'case_study',
                  })
                }
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              >
                <option value="video">Video</option>
                <option value="gallery">Gallery</option>
                <option value="case_study">Case Study</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="proj-client"
                className="block text-xs font-medium text-zinc-400"
              >
                Client
              </label>
              <input
                id="proj-client"
                value={form.client_name}
                onChange={(e) =>
                  setForm({ ...form, client_name: e.target.value })
                }
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="proj-role"
                  className="block text-xs font-medium text-zinc-400"
                >
                  Role
                </label>
                <input
                  id="proj-role"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                />
              </div>
              <div>
                <label
                  htmlFor="proj-year"
                  className="block text-xs font-medium text-zinc-400"
                >
                  Year
                </label>
                <input
                  id="proj-year"
                  type="number"
                  value={form.year}
                  onChange={(e) => setForm({ ...form, year: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="proj-video"
                className="block text-xs font-medium text-zinc-400"
              >
                Video URL (YouTube / Vimeo, optional)
              </label>
              <input
                id="proj-video"
                type="url"
                value={form.video_url}
                onChange={(e) =>
                  setForm({ ...form, video_url: e.target.value })
                }
                placeholder="https://vimeo.com/..."
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="proj-tools"
                className="block text-xs font-medium text-zinc-400"
              >
                Tools (comma-separated)
              </label>
              <input
                id="proj-tools"
                value={form.tools}
                onChange={(e) => setForm({ ...form, tools: e.target.value })}
                placeholder="DaVinci Resolve, Premiere Pro"
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="proj-summary"
                className="block text-xs font-medium text-zinc-400"
              >
                Summary
              </label>
              <input
                id="proj-summary"
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="proj-desc"
                className="block text-xs font-medium text-zinc-400"
              >
                Case Study / Description
              </label>
              <textarea
                id="proj-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-zinc-700 bg-zinc-950 p-3 text-sm text-zinc-100 focus-visible:border-amber-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex flex-wrap items-center gap-5">
              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={form.is_featured}
                  onChange={(e) =>
                    setForm({ ...form, is_featured: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
                />
                <span>{t.featuredLabel}</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  checked={form.is_published}
                  onChange={(e) =>
                    setForm({ ...form, is_published: e.target.checked })
                  }
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
                />
                <span>{t.publishedBadge}</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="min-h-[44px] rounded-lg bg-amber-400 px-5 text-sm font-semibold text-zinc-950 transition-all hover:bg-amber-300 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 disabled:opacity-60"
            >
              {saveMutation.isPending ? messages.common.loading : t.saveProject}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : projects.length === 0 ? (
        <EmptyState
          icon={<FolderKanban className="h-10 w-10" aria-hidden="true" />}
          title={t.projectsEmptyTitle}
          description={t.projectsEmptyBody}
          actionLabel={t.quickCreateProject}
          onAction={openCreate}
        />
      ) : (
        <ul className="space-y-3">
          {projects.map((project) => (
            <li
              key={project.ulid}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 transition-colors hover:border-zinc-700"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium text-zinc-100">
                    {project.title}
                  </p>
                  {project.is_featured && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10px] font-medium text-amber-300">
                      <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      {t.featuredLabel}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-mono text-xs text-zinc-400">
                  {project.type.replace('_', ' ')} · /{project.slug}
                  {project.year ? ` · ${project.year}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {project.is_published && (
                  <Link
                    href={`/work/${project.slug}`}
                    className="inline-flex min-h-[44px] items-center gap-1 rounded-lg border border-zinc-800 px-3 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-600 hover:text-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                  >
                    <span>View</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(project)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-zinc-700 px-3 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  {t.editProject}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleMutation.mutate({
                      ulid: project.ulid,
                      published: !project.is_published,
                    })
                  }
                  className={`min-h-[44px] rounded-lg border px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400 ${
                    project.is_published
                      ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                      : 'border-zinc-700 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  {project.is_published ? t.publishedBadge : t.draftBadge}
                </button>
                <button
                  type="button"
                  aria-label={`${t.delete} ${project.title}`}
                  onClick={() => deleteMutation.mutate(project.ulid)}
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
