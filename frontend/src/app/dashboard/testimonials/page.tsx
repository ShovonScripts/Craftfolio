'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Eye,
  EyeOff,
  MessageSquareQuote,
  Pencil,
  Plus,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import Image from 'next/image';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import {
  DashboardPageHeader,
  MediaSpecHint,
  ReorderButtons,
} from '@/components/dashboard/SectionShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import {
  createTestimonial,
  deleteTestimonial,
  fetchTestimonials,
  reorderTestimonials,
  updateTestimonial,
} from '@/lib/content';
import { uploadMediaFile } from '@/lib/media';
import type { TestimonialItem } from '@/types/api';

interface TestimonialForm {
  id: number | null;
  author_name: string;
  author_role: string;
  author_company: string;
  avatar_media_ulid: string | null;
  avatar_preview: string | null;
  rating: number;
  quote: string;
  is_visible: boolean;
}

const EMPTY_FORM: TestimonialForm = {
  id: null,
  author_name: '',
  author_role: '',
  author_company: '',
  avatar_media_ulid: null,
  avatar_preview: null,
  rating: 5,
  quote: '',
  is_visible: true,
};

export default function DashboardTestimonialsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<TestimonialForm>(EMPTY_FORM);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['testimonials'],
    queryFn: fetchTestimonials,
  });

  const saveMutation = useMutation({
    mutationFn: (state: TestimonialForm) => {
      const payload = {
        author_name: state.author_name.trim(),
        author_role: state.author_role.trim() || null,
        author_company: state.author_company.trim() || null,
        avatar_media_ulid: state.avatar_media_ulid,
        quote: state.quote.trim(),
        rating: state.rating,
        is_visible: state.is_visible,
      };
      return state.id
        ? updateTestimonial(state.id, payload)
        : createTestimonial(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast('Testimonial saved.', 'success');
      setOpen(false);
      setForm(EMPTY_FORM);
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to save testimonial',
        'error',
      );
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, visible }: { id: number; visible: boolean }) =>
      updateTestimonial(id, { is_visible: visible }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTestimonial,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['testimonials'] });
      toast('Testimonial deleted.', 'success');
    },
  });

  const reorderMutation = useMutation({
    mutationFn: reorderTestimonials,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    },
  });

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    queryClient.setQueryData(['testimonials'], next);
    reorderMutation.mutate(next.map((item) => item.id));
  };

  const handleAvatarUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const asset = await uploadMediaFile(
        file,
        form.author_name || 'Testimonial avatar',
      );
      setForm((prev) => ({
        ...prev,
        avatar_media_ulid: asset.ulid,
        avatar_preview: asset.urls.thumb ?? asset.urls.md ?? asset.urls.original,
      }));
      toast('Client photo uploaded.', 'info');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to upload client photo',
        'error',
      );
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const openEdit = (item: TestimonialItem) => {
    setForm({
      id: item.id,
      author_name: item.author_name,
      author_role: item.author_role ?? '',
      author_company: item.author_company ?? '',
      avatar_media_ulid: item.avatar?.ulid ?? null,
      avatar_preview:
        item.avatar?.urls.thumb ??
        item.avatar?.urls.md ??
        item.avatar?.urls.original ??
        null,
      rating: item.rating ?? 5,
      quote: item.quote,
      is_visible: item.is_visible,
    });
    setOpen(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.author_name.trim() || !form.quote.trim()) return;
    saveMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Testimonials"
        description="Client endorsements featured on your portfolio."
        action={
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setOpen(true);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-fg)] hover:opacity-90"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add testimonial
          </button>
        }
      />

      {open && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-[var(--accent)]/40 bg-[var(--bg-elevated)] p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--fg)]">
              {form.id ? `Edit: ${form.author_name}` : 'Add testimonial'}
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-[var(--border)] text-[var(--fg-muted)] hover:bg-[var(--bg)] hover:text-[var(--fg)]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="tm-name" className="block text-xs text-[var(--fg-muted)]">
                Client Name
              </label>
              <input
                id="tm-name"
                required
                value={form.author_name}
                onChange={(e) =>
                  setForm({ ...form, author_name: e.target.value })
                }
                className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>
            <div>
              <label htmlFor="tm-role" className="block text-xs text-[var(--fg-muted)]">
                Role / Title
              </label>
              <input
                id="tm-role"
                value={form.author_role}
                onChange={(e) =>
                  setForm({ ...form, author_role: e.target.value })
                }
                placeholder="Creative Director"
                className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>
            <div>
              <label htmlFor="tm-comp" className="block text-xs text-[var(--fg-muted)]">
                Company / Studio
              </label>
              <input
                id="tm-comp"
                value={form.author_company}
                onChange={(e) =>
                  setForm({ ...form, author_company: e.target.value })
                }
                className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>
            <div className="sm:col-span-3">
              <label htmlFor="tm-quote" className="block text-xs text-[var(--fg-muted)]">
                Quote
              </label>
              <textarea
                id="tm-quote"
                required
                rows={3}
                value={form.quote}
                onChange={(e) => setForm({ ...form, quote: e.target.value })}
                className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>

            <div>
              <p className="block text-xs text-[var(--fg-muted)]">Star Rating</p>
              <div className="mt-1.5 flex items-center gap-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    aria-label={`${star} stars`}
                    onClick={() => setForm({ ...form, rating: star })}
                    className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-md border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)]/60"
                  >
                    <Star
                      className={`h-4 w-4 ${
                        star <= form.rating
                          ? 'fill-[var(--accent)] text-[var(--accent)]'
                          : 'text-[var(--fg-muted)]'
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="sm:col-span-2">
              <p className="block text-xs text-[var(--fg-muted)]">
                Client Photo (Optional)
              </p>
              <div className="mt-1.5 flex flex-wrap items-center gap-3">
                {form.avatar_preview && (
                  <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full border border-[var(--border)]">
                    <Image
                      src={form.avatar_preview}
                      alt={form.author_name || 'Client avatar'}
                      fill
                      sizes="40px"
                      className="object-cover"
                    />
                  </div>
                )}
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/60">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{uploadingAvatar ? 'Uploading...' : 'Upload photo'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="sr-only"
                  />
                </label>
                {form.avatar_media_ulid && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        avatar_media_ulid: null,
                        avatar_preview: null,
                      }))
                    }
                    className="text-xs text-[var(--fg-muted)] hover:text-red-500"
                  >
                    Remove
                  </button>
                )}
              </div>
              <MediaSpecHint
                purpose="Displayed beside the client's name in your Testimonials section."
                dimensions="1:1 square · min 200 × 200 px"
                formats="JPG, PNG, WebP, GIF · max 50 MB"
              />
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <label className="flex items-center gap-2 text-xs text-[var(--fg)]">
              <input
                type="checkbox"
                checked={form.is_visible}
                onChange={(e) =>
                  setForm({ ...form, is_visible: e.target.checked })
                }
                className="h-4 w-4 rounded border-[var(--border)] bg-[var(--bg)] accent-[var(--accent)]"
              />
              <span>Visible on portfolio</span>
            </label>
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="min-h-[44px] rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] hover:opacity-90 disabled:opacity-60"
            >
              {saveMutation.isPending ? 'Saving...' : 'Save testimonial'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<MessageSquareQuote className="h-10 w-10" aria-hidden="true" />}
          title="No testimonials yet"
          description="Add client quotes to build social proof on your portfolio."
          actionLabel="Add testimonial"
          onAction={() => {
            setForm(EMPTY_FORM);
            setOpen(true);
          }}
        />
      ) : (
        <ul className="space-y-2.5">
          {items.map((item, idx) => (
            <li
              key={item.id}
              className="flex flex-wrap items-start justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm text-[var(--fg)]">“{item.quote}”</p>
                <p className="mt-2 font-mono text-xs text-[var(--fg-muted)]">
                  {item.author_name}
                  {item.author_role || item.author_company
                    ? ` — ${[item.author_role, item.author_company].filter(Boolean).join(', ')}`
                    : ''}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ReorderButtons
                  index={idx}
                  total={items.length}
                  label={item.author_name}
                  onMove={move}
                />
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/50"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() =>
                    toggleMutation.mutate({
                      id: item.id,
                      visible: !item.is_visible,
                    })
                  }
                  className={`inline-flex min-h-[40px] items-center gap-1 rounded-md border px-3 text-xs font-medium ${
                    item.is_visible
                      ? 'border-emerald-500/40 bg-emerald-500/12 text-emerald-500'
                      : 'border-[var(--border)] bg-[var(--bg)] text-[var(--fg-muted)]'
                  }`}
                >
                  {item.is_visible ? (
                    <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {item.is_visible ? 'Visible' : 'Hidden'}
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${item.author_name}`}
                  onClick={() => deleteMutation.mutate(item.id)}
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
