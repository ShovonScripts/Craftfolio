'use client';

import { useEffect, useRef } from 'react';
import { trackAnalyticsEvent } from '@/lib/analytics';

export function AnalyticsBeacon({
  type,
  projectSlug,
}: {
  type: 'page_view' | 'project_view';
  projectSlug?: string;
}) {
  const sent = useRef(false);

  useEffect(() => {
    if (sent.current) return;
    sent.current = true;
    void trackAnalyticsEvent(type, projectSlug);
  }, [type, projectSlug]);

  return null;
}
