'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function DashboardPortfolioRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace('/dashboard/sections');
  }, [router]);

  return null;
}
