import { Link } from 'react-router';
import { ArrowRight } from 'lucide-react';
import { hasToken, isServerMode } from '@/services';

export function LandingNav() {
  const isAuthenticated = isServerMode ? hasToken() : false;

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#050608]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/welcome" className="flex items-center gap-2.5">
          <img src="/brand/morrow-mark.svg" alt="" className="size-8 shrink-0" />
          <span className="text-base font-bold tracking-tight text-white">Morrow</span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[11px] font-medium text-white/70">
            mrrw
          </span>
        </Link>

        <nav aria-label="Landing sections" className="hidden items-center gap-7 text-sm text-white/65 md:flex">
          <a href="#features" className="transition-colors hover:text-white">
            Features
          </a>
          <a href="#mcp" className="transition-colors hover:text-white">
            Agents & MCP
          </a>
          <a href="#faq" className="transition-colors hover:text-white">
            FAQ
          </a>
        </nav>

        <div className="flex items-center gap-2.5">
          {isServerMode && !isAuthenticated ? (
            <>
              <Link
                to="/login"
                className="rounded-full px-3.5 py-2 text-xs font-medium text-white/75 transition-colors hover:text-white sm:text-sm"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#050608] transition-colors hover:bg-white/90 sm:text-sm"
              >
                Get started
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </>
          ) : (
            <Link
              to="/today"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#050608] transition-colors hover:bg-white/90 sm:text-sm"
            >
              Open workspace
              <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
