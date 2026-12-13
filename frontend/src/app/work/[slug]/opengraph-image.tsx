import { ImageResponse } from 'next/og';
import {
  fetchPublicPortfolio,
  fetchPublicProject,
} from '@/lib/public-portfolio';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default async function ProjectOpenGraphImage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  let author = 'CraftFolio';
  let title = 'Project';
  let subtitle = 'Case Study';
  let bg = '#0A0A0B';
  let fg = '#F5F5F4';
  let muted = '#A1A1AA';
  let accent = '#E5B454';

  try {
    const [portfolio, project] = await Promise.all([
      fetchPublicPortfolio(),
      fetchPublicProject(slug),
    ]);

    if (portfolio) {
      author = portfolio.display_name;
      bg = portfolio.theme?.config.bg ?? bg;
      fg = portfolio.theme?.config.fg ?? fg;
      muted = portfolio.theme?.config.fg_muted ?? muted;
      accent =
        (typeof portfolio.settings?.accent === 'string'
          ? portfolio.settings.accent
          : undefined) ??
        portfolio.theme?.config.accent ??
        accent;
    }

    if (project) {
      title = project.title;
      subtitle =
        project.summary ??
        [project.category?.name, project.year].filter(Boolean).join(' · ') ??
        '';
    }
  } catch {
    // Fallback
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: bg,
          color: fg,
          padding: '72px 80px',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            fontSize: 22,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: accent,
          }}
        >
          {author}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: 70,
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: '-0.03em',
            }}
          >
            {title}
          </div>
          {subtitle && (
            <div
              style={{
                fontSize: 28,
                color: muted,
                maxWidth: '940px',
                lineHeight: 1.35,
              }}
            >
              {subtitle}
            </div>
          )}
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderTop: `1px solid ${muted}33`,
            paddingTop: '24px',
            fontSize: 20,
            color: muted,
          }}
        >
          <span>/work/{slug}</span>
          <span style={{ color: accent }}>Explore Project →</span>
        </div>
      </div>
    ),
    size,
  );
}
