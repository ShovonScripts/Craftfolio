import type { ComponentType } from 'react';
import { AboutSection } from '@/components/portfolio/sections/AboutSection';
import { ClientsSection } from '@/components/portfolio/sections/ClientsSection';
import { ContactSection } from '@/components/portfolio/sections/ContactSection';
import { FeaturedWorkSection } from '@/components/portfolio/sections/FeaturedWorkSection';
import { HeroSection } from '@/components/portfolio/sections/HeroSection';
import { ServicesSection } from '@/components/portfolio/sections/ServicesSection';
import { ShowreelSection } from '@/components/portfolio/sections/ShowreelSection';
import { TestimonialsSection } from '@/components/portfolio/sections/TestimonialsSection';
import { WorkGridSection } from '@/components/portfolio/sections/WorkGridSection';
import type { Project, PublicPortfolio, SectionItem } from '@/types/api';

interface RegistryProps {
  portfolio: PublicPortfolio;
  projects: Project[];
  section: SectionItem;
}

const SECTION_REGISTRY: Record<string, ComponentType<RegistryProps>> = {
  hero: ({ portfolio, section }) => (
    <HeroSection portfolio={portfolio} section={section} />
  ),
  showreel: ({ portfolio, section }) => (
    <ShowreelSection portfolio={portfolio} section={section} />
  ),
  featured: ({ projects, section }) => (
    <FeaturedWorkSection projects={projects} section={section} />
  ),
  work: ({ projects, section }) => (
    <WorkGridSection projects={projects} section={section} />
  ),
  about: ({ portfolio, section }) => (
    <AboutSection portfolio={portfolio} section={section} />
  ),
  services: ({ portfolio, section }) => (
    <ServicesSection portfolio={portfolio} section={section} />
  ),
  testimonials: ({ portfolio, section }) => (
    <TestimonialsSection portfolio={portfolio} section={section} />
  ),
  clients: ({ portfolio, section }) => (
    <ClientsSection portfolio={portfolio} section={section} />
  ),
  contact: ({ portfolio, section }) => (
    <ContactSection portfolio={portfolio} section={section} />
  ),
};

export function SectionRenderer({
  portfolio,
  projects,
}: {
  portfolio: PublicPortfolio;
  projects: Project[];
}) {
  return (
    <main id="main-content" tabIndex={-1} className="focus:outline-none">
      {portfolio.sections
        .filter((section) => section.is_visible)
        .map((section) => {
          const Component = SECTION_REGISTRY[section.type];
          if (!Component) return null;
          return (
            <Component
              key={section.type}
              portfolio={portfolio}
              projects={projects}
              section={section}
            />
          );
        })}
    </main>
  );
}
