'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2, Wrench, X } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import {
  DashboardPageHeader,
  ReorderButtons,
} from '@/components/dashboard/SectionShell';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import {
  createSkill,
  deleteSkill,
  fetchSkills,
  reorderSkills,
  updateSkill,
} from '@/lib/content';
import type { SkillItem } from '@/types/api';

interface SkillForm {
  id: number | null;
  name: string;
  group: string;
  level: number;
}

const EMPTY_FORM: SkillForm = {
  id: null,
  name: '',
  group: 'Software',
  level: 90,
};

export default function DashboardSkillsPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<SkillForm>(EMPTY_FORM);

  const { data: items = [], isLoading } = useQuery({
    queryKey: ['skills'],
    queryFn: fetchSkills,
  });

  const saveMutation = useMutation({
    mutationFn: (state: SkillForm) => {
      const payload = {
        name: state.name.trim(),
        group: state.group.trim() || null,
        level: state.level,
      };
      return state.id ? updateSkill(state.id, payload) : createSkill(payload);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['skills'] });
      toast('Skill saved.', 'success');
      setOpen(false);
      setForm(EMPTY_FORM);
    },
    onError: (err) => {
      toast(
        err instanceof Error ? err.message : 'Unable to save skill',
        'error',
      );
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteSkill,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['skills'] });
      toast('Skill deleted.', 'success');
    },
  });

  const reorderMutation = useMutation({
    mutationFn: reorderSkills,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['skills'] });
    },
  });

  const move = (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [removed] = next.splice(index, 1);
    next.splice(target, 0, removed);
    queryClient.setQueryData(['skills'], next);
    reorderMutation.mutate(next.map((item) => item.id));
  };

  const openEdit = (item: SkillItem) => {
    setForm({
      id: item.id,
      name: item.name,
      group: item.group ?? 'Software',
      level: item.level ?? 85,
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
        title="Skills & Tools"
        description="Highlight the software, gear, and creative skills shown in your About section."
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
            Add skill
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
              {form.id ? `Edit: ${form.name}` : 'Add skill or tool'}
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
              <label htmlFor="sk-name" className="block text-xs text-[var(--fg-muted)]">
                Skill / Software Name
              </label>
              <input
                id="sk-name"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="DaVinci Resolve"
                className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>

            <div>
              <label htmlFor="sk-group" className="block text-xs text-[var(--fg-muted)]">
                Group
              </label>
              <input
                id="sk-group"
                value={form.group}
                onChange={(e) => setForm({ ...form, group: e.target.value })}
                placeholder="Software / Craft"
                className="mt-1 min-h-[44px] w-full rounded-md border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--fg)] focus-visible:border-[var(--accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)]"
              />
            </div>

            <div className="sm:col-span-2">
              <div className="flex items-center justify-between">
                <label htmlFor="sk-lvl" className="text-xs text-[var(--fg-muted)]">
                  Proficiency Level
                </label>
                <span className="font-mono text-xs tabular-nums text-[var(--accent)]">
                  {form.level}%
                </span>
              </div>
              <input
                id="sk-lvl"
                type="range"
                min={0}
                max={100}
                value={form.level}
                onChange={(e) =>
                  setForm({ ...form, level: Number(e.target.value) })
                }
                className="mt-2 w-full accent-[var(--accent)]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saveMutation.isPending}
              className="min-h-[44px] rounded-md bg-[var(--accent)] px-5 text-sm font-semibold text-[var(--accent-fg)] hover:opacity-90 disabled:opacity-60"
            >
              {saveMutation.isPending ? 'Saving...' : 'Save skill'}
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
          icon={<Wrench className="h-10 w-10" aria-hidden="true" />}
          title="No skills added yet"
          description="List your primary software and craft capabilities."
          actionLabel="Add skill"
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
                <p className="mt-0.5 font-mono text-xs text-[var(--fg-muted)]">
                  {item.group || 'General'}
                  {item.level !== null ? ` · ${item.level}%` : ''}
                </p>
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
