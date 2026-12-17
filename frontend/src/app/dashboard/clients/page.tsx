'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Building2, Pencil, Plus, Trash2, Upload, X } from 'lucide-react';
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
  createClient,
  deleteClient,
  fetchClients,
  reorderClients,
  updateClient,
} from '@/lib/content';
import { uploadMediaFile } from '@/lib/media';
import type { ClientItem } from '@/types/api';

interface ClientForm {
  id: number | null;
  name: string;
  url: string;
  logo_media_ulid: string | null;
}

const EMPTY_FORM: ClientForm = {
  id: null,
  name: '',
  url: '',
  logo_media_ulid: null,
};

export default function DashboardClientsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ClientForm>(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['clients'],
    queryFn: fetchClients,
  });

  const saveMutation = useMutation({
    mutationFn: (state: ClientForm) => {
      const payload = {
        name: state.name.trim(),
        url: state.url.trim() || null,
        logo_media_ulid: state.logo_media_ulid,
      };
      return state.id
        ? updateClient(state.id, payload)
        : createClient(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast('Client saved.', 'success');
      setOpen(false);
      setForm(EMPTY_FORM);
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to save client',
        'error',
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteClient,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['clients'] });
      toast('Client removed.', 'success');
    },
  });

  const reorderMutation = useMutation({
    mutationFn: reorderClients,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    queryClient.setQueryData(['clients'], next);
    reorderMutation.mutate(next.map((item) => item.id));
  };

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const asset = await uploadMediaFile(file, form.name || 'Client logo');
      setForm((prev) => ({ ...prev, logo_media_ulid: asset.ulid }));
      toast('Logo uploaded.', 'info');
    } catch (err) {
      toast(
        err instanceof Error ? err.message : 'Failed to upload logo',
        'error',
      );
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const openEdit = (item: ClientItem) => {
    setForm({
      id: item.id,
      name: item.name,
      url: item.url ?? '',
      logo_media_ulid: item.logo?.ulid ?? null,
    });
    setOpen(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    saveMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Clients"
        description="Brands and studios you have collaborated with."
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
            Add client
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
              {form.id ? `Edit: ${form.name}` : 'Add client'}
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cl-name" className="block text-xs text-[var(--fg-muted)]">
                Client Name
              </label>
              <input
                id="cl-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="Aura Films"
                className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="cl-url" className="block text-xs text-[var(--fg-muted)]">
                Website URL (optional)
              </label>
              <input
                id="cl-url"
                type="url"
                value={form.url}
                onChange={(e) => setForm({ ...form, url: e.target.value })}
                placeholder="https://example.com"
                className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>
          </div>

          <div className="space-y-2 border-t border-[var(--border)] pt-3">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-md border border-[var(--border)] bg-[var(--bg)] px-3.5 text-xs font-medium text-[var(--fg)] hover:border-[var(--accent)]/60">
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>
                    {uploading ? 'Uploading...' : 'Upload client logo (optional)'}
                  </span>
                  <input
                    type="file"
                    accept="image/png,image/webp,image/jpeg"
                    onChange={handleLogoUpload}
                    disabled={uploading}
                    className="sr-only"
                  />
                </label>
                {form.logo_media_ulid && (
                  <>
                    <span className="font-mono text-xs text-emerald-500">
                      Logo attached
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, logo_media_ulid: null }))
                      }
                      className="text-xs text-[var(--fg-muted)] hover:text-red-500"
                    >
                      Remove
                    </button>
                  </>
                )}
              </div>
              <button
                type="submit"
                disabled={saveMutation.isPending}
                className="min-h-[44px] rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] hover:opacity-90 disabled:opacity-60"
              >
                {saveMutation.isPending ? 'Saving...' : 'Save client'}
              </button>
            </div>

            <MediaSpecHint
              purpose="Brand/studio mark stored with this client entry on your portfolio."
              dimensions="Horizontal ~3:1 (e.g. 600 × 200 px) or 1:1 square (400 × 400 px) · transparent background recommended"
              formats="PNG, WebP, JPG · max 50 MB"
            />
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
          icon={<Building2 className="h-10 w-10" aria-hidden="true" />}
          title="No clients listed yet"
          description="Add companies or studios you have worked with."
          actionLabel="Add client"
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
              className="flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[var(--border)] bg-[var(--bg-elevated)] p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="font-medium text-[var(--fg)]">{item.name}</p>
                {item.url && (
                  <p className="mt-0.5 truncate font-mono text-xs text-[var(--fg-muted)]">
                    {item.url}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <ReorderButtons
                  index={idx}
                  total={items.length}
                  label={item.name}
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
                  aria-label={`Delete ${item.name}`}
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
