'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Share2, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  DashboardPageHeader,
  ReorderButtons,
} from '@/components/dashboard/SectionShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import {
  createSocialLink,
  deleteSocialLink,
  fetchSocialLinks,
  reorderSocialLinks,
  updateSocialLink,
} from '@/lib/content';
import type { SocialLinkItem } from '@/types/api';

const PLATFORMS = [
  'vimeo',
  'youtube',
  'instagram',
  'behance',
  'dribbble',
  'linkedin',
  'x',
  'tiktok',
  'github',
  'website',
];

interface SocialForm {
  id: number | null;
  platform: string;
  url: string;
}

const EMPTY_FORM: SocialForm = {
  id: null,
  platform: 'vimeo',
  url: '',
};

export default function DashboardSocialPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<SocialForm>(EMPTY_FORM);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['social-links'],
    queryFn: fetchSocialLinks,
  });

  const saveMutation = useMutation({
    mutationFn: (state: SocialForm) => {
      const payload = {
        platform: state.platform.trim().toLowerCase(),
        url: state.url.trim(),
      };
      return state.id
        ? updateSocialLink(state.id, payload)
        : createSocialLink(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['social-links'] });
      toast('Social link saved.', 'success');
      setOpen(false);
      setForm(EMPTY_FORM);
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to save link',
        'error',
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSocialLink,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['social-links'] });
      toast('Social link removed.', 'success');
    },
  });

  const reorderMutation = useMutation({
    mutationFn: reorderSocialLinks,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['social-links'] });
    },
  });

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    queryClient.setQueryData(['social-links'], next);
    reorderMutation.mutate(next.map((item) => item.id));
  };

  const openEdit = (item: SocialLinkItem) => {
    setForm({
      id: item.id,
      platform: item.platform,
      url: item.url,
    });
    setOpen(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.url.trim()) return;
    saveMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Social Links"
        description="Links displayed in your portfolio footer and Schema.org profile."
        action={
          <button
            type="button"
            onClick={() => {
              setForm(EMPTY_FORM);
              setOpen(true);
            }}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-amber-400 px-4 text-sm font-semibold text-zinc-950 hover:bg-amber-300"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add link
          </button>
        }
      />

      {open && (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-lg border border-amber-400/30 bg-zinc-900/80 p-5"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-100">
              {form.id ? `Edit: ${form.platform}` : 'Add social link'}
            </h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => setOpen(false)}
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-zinc-800 text-zinc-400 hover:bg-zinc-800"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="soc-plat" className="block text-xs text-zinc-400">
                Platform
              </label>
              <select
                id="soc-plat"
                value={form.platform}
                onChange={(e) => setForm({ ...form, platform: e.target.value })}
                className="mt-1 min-h-[44px] w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm capitalize text-zinc-100"
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="soc-url" className="block text-xs text-zinc-400">
                Profile URL
              </label>
              <input
                id="soc-url"
                type="url"
                required
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://vimeo.com/yourhandle"
                className="mt-1 min-h-[44px] w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 text-sm text-zinc-100"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="min-h-[44px] rounded-md bg-amber-400 px-5 text-sm font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-60"
            >
              {saveMutation.isPending ? 'Saving...' : 'Save link'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-16" />
          <Skeleton className="h-16" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Share2 className="h-10 w-10" aria-hidden="true" />}
          title="No social links yet"
          description="Connect your Vimeo, YouTube, Behance, Dribbble, or Instagram."
          actionLabel="Add link"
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
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-zinc-800 bg-zinc-900/60 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium capitalize text-zinc-100">
                  {item.platform}
                </p>
                <p className="mt-0.5 truncate font-mono text-xs text-zinc-400">
                  {item.url}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <ReorderButtons
                  index={idx}
                  total={items.length}
                  label={item.platform}
                  onMove={move}
                />
                <button
                  type="button"
                  onClick={() => openEdit(item)}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-md border border-zinc-700 px-3 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                >
                  <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                  Edit
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${item.platform}`}
                  onClick={() => deleteMutation.mutate(item.id)}
                  className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-md border border-zinc-800 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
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
