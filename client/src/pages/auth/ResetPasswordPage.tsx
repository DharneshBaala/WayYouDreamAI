import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { resetPasswordSchema, type ResetPasswordInput } from '@wayyoudream/shared';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/common';
import { submitPasswordReset } from '@/services/auth';
import { useToast } from '@/hooks/useToast';

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();
  const tokenFromUrl = searchParams.get('token') || '';
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordInput>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { token: tokenFromUrl, password: '' },
  });

  const onSubmit = async (values: ResetPasswordInput) => {
    setServerError(null);
    try {
      const msg = await submitPasswordReset(values);
      toast.success(msg);
      navigate('/login', { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to reset password.');
    }
  };

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="Use at least 8 characters with uppercase, lowercase, and a number."
      footer={
        <Link to="/login" className="font-semibold text-forest hover:underline dark:text-gold">
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {serverError && (
          <div
            role="alert"
            className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
          >
            {serverError}
          </div>
        )}

        <input type="hidden" {...register('token')} />
        {!tokenFromUrl && (
          <p className="rounded-xl border border-warning/30 bg-warning-soft px-3.5 py-2.5 text-xs text-ink-secondary">
            No reset token found in the URL. Please request a fresh password reset link.
          </p>
        )}

        <div>
          <label htmlFor="reset-password" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
            New password
          </label>
          <input
            id="reset-password"
            type="password"
            autoComplete="new-password"
            placeholder="Min 8 chars, upper, lower & number"
            {...register('password')}
            className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
          />
          {errors.password && (
            <p className="mt-1 text-xs text-danger">{errors.password.message}</p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          className="w-full"
          disabled={isSubmitting || !tokenFromUrl}
        >
          {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}
