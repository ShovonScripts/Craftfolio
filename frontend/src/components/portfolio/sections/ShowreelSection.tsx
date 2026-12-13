import { ScrollReveal } from '@/components/motion/ScrollReveal';
import messages from '@/messages/en.json';
import type { PublicPortfolio, SectionItem } from '@/types/api';

function toEmbedUrl(url: string): string | null {
  const ytMatch = url.match(
    /(?:youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/,
  );
  if (ytMatch) {
    return `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`;
  }
  const vimeoMatch = url.match(/(?:vimeo\.com\/|player\.vimeo\.com\/video\/)(\d+)/);
  if (vimeoMatch) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  return null;
}

export function ShowreelSection({
  portfolio,
  section,
}: {
  portfolio: PublicPortfolio;
  section: SectionItem;
}) {
  const embedUrl = portfolio.showreel_url
    ? toEmbedUrl(portfolio.showreel_url)
    : null;
  const mediaUrl = portfolio.showreel_media?.urls.original;

  if (!embedUrl && !mediaUrl) {
    return null;
  }

  const heading =
    typeof section.content?.heading === 'string' && section.content.heading
      ? section.content.heading
      : messages.portfolio.showreelTitle;

  return (
    <section
      id="showreel"
      className="border-b border-[var(--border)] px-4 py-16 sm:px-6 sm:py-24 lg:px-8"
    >
      <div className="mx-auto max-w-[1440px]">
        <ScrollReveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-4xl">
            {heading}
          </h2>
          <div className="mt-8 overflow-hidden rounded-[var(--radius-lg)] border border-[var(--border)] bg-black">
            <div className="aspect-video w-full">
              {embedUrl ? (
                <iframe
                  src={embedUrl}
                  title={heading}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                  loading="lazy"
                  className="h-full w-full"
                />
              ) : (
                <video
                  controls
                  preload="none"
                  playsInline
                  src={mediaUrl}
                  className="h-full w-full object-cover"
                />
              )}
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
