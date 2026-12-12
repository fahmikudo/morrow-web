import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router';
import { Button, Input, Label, TextField } from '@heroui/react';
import { ArrowLeft, CircleCheck, TriangleAlert } from 'lucide-react';
import { apiBaseUrl, isServerMode } from '@/services';
import { ApiError } from '@/services/http/client';
import { createAuthClient } from '@/services/http/auth';

/** Signed-out reset: email + new password + confirmation, nothing to verify. */
export function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [isDone, setIsDone] = useState(false);

  if (!isServerMode) return <Navigate to="/today" replace />;

  const mismatch = confirmPassword.length > 0 && password !== confirmPassword;

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isPending) return;

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setError(null);
    setIsPending(true);
    try {
      await createAuthClient(apiBaseUrl).resetPassword(
        email.trim(),
        password,
        confirmPassword,
      );
      setIsDone(true);
    } catch (caught) {
      setError(
        caught instanceof ApiError && caught.status !== 0
          ? caught.message
          : 'Cannot reach the server',
      );
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#07090D] p-3 text-white sm:p-5">
      <main className="w-full max-w-sm rounded-3xl bg-white px-5 py-10 text-[#111318] sm:px-10">
        <div className="mb-8 flex items-center justify-between lg:hidden">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-xs font-medium text-[#646b78] hover:text-[#111318]"
          >
            <ArrowLeft className="size-3.5" aria-hidden />
            Back to sign in
          </Link>
          <div className="flex items-center gap-2">
            <img src="/brand/morrow-mark.svg" alt="" className="size-7" />
            <span className="text-sm font-bold tracking-tight">Morrow</span>
          </div>
        </div>

        {isDone ? (
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-2 rounded-xl bg-emerald-50 px-3 py-2.5 text-xs text-emerald-800">
              <CircleCheck className="mt-0.5 size-3.5 shrink-0" aria-hidden />
              <span>Password updated. Sign in with your new password.</span>
            </div>
            <Button
              size="lg"
              className="w-full rounded-full bg-[#111318] text-white hover:bg-[#1e222b]"
              onPress={() => navigate('/login', { replace: true })}
            >
              Go to sign in
            </Button>
          </div>
        ) : (
          <>
            <div className="mb-7">
              <span className="inline-flex items-center rounded-full bg-[#f4f5f8] px-3 py-1 text-xs font-medium text-[#646b78]">
                Reset password
              </span>
              <h1 className="mt-3 text-2xl font-bold tracking-[-0.025em] text-[#111318]">
                Set a new password
              </h1>
              <p className="mt-1.5 text-sm text-[#646b78]">
                Enter your account email and choose a new password. You will be signed out
                everywhere else.
              </p>
            </div>

            <form onSubmit={submit} className="flex flex-col gap-4" data-theme="light">
              <TextField value={email} onChange={setEmail} isRequired>
                <Label>Email</Label>
                <Input type="email" autoComplete="email" autoFocus placeholder="you@mrrw.my.id" />
              </TextField>

              <TextField value={password} onChange={setPassword} isRequired>
                <Label>New password</Label>
                <Input
                  type="password"
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                />
              </TextField>

              <TextField
                value={confirmPassword}
                onChange={setConfirmPassword}
                isRequired
                isInvalid={mismatch}
              >
                <Label>Confirm new password</Label>
                <Input type="password" autoComplete="new-password" placeholder="Repeat it" />
              </TextField>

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
                isDisabled={isPending || !email || !password || !confirmPassword || mismatch}
              >
                Save new password
              </Button>
            </form>

            <div className="mt-6 border-t border-[#eaecf0] pt-5 text-center text-sm text-[#646b78]">
              Remembered it?{' '}
              <Link to="/login" className="font-semibold text-[#0369a1] hover:underline">
                Sign in
              </Link>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
