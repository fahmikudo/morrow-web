import { useState } from 'react';
import { Button, Input, Label, TextField, toast } from '@heroui/react';
import { apiBaseUrl } from '@/services';
import { ApiError } from '@/services/http/client';
import { createAuthClient } from '@/services/http/auth';

/** Signed-in password change; other sessions are signed out server-side. */
export function ChangePasswordCard() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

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
      await createAuthClient(apiBaseUrl).changePassword(
        currentPassword,
        password,
        confirmPassword,
      );
      setCurrentPassword('');
      setPassword('');
      setConfirmPassword('');
      toast.success('Password updated');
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
    <form onSubmit={submit} className="flex flex-col gap-4" data-theme="light">
      <TextField value={currentPassword} onChange={setCurrentPassword} isRequired>
        <Label>Current password</Label>
        <Input type="password" autoComplete="current-password" placeholder="••••••••" />
      </TextField>

      <div className="grid gap-4 sm:grid-cols-2">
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
      </div>

      {error ? (
        <p role="alert" className="text-xs text-danger">
          {error}
        </p>
      ) : null}

      <div className="flex justify-end">
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          isPending={isPending}
          isDisabled={
            isPending || !currentPassword || !password || !confirmPassword || mismatch
          }
        >
          Update password
        </Button>
      </div>
    </form>
  );
}
