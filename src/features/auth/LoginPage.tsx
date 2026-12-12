import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { useQueryClient } from '@tanstack/react-query';
import { Button, Input, Label, TextField } from '@heroui/react';
import { ArrowLeft, CalendarDays, Flame, Sparkles, SquareCheck, TriangleAlert } from 'lucide-react';
import { apiBaseUrl, isServerMode } from '@/services';
import { ApiError } from '@/services/http/client';
import { createAuthClient } from '@/services/http/auth';
import { clearSnapshotCache } from '@/services/http/snapshot';

type AuthMode = 'login' | 'register';

export function LoginPage({ mode = 'login' }: { mode?: AuthMode }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  if (!isServerMode) return <Navigate to="/today" replace />;

  const isRegister = mode === 'register';

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;

    setError(null);
    setIsPending(true);
    try {
      const auth = createAuthClient(apiBaseUrl);
      if (isRegister) {
        await auth.register(name.trim(), email.trim(), password);
      } else {
        await auth.login(email.trim(), password);
      }
      clearSnapshotCache();
      queryClient.clear();
      navigate('/today', { replace: true });
    } catch (caught) {
      if (caught instanceof ApiError && caught.status !== 0) {
        setError(isRegister || caught.status !== 401 ? caught.message : 'Invalid email or password');
      } else {
        setError('Cannot reach the server');
      }
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#07090D] p-3 text-white sm:p-5">
      <div className="mx-auto grid min-h-[calc(100dvh-1.5rem)] max-w-6xl gap-4 sm:min-h-[calc(100dvh-2.5rem)] lg:grid-cols-[1.08fr_0.92fr]">
        {/* Obsidian editorial brand showcase */}
        <aside className="hidden flex-col justify-between rounded-3xl border border-white/10 bg-[#10131A] p-10 lg:flex xl:p-12">
          <div>
            <div className="flex items-center justify-between">
              <Link
                to="/welcome"
                className="inline-flex items-center gap-2 rounded-full bg-white/[0.07] px-3 py-1.5 text-xs font-medium text-white/80 transition-colors hover:bg-white/[0.12] hover:text-white"
              >
                <ArrowLeft className="size-3.5" aria-hidden />
                mrrw home
              </Link>
              <span className="rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[11px] text-white/60">
                mrrw · personal workspace
              </span>
            </div>

            <div className="mt-10 flex items-center gap-3">
              <img src="/brand/morrow-mark.svg" alt="" className="size-11" />
              <div>
                <p className="text-xl font-bold tracking-tight text-white">Morrow</p>
                <p className="text-xs text-white/55">Plan · Focus · Grow</p>
              </div>
            </div>

            <h2 className="mt-8 max-w-md text-3xl leading-[1.15] font-bold tracking-[-0.03em] text-white">
              Your tasks, habits, calendar, and notes in one calm frame.
            </h2>

            {/* Tactile paper mini-preview inside the dark showcase */}
            <div className="mt-8 rounded-2xl bg-white p-5 text-[#111318] shadow-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-base font-bold tracking-tight">Today</p>
                  <p className="text-xs text-[#646b78]">Morning briefing</p>
                </div>
                <span className="rounded-full bg-sky-600 px-2.5 py-1 text-xs font-semibold text-white">
                  10 Thu
                </span>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center gap-1.5 rounded-xl bg-[#f4f5f8] px-3 py-2 text-xs">
                <span className="font-medium">You have</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-sky-100 px-2 py-0.5 font-medium text-sky-800">
                  <CalendarDays className="size-3" aria-hidden /> 2 events
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 font-medium text-emerald-800">
                  <Flame className="size-3" aria-hidden /> 3 habits
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800">
                  <SquareCheck className="size-3" aria-hidden /> 4 tasks
                </span>
              </div>

              <div className="mt-3 flex flex-col gap-1.5">
                <div className="flex items-center justify-between rounded-xl bg-[#f4f5f8] px-3 py-2 text-xs">
                  <span className="font-medium">Finalize Q4 architecture review</span>
                  <span className="font-mono text-[11px] text-sky-700">09:30–11:00</span>
                </div>
                <div className="flex items-center justify-between rounded-xl bg-[#f4f5f8] px-3 py-2 text-xs">
                  <span className="font-medium">Morning run · 5 km</span>
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-800">
                    7 in a row
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-white/45">
            <span>Synced with Google Calendar, MCP agents & DeepSeek AI</span>
            <span className="inline-flex items-center gap-1 text-amber-300/80">
              <Sparkles className="size-3.5" aria-hidden /> mrrw
            </span>
          </div>
        </aside>

        {/* Crisp white paper auth card */}
        <main className="flex items-center justify-center rounded-3xl bg-white px-5 py-10 text-[#111318] sm:px-10">
          <div className="w-full max-w-sm">
            <div className="mb-8 flex items-center justify-between lg:hidden">
              <Link
                to="/welcome"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#646b78] hover:text-[#111318]"
              >
                <ArrowLeft className="size-3.5" aria-hidden />
                mrrw home
              </Link>
              <div className="flex items-center gap-2">
                <img src="/brand/morrow-mark.svg" alt="" className="size-7" />
                <span className="text-sm font-bold tracking-tight">Morrow</span>
              </div>
            </div>

            <div className="mb-7">
              <span className="inline-flex items-center rounded-full bg-[#f4f5f8] px-3 py-1 text-xs font-medium text-[#646b78]">
                {isRegister ? 'Create workspace' : 'Welcome back'}
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-[#111318]">
                {isRegister ? 'Start your Morrow workspace' : 'Sign in to Morrow'}
              </h1>
              <p className="mt-1.5 text-sm text-[#646b78]">
                {isRegister
                  ? 'Set up your account in seconds and bring your day into focus.'
                  : 'Pick up right where you left off.'}
              </p>
            </div>

            <form onSubmit={submit} className="flex flex-col gap-4" data-theme="light">
              {isRegister ? (
                <TextField value={name} onChange={setName}>
                  <Label>Name</Label>
                  <Input autoComplete="name" autoFocus placeholder="Raka Pratama" />
                </TextField>
              ) : null}

              <TextField value={email} onChange={setEmail} isRequired>
                <Label>Email</Label>
                <Input
                  type="email"
                  autoComplete="email"
                  autoFocus={!isRegister}
                  placeholder="you@mrrw.my.id"
                />
              </TextField>

              <TextField value={password} onChange={setPassword} isRequired>
                <Label>Password</Label>
                <Input
                  type="password"
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  placeholder="••••••••"
                />
              </TextField>

              {isRegister ? null : (
                <div className="-mt-2 text-right">
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-[#0369a1] hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
              )}

              {error ? (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl bg-red-50 px-3 py-2.5 text-xs text-red-700"
                >
                  <TriangleAlert className="mt-0.5 size-3.5 shrink-0" aria-hidden />
                  <span>{error}</span>
                </div>
              ) : null}

              <Button
                type="submit"
                size="lg"
                className="mt-1 w-full rounded-full bg-[#111318] text-white hover:bg-[#1e222b]"
                isPending={isPending}
                isDisabled={isPending || !email || !password}
              >
                {isRegister ? 'Create account' : 'Sign in'}
              </Button>
            </form>

            <div className="mt-6 border-t border-[#eaecf0] pt-5 text-center text-sm text-[#646b78]">
              {isRegister ? (
                <>
                  Already have an account?{' '}
                  <Link to="/login" className="font-semibold text-[#0369a1] hover:underline">
                    Sign in
                  </Link>
                </>
              ) : (
                <>
                  New to Morrow?{' '}
                  <Link to="/register" className="font-semibold text-[#0369a1] hover:underline">
                    Create an account
                  </Link>
                </>
              )}
            </div>

            <p className="mt-4 text-center text-xs text-[#646b78]">
              <a href="/privacy.html" className="hover:underline">
                Privacy Policy
              </a>
            </p>
          </div>
        </main>
      </div>
    </div>
  );
}
