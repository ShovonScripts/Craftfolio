'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Briefcase, Eye, EyeOff, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  DashboardPageHeader,
  ReorderButtons,
} from '@/components/dashboard/SectionShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import {
  createService,
  deleteService,
  fetchServices,
  reorderServices,
  updateService,
} from '@/lib/content';
import type { ServiceItem } from '@/types/api';

interface ServiceForm {
  id: number | null;
  title: string;
  description: string;
  price_from: string;
  currency: string;
  unit: string;
  is_visible: boolean;
}

const EMPTY_FORM: ServiceForm = {
  id: null,
  title: '',
  description: '',
  price_from: '',
  currency: 'USD',
  unit: 'per project',
  is_visible: true,
};

export default function DashboardServicesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<ServiceForm>(EMPTY_FORM);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['services'],
    queryFn: fetchServices,
  });

  const saveMutation = useMutation({
    mutationFn: (state: ServiceForm) => {
      const price = state.price_from.trim() ? Number(state.price_from) : null;
      const payload = {
        title: state.title.trim(),
        description: state.description.trim() || null,
        price_from: price !== null && !Number.isNaN(price) ? price : null,
        currency: state.currency.trim().toUpperCase() || 'USD',
        unit: state.unit.trim() || null,
        is_visible: state.is_visible,
      };
      return state.id
        ? updateService(state.id, payload)
        : createService(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['services'] });
      toast('Service saved.', 'success');
      setOpen(false);
      setForm(EMPTY_FORM);
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to save service',
        'error',
      );
    },
  });

  const toggleMutation = useMutation({
    mutationFn: ({ id, visible }: { id: number; visible: boolean }) =>
      updateService(id, { is_visible: visible }),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteService,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['services'] });
      toast('Service deleted.', 'success');
    },
  });

  const reorderMutation = useMutation({
    mutationFn: reorderServices,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['services'] });
    },
  });

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    queryClient.setQueryData(['services'], next);
    reorderMutation.mutate(next.map((item) => item.id));
  };

  const openEdit = (item: ServiceItem) => {
    setForm({
      id: item.id,
      title: item.title,
      description: item.description ?? '',
      price_from: item.price_from !== null ? String(item.price_from) : '',
      currency: item.currency || 'USD',
      unit: item.unit ?? '',
      is_visible: item.is_visible,
    });
    setOpen(true);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    saveMutation.mutate(form);
  };

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        title="Services & Pricing"
        description="Offerings and starting rates displayed on your portfolio."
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
            Add service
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
              {form.id ? `Edit: ${form.title}` : 'Add service'}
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
            <div className="sm:col-span-2">
              <label htmlFor="srv-title" className="block text-xs text-[var(--fg-muted)]">
                Service Title
              </label>
              <input
                id="srv-title"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="Commercial Edit & Color"
                className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="srv-price" className="block text-xs text-[var(--fg-muted)]">
                Starting Price (optional)
              </label>
              <input
                id="srv-price"
                type="number"
                step="0.01"
                min="0"
                value={form.price_from}
                onChange={(e) =>
                  setForm({ ...form, price_from: e.target.value })
                }
                placeholder="1500"
                className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="srv-currency"
                  className="block text-xs text-[var(--fg-muted)]"
                >
                  Currency
                </label>
                <input
                  id="srv-currency"
                  maxLength={3}
                  value={form.currency}
                  onChange={(e) =>
                    setForm({ ...form, currency: e.target.value })
                  }
                  className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm uppercase text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
              </div>
              <div>
                <label
                  htmlFor="srv-unit"
                  className="block text-xs text-[var(--fg-muted)]"
                >
                  Unit
                </label>
                <input
                  id="srv-unit"
                  value={form.unit}
                  onChange={(e) => setForm({ ...form, unit: e.target.value })}
                  placeholder="per project"
                  className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="srv-desc" className="block text-xs text-[var(--fg-muted)]">
                Description
              </label>
              <textarea
                id="srv-desc"
                rows={3}
                value={form.description}
                onChange={(e) =>
                  setForm({ ...form, description: e.target.value })
                }
                className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--bg)] p-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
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
              {saveMutation.isPending ? 'Saving...' : 'Save service'}
            </button>
          </div>
        </form>
      )}

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-20" />
          <Skeleton className="h-20" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Briefcase className="h-10 w-10" aria-hidden="true" />}
          title="No services yet"
          description="Add your creative services and starting rates so prospective clients know what you offer."
          actionLabel="Add service"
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
                <p className="font-medium text-[var(--fg)]">{item.title}</p>
                <p className="mt-0.5 font-mono text-xs text-[var(--fg-muted)]">
                  {item.price_from !== null
                    ? `${item.currency} ${item.price_from}${item.unit ? ` / ${item.unit}` : ''}`
                    : 'Custom quote'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <ReorderButtons
                  index={idx}
                  total={items.length}
                  label={item.title}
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
                  aria-label={`Delete ${item.title}`}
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
