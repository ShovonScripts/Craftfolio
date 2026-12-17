'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ExternalLink,
  FolderKanban,
  ImagePlus,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  DashboardPageHeader,
  MediaSpecHint,
  ReorderButtons,
} from '@/components/dashboard/SectionShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { createCategory } from '@/lib/content';
import { uploadMediaFile } from '@/lib/media';
import {
  attachProjectMedia,
  createBeforeAfterPair,
  createProject,
  deleteBeforeAfterPair,
  deleteProject,
  detachProjectMedia,
  fetchCategories,
  fetchProject,
  fetchProjects,
  reorderProjects,
  updateProject,
} from '@/lib/projects';
import messages from '@/messages/en.json';
import type { CreateProjectPayload, Project } from '@/types/api';

interface ProjectFormState {
  ulid: string | null;
  title: string;
  type: 'video' | 'gallery' | 'case_study';
  category_id: string;
  summary: string;
  description: string;
  client_name: string;
  role: string;
  year: string;
  video_url: string;
  tools: string;
  cover_media_ulid: string | null;
  cover_preview: string | null;
  preview_media_ulid: string | null;
  is_featured: boolean;
  is_published: boolean;
}

const EMPTY_FORM: ProjectFormState = {
  ulid: null,
  title: '',
  type: 'video',
  category_id: '',
  summary: '',
  description: '',
  client_name: '',
  role: '',
  year: String(new Date().getFullYear()),
  video_url: '',
  tools: '',
  cover_media_ulid: null,
  cover_preview: null,
  preview_media_ulid: null,
  is_featured: false,
  is_published: true,
};

