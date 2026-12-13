'use client';

import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle2, Database, Server, ShieldCheck, XCircle } from 'lucide-react';
import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import {
  fetchInstallStatus,
  runInstaller,
  testInstallDatabase,
} from '@/lib/install';
import messages from '@/messages/en.json';
import type { InstallerRunResult } from '@/types/api';

export default function InstallWizardPage() {
  const t = messages.install;

  const { data: status, isLoading, isError, error } = useQuery({
    queryKey: ['install', 'status'],
    queryFn: fetchInstallStatus,
    retry: false,
  });

  const [dbHost, setDbHost] = useState('127.0.0.1');
  const [dbPort, setDbPort] = useState('3306');
  const [dbName, setDbName] = useState('craftfolio');
  const [dbUser, setDbUser] = useState('root');
  const [dbPass, setDbPass] = useState('');
  const [dbCollation, setDbCollation] = useState('utf8mb4_unicode_ci');

  const [appUrl, setAppUrl] = useState(
    process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:8000',
  );
  const [frontendUrl, setFrontendUrl] = useState(
    process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
  );
  const [revalidateSecret, setRevalidateSecret] = useState('');

  const [mailHost, setMailHost] = useState('');
  const [mailPort, setMailPort] = useState('465');
  const [mailUser, setMailUser] = useState('');
  const [mailPass, setMailPass] = useState('');
  const [mailFrom, setMailFrom] = useState('');

  const [ownerName, setOwnerName] = useState('');
  const [ownerEmail, setOwnerEmail] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [headline, setHeadline] = useState('');
  const [niche, setNiche] = useState('video_editor');
  const [theme, setTheme] = useState('noir');
  const [includeStarterPack, setIncludeStarterPack] = useState(true);
  const [publishNow, setPublishNow] = useState(true);

  const [result, setResult] = useState<InstallerRunResult | null>(null);

  const dbPayload = {
    host: dbHost.trim(),
    port: Number(dbPort || 3306),
    database: dbName.trim(),
    username: dbUser.trim(),
    password: dbPass,
    collation: dbCollation.trim() || 'utf8mb4_unicode_ci',
  };

  const testDbMutation = useMutation({
    mutationFn: () => testInstallDatabase(dbPayload),
  });

  const installMutation = useMutation({
    mutationFn: () =>
      runInstaller({
        name: ownerName.trim(),
        email: ownerEmail.trim(),
        password: ownerPassword,
        niche,
        theme,
        headline: headline.trim() || undefined,
        include_starter_pack: includeStarterPack,
        publish: publishNow,
        app_url: appUrl.trim().replace(/\/$/, ''),
        frontend_url: frontendUrl.trim().replace(/\/$/, ''),
        revalidate_secret: revalidateSecret.trim() || undefined,
        db: dbPayload,
        mail: mailHost.trim()
          ? {
              host: mailHost.trim(),
              port: Number(mailPort || 465),
              username: mailUser.trim() || undefined,
              password: mailPass || undefined,
              encryption: 'smtps',
              from_address: mailFrom.trim() || undefined,
            }
          : undefined,
      }),
    onSuccess: (data) => {
      setResult(data);
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    installMutation.mutate();
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-zinc-950 text-sm text-zinc-400">
        {messages.common.loading}
      </main>
    );
  }

  if (isError) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-4 text-center text-zinc-100">
        <h1 className="font-display text-2xl font-semibold">{t.title}</h1>
        <p className="mt-2 max-w-md text-sm text-red-400">
          {error instanceof Error ? error.message : 'Unable to reach backend API'}
        </p>
      </main>
    );
  }

  if (status?.installed && !result) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-zinc-950 px-6 text-center text-zinc-100">
        <ShieldCheck className="h-10 w-10 text-amber-400" aria-hidden="true" />
        <h1 className="font-display mt-4 text-3xl font-semibold">
          {t.alreadyInstalledTitle}
        </h1>
        <p className="mt-2 max-w-md text-sm text-zinc-400">
          {t.alreadyInstalledBody}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center rounded-full bg-amber-400 px-6 text-sm font-semibold text-zinc-950 hover:bg-amber-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {t.signInCta}
          </Link>
          <Link
            href="/"
            className="inline-flex min-h-[44px] items-center rounded-full border border-zinc-700 px-6 text-sm font-medium text-zinc-200 hover:border-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
          >
            {t.viewPortfolioCta}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 px-4 py-12 text-zinc-100 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-400">
          {t.eyebrow}
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
          {t.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">{t.subtitle}</p>

        {result ? (
          <section className="mt-8 space-y-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
            <div className="flex items-center gap-2 text-emerald-400">
              <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
              <h2 className="text-lg font-semibold">{t.completeTitle}</h2>
            </div>
            <p className="text-sm text-zinc-300">{t.completeBody}</p>

            <div>
              <p className="text-xs font-medium text-zinc-400">
                {t.frontendEnvLabel}
              </p>
              <pre className="mt-1.5 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-200">
                {result.frontend_env}
              </pre>
            </div>

            <div>
              <p className="text-xs font-medium text-zinc-400">{t.cronLabel}</p>
              <pre className="mt-1.5 overflow-x-auto rounded-lg border border-zinc-800 bg-zinc-950 p-3 text-xs text-zinc-200">
                {result.cron_commands.join('\n')}
              </pre>
            </div>

            {result.warnings.length > 0 && (
              <div
                role="alert"
                className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200"
              >
                {result.warnings.join(' ')}
              </div>
            )}

            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/login"
                className="inline-flex min-h-[44px] items-center rounded-full bg-amber-400 px-6 text-sm font-semibold text-zinc-950 hover:bg-amber-300"
              >
                {t.signInCta}
              </Link>
              <Link
                href="/"
                className="inline-flex min-h-[44px] items-center rounded-full border border-zinc-700 px-6 text-sm font-medium text-zinc-200 hover:border-zinc-500"
              >
                {t.viewPortfolioCta}
              </Link>
            </div>
          </section>
        ) : (
          <div className="mt-8 space-y-6">
            {status?.requirements && (
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="flex items-center gap-2">
                  <Server className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <h2 className="text-base font-semibold">{t.requirementsTitle}</h2>
                </div>
                <p className="mt-2 text-xs text-zinc-400">
                  {t.phpVersion}: {status.requirements.php_version} ({t.required} ≥{' '}
                  {status.requirements.php_required}) —{' '}
                  <span
                    className={
                      status.requirements.php_ok
                        ? 'font-semibold text-emerald-400'
                        : 'font-semibold text-red-400'
                    }
                  >
                    {status.requirements.php_ok ? 'OK' : 'Error'}
                  </span>
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {status.requirements.extensions.map((ext) => (
                    <span
                      key={ext.name}
                      className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs"
                    >
                      {ext.loaded ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                      )}
                      {ext.name}
                    </span>
                  ))}
                  {status.requirements.permissions.map((perm) => (
                    <span
                      key={perm.path}
                      className="inline-flex items-center gap-1 rounded-full border border-zinc-800 bg-zinc-950 px-2.5 py-1 text-xs"
                    >
                      {perm.writable ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-red-400" aria-hidden="true" />
                      )}
                      {perm.path}
                    </span>
                  ))}
                </div>
              </section>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                <div className="flex items-center gap-2">
                  <Database className="h-4 w-4 text-amber-400" aria-hidden="true" />
                  <h2 className="text-base font-semibold">{t.databaseTitle}</h2>
                </div>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="inst-db-host" className="block text-xs text-zinc-400">
                      {t.dbHost}
                    </label>
                    <input
                      id="inst-db-host"
                      value={dbHost}
                      onChange={(e) => setDbHost(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-db-port" className="block text-xs text-zinc-400">
                      {t.dbPort}
                    </label>
                    <input
                      id="inst-db-port"
                      type="number"
                      value={dbPort}
                      onChange={(e) => setDbPort(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-db-name" className="block text-xs text-zinc-400">
                      {t.dbName}
                    </label>
                    <input
                      id="inst-db-name"
                      value={dbName}
                      onChange={(e) => setDbName(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-db-user" className="block text-xs text-zinc-400">
                      {t.dbUser}
                    </label>
                    <input
                      id="inst-db-user"
                      value={dbUser}
                      onChange={(e) => setDbUser(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-db-pass" className="block text-xs text-zinc-400">
                      {t.dbPass}
                    </label>
                    <input
                      id="inst-db-pass"
                      type="password"
                      value={dbPass}
                      onChange={(e) => setDbPass(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-db-coll" className="block text-xs text-zinc-400">
                      {t.dbCollation}
                    </label>
                    <input
                      id="inst-db-coll"
                      value={dbCollation}
                      onChange={(e) => setDbCollation(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={testDbMutation.isPending}
                    onClick={() => testDbMutation.mutate()}
                    className="min-h-[44px] rounded-full border border-zinc-700 px-5 text-sm font-medium text-zinc-200 hover:border-zinc-500 disabled:opacity-60"
                  >
                    {testDbMutation.isPending ? t.testingDb : t.testDb}
                  </button>
                  {testDbMutation.isSuccess && (
                    <span className="text-xs text-emerald-400">
                      {t.dbConnected} ({testDbMutation.data.server_version})
                    </span>
                  )}
                  {testDbMutation.isError && (
                    <span className="text-xs text-red-400">
                      {testDbMutation.error instanceof Error
                        ? testDbMutation.error.message
                        : 'Connection failed'}
                    </span>
                  )}
                </div>
              </section>

              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                <h2 className="text-base font-semibold">{t.domainsTitle}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="inst-app-url" className="block text-xs text-zinc-400">
                      {t.appUrl}
                    </label>
                    <input
                      id="inst-app-url"
                      type="url"
                      value={appUrl}
                      onChange={(e) => setAppUrl(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-fe-url" className="block text-xs text-zinc-400">
                      {t.frontendUrl}
                    </label>
                    <input
                      id="inst-fe-url"
                      type="url"
                      value={frontendUrl}
                      onChange={(e) => setFrontendUrl(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="inst-secret" className="block text-xs text-zinc-400">
                      {t.revalidateSecret}
                    </label>
                    <input
                      id="inst-secret"
                      value={revalidateSecret}
                      onChange={(e) => setRevalidateSecret(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-mail-host" className="block text-xs text-zinc-400">
                      {t.mailHost}
                    </label>
                    <input
                      id="inst-mail-host"
                      value={mailHost}
                      onChange={(e) => setMailHost(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-mail-port" className="block text-xs text-zinc-400">
                      {t.mailPort}
                    </label>
                    <input
                      id="inst-mail-port"
                      type="number"
                      value={mailPort}
                      onChange={(e) => setMailPort(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-mail-user" className="block text-xs text-zinc-400">
                      {t.mailUser}
                    </label>
                    <input
                      id="inst-mail-user"
                      value={mailUser}
                      onChange={(e) => setMailUser(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-mail-pass" className="block text-xs text-zinc-400">
                      {t.mailPass}
                    </label>
                    <input
                      id="inst-mail-pass"
                      type="password"
                      value={mailPass}
                      onChange={(e) => setMailPass(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="inst-mail-from" className="block text-xs text-zinc-400">
                      {t.mailFrom}
                    </label>
                    <input
                      id="inst-mail-from"
                      type="email"
                      value={mailFrom}
                      onChange={(e) => setMailFrom(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                </div>
              </section>

              <section className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
                <h2 className="text-base font-semibold">{t.ownerTitle}</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="inst-name" className="block text-xs text-zinc-400">
                      {t.ownerName}
                    </label>
                    <input
                      id="inst-name"
                      value={ownerName}
                      onChange={(e) => setOwnerName(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-email" className="block text-xs text-zinc-400">
                      {t.ownerEmail}
                    </label>
                    <input
                      id="inst-email"
                      type="email"
                      value={ownerEmail}
                      onChange={(e) => setOwnerEmail(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-pass" className="block text-xs text-zinc-400">
                      {t.ownerPassword}
                    </label>
                    <input
                      id="inst-pass"
                      type="password"
                      minLength={8}
                      value={ownerPassword}
                      onChange={(e) => setOwnerPassword(e.target.value)}
                      required
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-headline" className="block text-xs text-zinc-400">
                      {t.headline}
                    </label>
                    <input
                      id="inst-headline"
                      value={headline}
                      onChange={(e) => setHeadline(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="inst-niche" className="block text-xs text-zinc-400">
                      {t.niche}
                    </label>
                    <select
                      id="inst-niche"
                      value={niche}
                      onChange={(e) => setNiche(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    >
                      {(status?.niches ?? []).map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="inst-theme" className="block text-xs text-zinc-400">
                      {t.theme}
                    </label>
                    <select
                      id="inst-theme"
                      value={theme}
                      onChange={(e) => setTheme(e.target.value)}
                      className="mt-1 min-h-[44px] w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 text-sm"
                    >
                      {(status?.themes ?? []).map((item) => (
                        <option key={item.key} value={item.key}>
                          {item.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <label className="mt-4 flex items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={includeStarterPack}
                    onChange={(e) => setIncludeStarterPack(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
                  />
                  <span>{t.includeStarterPack}</span>
                </label>

                <label className="mt-3 flex items-center gap-2 text-sm text-zinc-300">
                  <input
                    type="checkbox"
                    checked={publishNow}
                    onChange={(e) => setPublishNow(e.target.checked)}
                    className="h-4 w-4 rounded border-zinc-700 bg-zinc-950"
                  />
                  <span>{t.publishNow}</span>
                </label>

                {installMutation.isError && (
                  <p role="alert" className="mt-3 text-xs text-red-400">
                    {installMutation.error instanceof Error
                      ? installMutation.error.message
                      : 'Installation failed'}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={installMutation.isPending}
                  className="mt-5 min-h-[44px] rounded-full bg-amber-400 px-6 text-sm font-semibold text-zinc-950 hover:bg-amber-300 disabled:opacity-60"
                >
                  {installMutation.isPending ? t.installingBtn : t.installBtn}
                </button>
              </section>
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
