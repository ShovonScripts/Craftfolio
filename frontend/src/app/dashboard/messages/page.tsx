'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mail, Trash2 } from 'lucide-react';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { deleteMessage, fetchMessages, markMessageRead } from '@/lib/messages';
import messages from '@/messages/en.json';

export default function DashboardMessagesPage() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const t = messages.dashboard;

  const { data, isLoading } = useQuery({
    queryKey: ['messages'],
    queryFn: () => fetchMessages(1),
  });

  const readMutation = useMutation({
    mutationFn: ({ id, isRead }: { id: number; isRead: boolean }) =>
      markMessageRead(id, isRead),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['messages'] });
      await queryClient.invalidateQueries({ queryKey: ['analytics'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMessage,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['messages'] });
      await queryClient.invalidateQueries({ queryKey: ['analytics'] });
      toast('Message deleted.', 'success');
    },
  });

  const items = data?.data ?? [];

  return (
    <div className="space-y-6">
      <div className="border-b border-zinc-800 pb-6">
        <h1 className="text-2xl font-semibold text-zinc-50">
          {t.messagesTitle}
        </h1>
        <p className="mt-1 text-sm text-zinc-400">{t.messagesSubtitle}</p>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-28" />
          <Skeleton className="h-28" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={<Mail className="h-10 w-10" />}
          title={t.messagesEmptyTitle}
          description={t.messagesEmptyBody}
        />
      ) : (
        <ul className="space-y-4">
          {items.map((msg) => (
            <li
              key={msg.id}
              className={`rounded-xl border p-5 ${
                msg.is_read
                  ? 'border-zinc-800 bg-zinc-900/40'
                  : 'border-amber-400/40 bg-zinc-900/80'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-semibold text-zinc-100">
                    {msg.name}{' '}
                    <span className="font-normal text-zinc-400">
                      &lt;{msg.email}&gt;
                    </span>
                  </p>
                  {msg.subject && (
                    <p className="mt-0.5 text-sm font-medium text-amber-300">
                      {msg.subject}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      readMutation.mutate({ id: msg.id, isRead: !msg.is_read })
                    }
                    className="min-h-[44px] rounded-lg border border-zinc-700 px-3 text-xs font-medium text-zinc-200 hover:bg-zinc-800"
                  >
                    {msg.is_read ? t.markUnread : t.markRead}
                  </button>
                  <button
                    type="button"
                    aria-label={`${t.delete} message from ${msg.name}`}
                    onClick={() => deleteMutation.mutate(msg.id)}
                    className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-zinc-800 text-zinc-400 hover:border-red-500/40 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="mt-3 whitespace-pre-line text-sm text-zinc-300">
                {msg.message}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
