import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@wayyoudream/shared';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { Button } from '@/components/common';
import { requestPasswordReset } from '@/services/auth';

export function ForgotPasswordPage() {
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordInput>({
    resolver: zodResolver(forgotPasswordSchema),
  });

  const onSubmit = async (values: ForgotPasswordInput) => {
    setServerError(null);
    try {
      const msg = await requestPasswordReset(values);
      setSubmittedMessage(msg);
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Unable to process request right now.');
    }
  };

  return (
    <AuthLayout
      title="Reset your password"
      subtitle="Enter your account email and we'll send password reset instructions if an account matches."
      footer={
        <Link to="/login" className="font-semibold text-forest hover:underline dark:text-gold">
          Back to sign in
        </Link>
      }
    >
      {submittedMessage ? (
        <div className="space-y-4 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-success">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm leading-relaxed text-ink-secondary">{submittedMessage}</p>
          <p className="text-xs text-ink-muted">
            In local development with <code>EMAIL_PROVIDER=console</code>, the reset URL is logged
            in the backend terminal.
          </p>
          <Link to="/login" className="inline-block">
            <Button variant="secondary" size="sm">
              Return to sign in
            </Button>
          </Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          {serverError && (
            <div
              role="alert"
              className="rounded-xl border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-sm text-danger"
            >
              {serverError}
            </div>
          )}

          <div>
            <label htmlFor="forgot-email" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Email address
            </label>
            <input
              id="forgot-email"
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              {...register('email')}
              className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink placeholder:text-ink-muted focus:border-accent focus:outline-none"
            />
            {errors.email && <p className="mt-1 text-xs text-danger">{errors.email.message}</p>}
          </div>

          <Button type="submit" variant="primary" className="w-full" disabled={isSubmitting}>
            {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
            Send reset instructions
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
