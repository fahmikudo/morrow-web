import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { hasToken, isServerMode } from '@/services';
import { FeatureBentoSection } from './FeatureBentoSection';
import { HeroPreview } from './HeroPreview';
import { LandingFaqFooter } from './LandingFaqFooter';
import { LandingNav } from './LandingNav';

const HERO_PILLS = [
  'Daily planner',
  'Jira-lite tasks',
  'Quota habits',
  'Markdown & tables',
  'Google Calendar sync',
  'MCP for coding agents',
];

export function LandingPage() {
  const isAuthenticated = isServerMode ? hasToken() : false;
  const primaryHref = isServerMode && !isAuthenticated ? '/register' : '/today';
  const primaryLabel = isServerMode && !isAuthenticated ? 'Start your workspace' : 'Open workspace';

  return (
    <div className="min-h-dvh overflow-x-clip bg-[#050608] text-white selection:bg-sky-500 selection:text-white">
      <LandingNav />

      <main>
        {/* High-contrast white Hero Bento Slab on pitch-black canvas */}
        <section className="mx-auto max-w-6xl px-4 pt-5 pb-2 sm:px-6 sm:pt-7">
          <div className="rounded-[36px] bg-white px-5 pt-10 pb-6 text-center text-[#111318] sm:rounded-[42px] sm:px-10 sm:pt-14 sm:pb-10">
            <div className="mx-auto inline-flex items-center gap-2 rounded-full bg-[#f4f5f8] px-3.5 py-1.5 text-xs font-medium text-[#646b78]">
              <img src="/brand/morrow-mark.svg" alt="" className="size-4" />
              <span>mrrw · Personal Life & Engineering Workspace</span>
            </div>

            <h1 className="mx-auto mt-5 max-w-3xl text-4xl leading-[1.05] font-bold tracking-[-0.035em] text-[#111318] sm:text-6xl">
              Your day, habits, and second brain in one calm frame.
            </h1>

            <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#646b78] sm:text-lg">
              Capture fleeting thoughts, time-box deep work, maintain honest habits, and keep Markdown notes wired directly to your projects and coding agents.
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Link
                to={primaryHref}
                className="inline-flex items-center gap-2 rounded-full bg-[#111318] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1e222c]"
              >
                {primaryLabel}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center rounded-full bg-[#f4f5f8] px-6 py-3 text-sm font-semibold text-[#111318] transition-colors hover:bg-[#e8ebf0]"
              >
                Explore features
              </a>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
              {HERO_PILLS.map((pill) => (
                <span
                  key={pill}
                  className="rounded-full bg-[#f4f5f8] px-3 py-1 text-xs font-medium text-[#646b78]"
                >
                  {pill}
                </span>
              ))}
            </div>

            <HeroPreview />
          </div>
        </section>

        <FeatureBentoSection />
        <LandingFaqFooter />
      </main>
    </div>
  );
}