function toFormState(project: Project): ProjectFormState {
  return {
    ulid: project.ulid,
    title: project.title,
    type: project.type,
    category_id: project.category ? String(project.category.id) : '',
    summary: project.summary ?? '',
    description: project.description ?? '',
    client_name: project.client_name ?? '',
    role: project.role ?? '',
    year: project.year ? String(project.year) : '',
    video_url: project.video_url ?? '',
    tools: project.tools.join(', '),
    cover_media_ulid: project.cover?.ulid ?? null,
    cover_preview:
      project.cover?.urls.md ?? project.cover?.urls.original ?? null,
    preview_media_ulid: project.preview?.ulid ?? null,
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
  const [newCategoryName, setNewCategoryName] = useState('');
  const [uploadingCover, setUploadingCover] = useState(false);
  const [uploadingPreview, setUploadingPreview] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [uploadingBeforeAfter, setUploadingBeforeAfter] = useState(false);
  const [beforeFile, setBeforeFile] = useState<File | null>(null);
  const [afterFile, setAfterFile] = useState<File | null>(null);
  const [beforeAfterInputKey, setBeforeAfterInputKey] = useState(0);

  const { data, isLoading } = useQuery({
    queryKey: ['projects'],
    queryFn: () => fetchProjects(),
  });

  const { data: categories = [] } = useQuery({
    queryKey: ['categories'],
    queryFn: fetchCategories,
  });

  const { data: activeDetail } = useQuery({
    queryKey: ['project', form.ulid],
    queryFn: () => fetchProject(form.ulid!),
    enabled: Boolean(editorOpen && form.ulid),
  });

  const categoryMutation = useMutation({
    mutationFn: (name: string) => createCategory(name),
    onSuccess: async (created) => {
      await queryClient.invalidateQueries({ queryKey: ['categories'] });
      setForm((prev) => ({ ...prev, category_id: String(created.id) }));
      setNewCategoryName('');
      toast(`Category "${created.name}" added.`, 'success');
    },
  });

  const saveMutation = useMutation({
    mutationFn: async (state: ProjectFormState) => {
      const parsedYear = state.year.trim() ? Number(state.year) : null;
      const payload: CreateProjectPayload = {
        type: state.type,
        title: state.title.trim(),
        category_id: state.category_id ? Number(state.category_id) : null,
        summary: state.summary.trim() || null,
        description: state.description.trim() || null,
        client_name: state.client_name.trim() || null,
        role: state.role.trim() || null,
        year: parsedYear && !Number.isNaN(parsedYear) ? parsedYear : null,
        video_url: state.video_url.trim() || null,
        cover_media_ulid: state.cover_media_ulid,
        preview_media_ulid: state.preview_media_ulid,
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
    onSuccess: async (saved) => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
      toast(t.projectSaved, 'success');
      if (!form.ulid) {
        setForm(toFormState(saved));
      } else {
        setEditorOpen(false);
        setForm(EMPTY_FORM);
      }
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

  const reorderMutation = useMutation({
    mutationFn: reorderProjects,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['projects'] });
    },
  });

  const projects = data?.data ?? [];

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    reorderMutation.mutate(next.map((p) => p.ulid));
  };

  const handleCoverUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const asset = await uploadMediaFile(file, form.title || 'Project cover');
      setForm((prev) => ({
        ...prev,
        cover_media_ulid: asset.ulid,
        cover_preview: asset.urls.md ?? asset.urls.original,
      }));
      toast('Cover uploaded. Click Save project to apply.', 'info');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to upload cover',
        'error',
      );
    } finally {
      setUploadingCover(false);
      e.target.value = '';
    }
  };

  const handlePreviewUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPreview(true);
    try {
      const asset = await uploadMediaFile(file, form.title || 'Hover preview');
      setForm((prev) => ({ ...prev, preview_media_ulid: asset.ulid }));
      toast('Hover preview video uploaded. Click Save project.', 'info');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to upload preview',
        'error',
      );
    } finally {
      setUploadingPreview(false);
      e.target.value = '';
    }
  };

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !form.ulid) return;
    setUploadingGallery(true);
    try {
      const asset = await uploadMediaFile(file, form.title || 'Gallery image');
      await attachProjectMedia(form.ulid, asset.ulid);
      await queryClient.invalidateQueries({ queryKey: ['project', form.ulid] });
      toast('Image added to project gallery.', 'success');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to attach image',
        'error',
      );
    } finally {
      setUploadingGallery(false);
      e.target.value = '';
    }
  };

  const handleBeforeAfterAdd = async () => {
    if (!form.ulid || !beforeFile || !afterFile) return;
    setUploadingBeforeAfter(true);
    try {
      const [beforeAsset, afterAsset] = await Promise.all([
        uploadMediaFile(beforeFile, 'Before'),
        uploadMediaFile(afterFile, 'After'),
      ]);
      await createBeforeAfterPair(form.ulid, {
        before_media_ulid: beforeAsset.ulid,
        after_media_ulid: afterAsset.ulid,
      });
      setBeforeFile(null);
      setAfterFile(null);
      setBeforeAfterInputKey((k) => k + 1);
      await queryClient.invalidateQueries({ queryKey: ['project', form.ulid] });
      toast('Before/After pair added.', 'success');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to add Before/After pair',
        'error',
      );
    } finally {
      setUploadingBeforeAfter(false);
    }
  };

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

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title={t.projectsTitle}
        description="Create, reorder, upload covers & galleries, and publish projects."
        action={
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] transition-all hover:opacity-90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t.quickCreateProject}
          </button>
        }
      />

      {editorOpen && (
        <div className="space-y-5 rounded-lg border border-[var(--accent)]/40 bg-[var(--bg-elevated)] p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--fg)]">
              {form.ulid ? `Edit: ${form.title}` : t.quickCreateProject}
            </h2>
            <button
              type="button"
              aria-label={t.closeEditor}
              onClick={() => setEditorOpen(false)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--bg)] hover:text-[var(--fg)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="proj-title"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Title
                </label>
                <input
                  id="proj-title"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-type"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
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
                  className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <option value="video">Video</option>
                  <option value="gallery">Gallery</option>
                  <option value="case_study">Case Study</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="proj-cat"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Category
                </label>
                <select
                  id="proj-cat"
                  value={form.category_id}
                  onChange={(e) =>
                    setForm({ ...form, category_id: e.target.value })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                >
                  <option value="">Uncategorized</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={String(cat.id)}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="proj-new-cat"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Quick Add Category
                </label>
                <div className="mt-1 flex gap-2">
                  <input
                    id="proj-new-cat"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g. Commercial"
                    className="min-h-[44px] flex-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  />
                  <button
                    type="button"
                    disabled={!newCategoryName.trim() || categoryMutation.isPending}
                    onClick={() => categoryMutation.mutate(newCategoryName.trim())}
                    className="min-h-[44px] rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/50 disabled:opacity-50"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="proj-client"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Client
                </label>
                <input
                  id="proj-client"
                  value={form.client_name}
                  onChange={(e) =>
                    setForm({ ...form, client_name: e.target.value })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="proj-role"
                    className="block text-xs font-medium text-[var(--fg-muted)]"
                  >
                    Role
                  </label>
                  <input
                    id="proj-role"
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="proj-year"
                    className="block text-xs font-medium text-[var(--fg-muted)]"
                  >
                    Year
                  </label>
                  <input
                    id="proj-year"
                    type="number"
                    value={form.year}
                    onChange={(e) => setForm({ ...form, year: e.target.value })}
                    className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="proj-video"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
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
                  className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
              </div>

              <div>
                <label
                  htmlFor="proj-tools"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Tools (comma-separated)
                </label>
                <input
                  id="proj-tools"
                  value={form.tools}
                  onChange={(e) => setForm({ ...form, tools: e.target.value })}
                  placeholder="DaVinci Resolve, Premiere Pro"
                  className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="proj-summary"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Short Summary
                </label>
                <input
                  id="proj-summary"
                  value={form.summary}
                  onChange={(e) =>
                    setForm({ ...form, summary: e.target.value })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="proj-desc"
                  className="block text-xs font-medium text-[var(--fg-muted)]"
                >
                  Case Study / Full Description
                </label>
                <textarea
                  id="proj-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
              </div>
            </div>

            <div className="grid gap-4 border-t border-[var(--border)] pt-4 sm:grid-cols-2">
              <div className="rounded-md border border-[var(--border)] bg-[var(--bg)]/40 p-3.5">
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                  Project Cover Image
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  {form.cover_preview && (
                    <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded border border-[var(--border)]">
                      <Image
                        src={form.cover_preview}
                        alt="Cover preview"
                        fill
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/60">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {uploadingCover ? 'Uploading...' : 'Upload cover (16:9)'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleCoverUpload}
                      disabled={uploadingCover}
                      className="sr-only"
                    />
                  </label>
                  {form.cover_media_ulid && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          cover_media_ulid: null,
                          cover_preview: null,
                        }))
                      }
                      className="text-xs text-[var(--fg-muted)] hover:text-red-500"
                    >
                      Remove
                    </button>
                  )}
                </div>
                <MediaSpecHint
                  purpose="Thumbnail on Featured & Work cards, video poster, and project share card."
                  dimensions="16:9 widescreen · min 1920 × 1080 px (keep focal subject centered for 21:9 lead crop)"
                  formats="JPG, PNG, WebP, GIF · max 50 MB"
                />
              </div>

              <div className="rounded-md border border-[var(--border)] bg-[var(--bg)]/40 p-3.5">
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                  Hover Preview Video Loop (Optional)
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-3">
                  <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/60">
                    <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {uploadingPreview ? 'Uploading...' : 'Upload hover video'}
                    </span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      onChange={handlePreviewUpload}
                      disabled={uploadingPreview}
                      className="sr-only"
                    />
                  </label>
                  {form.preview_media_ulid && (
                    <>
                      <span className="font-mono text-xs text-emerald-500">
                        Hover video ready
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((prev) => ({
                            ...prev,
                            preview_media_ulid: null,
                          }))
                        }
                        className="text-xs text-[var(--fg-muted)] hover:text-red-500"
                      >
                        Remove
                      </button>
                    </>
                  )}
                </div>
                <MediaSpecHint
                  purpose="Auto-plays silently when desktop visitors hover over this project card."
                  dimensions="16:9 (1280 × 720 or 1920 × 1080 px) · 3–5s muted loop, ≤ 2 MB recommended"
                  formats="MP4, WebM · max 50 MB"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <div className="flex flex-wrap items-center gap-5">
                <label className="flex items-center gap-2 text-xs text-[var(--fg)]">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) =>
                      setForm({ ...form, is_featured: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-[var(--border)] bg-[var(--bg)] accent-[var(--accent)]"
                  />
                  <span>{t.featuredLabel}</span>
                </label>
                <label className="flex items-center gap-2 text-xs text-[var(--fg)]">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) =>
                      setForm({ ...form, is_published: e.target.checked })
                    }
                    className="h-4 w-4 rounded border-[var(--border)] bg-[var(--bg)] accent-[var(--accent)]"
                  />
                  <span>{t.publishedBadge}</span>
                </label>
              </div>

              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="min-h-[44px] rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] hover:opacity-90 disabled:opacity-60"
              >
                {saveMutation.isPending ? messages.common.loading : t.saveProject}
              </button>
            </div>
          </form>

          {form.ulid && (
            <div className="space-y-4 border-t border-[var(--border)] pt-4">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                    Gallery Images ({activeDetail?.media_items?.length ?? 0})
                  </p>
                  <label className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/60">
                    <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {uploadingGallery ? 'Uploading...' : 'Add gallery image'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/gif"
                      onChange={handleGalleryUpload}
                      disabled={uploadingGallery}
                      className="sr-only"
                    />
                  </label>
                </div>

                <MediaSpecHint
                  purpose="Shown in the Masonry Gallery and fullscreen Lightbox on the project detail page."
                  dimensions="Landscape (16:9), portrait (4:5), or square (1:1) · min 1600 px on the longest side"
                  formats="JPG, PNG, WebP, GIF · max 50 MB each"
                />

                {(activeDetail?.media_items?.length ?? 0) > 0 && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {activeDetail?.media_items?.map((item) => {
                      const img =
                        item.media?.urls.thumb ??
                        item.media?.urls.md ??
                        item.media?.urls.original;
                      return (
                        <div
                          key={item.id}
                          className="relative h-20 w-28 overflow-hidden rounded border border-[var(--border)] bg-[var(--bg)]"
                        >
                          {img && (
                            <Image
                              src={img}
                              alt={item.caption || 'Gallery item'}
                              fill
                              sizes="112px"
                              className="object-cover"
                            />
                          )}
                          {item.media?.ulid && (
                            <button
                              type="button"
                              aria-label="Remove image"
                              onClick={async () => {
                                await detachProjectMedia(
                                  form.ulid!,
                                  item.media!.ulid,
                                );
                                await queryClient.invalidateQueries({
                                  queryKey: ['project', form.ulid],
                                });
                              }}
                              className="absolute right-1 top-1 rounded bg-black/80 p-1 text-white hover:text-red-400"
                            >
                              <X className="h-3 w-3" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="border-t border-[var(--border)] pt-4">
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--fg-muted)]">
                  Before / After Slider ({activeDetail?.before_after_pairs?.length ?? 0})
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <input
                    key={`before-${beforeAfterInputKey}`}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="Before image"
                    onChange={(e) => setBeforeFile(e.target.files?.[0] ?? null)}
                    className="text-xs text-[var(--fg-muted)] file:mr-2 file:rounded file:border file:border-[var(--border)] file:bg-[var(--bg)] file:px-2.5 file:py-1.5 file:text-xs file:text-[var(--fg)]"
                  />
                  <input
                    key={`after-${beforeAfterInputKey}`}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    aria-label="After image"
                    onChange={(e) => setAfterFile(e.target.files?.[0] ?? null)}
                    className="text-xs text-[var(--fg-muted)] file:mr-2 file:rounded file:border file:border-[var(--border)] file:bg-[var(--bg)] file:px-2.5 file:py-1.5 file:text-xs file:text-[var(--fg)]"
                  />
                  <button
                    type="button"
                    disabled={!beforeFile || !afterFile || uploadingBeforeAfter}
                    onClick={handleBeforeAfterAdd}
                    className="min-h-[38px] rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/50 disabled:opacity-50"
                  >
                    {uploadingBeforeAfter ? 'Uploading...' : 'Add comparison'}
                  </button>
                </div>
                <MediaSpecHint
                  purpose="Powers the interactive Before/After comparison slider (great for color grading, VFX, or retouching)."
                  dimensions="16:9 (1920 × 1080 px) or 4:3 — both Before and After files must use the exact same dimensions"
                  formats="JPG, PNG, WebP · max 50 MB each"
                />

                {(activeDetail?.before_after_pairs?.length ?? 0) > 0 && (
                  <ul className="mt-3 space-y-1.5">
                    {activeDetail?.before_after_pairs?.map((pair) => (
                      <li
                        key={pair.id}
                        className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--bg)] px-3 py-2 text-xs text-[var(--fg)]"
                      >
                        <span>
                          {pair.label_before} ↔ {pair.label_after}
                        </span>
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteBeforeAfterPair(form.ulid!, pair.id);
                            await queryClient.invalidateQueries({
                              queryKey: ['project', form.ulid],
                            });
                          }}
                          className="text-[var(--fg-muted)] hover:text-red-500"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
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
          {projects.map((project, idx) => (
            <li
              key={project.ulid}
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-4 transition-colors hover:border-[var(--accent)]/40"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-medium text-[var(--fg)]">
                    {project.title}
                  </p>
                  {project.is_featured && (
                    <span className="inline-flex items-center gap-1 rounded border border-[var(--accent)]/40 bg-[var(--accent)]/12 px-2 py-0.5 text-[10px] font-medium text-[var(--accent)]">
                      <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                      {t.featuredLabel}
                    </span>
                  )}
                </div>
                <p className="mt-0.5 font-mono text-xs text-[var(--fg-muted)]">
                  {project.type.replace('_', ' ')}
                  {project.category ? ` · ${project.category.name}` : ''} · /
                  {project.slug}
                  {project.year ? ` · ${project.year}` : ''}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <ReorderButtons
                  index={idx}
                  total={projects.length}
                  label={project.title}
                  onMove={move}
                />
                {project.is_published && (
                  <Link
                    href={`/work/${project.slug}`}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/50"
                  >
                    <span>View</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => openEdit(project)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/50"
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
                  className={`min-h-[40px] rounded-md border px-3 text-xs font-medium ${
                    project.is_published
                      ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-500'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)] hover:text-[var(--fg)]'
                  }`}
                >
                  {project.is_published ? t.publishedBadge : t.draftBadge}
                </button>
                <button
                  type="button"
                  aria-label={`${t.delete} ${project.title}`}
                  onClick={() => deleteMutation.mutate(project.ulid)}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-muted)] hover:border-red-500/40 hover:text-red-500"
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
