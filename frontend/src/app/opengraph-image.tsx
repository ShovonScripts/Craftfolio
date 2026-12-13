import { ImageResponse } from 'next/og';
import { fetchPublicPortfolio } from '@/lib/public-portfolio';

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = 'image/png';

export default async function OpenGraphImage() {
  let name = 'CraftFolio';
  let headline = 'Creative Portfolio';
  let nicheLabel = 'Portfolio';
  let bg = '#0A0A0B';
  let fg = '#F5F5F4';
  let muted = '#A1A1AA';
  let accent = '#E5B454';

  try {
    const portfolio = await fetchPublicPortfolio();
    if (portfolio) {
      name = portfolio.display_name;
      headline = portfolio.headline ?? 'Selected Works & Case Studies';
      nicheLabel = portfolio.niche?.label ?? 'Portfolio';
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
  } catch {
    // Use default fallback palette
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
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            fontSize: 22,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            color: accent,
          }}
        >
          <span>{nicheLabel}</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div
            style={{
              fontSize: 78,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: '-0.03em',
            }}
          >
            {name}
          </div>
          <div
            style={{
              fontSize: 32,
              color: muted,
              maxWidth: '900px',
              lineHeight: 1.35,
            }}
          >
            {headline}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTop: `1px solid ${muted}33`,
            paddingTop: '24px',
            fontSize: 20,
            color: muted,
          }}
        >
          <span>CraftFolio</span>
          <span style={{ color: accent }}>View Portfolio →</span>
        </div>
      </div>
    ),
    size,
  );
}
