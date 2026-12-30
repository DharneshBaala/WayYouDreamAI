import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Save } from 'lucide-react';
import { z } from 'zod';
import { updateProfileSchema, type UpdateProfileInput } from '@wayyoudream/shared';
import { Badge, Button, Card } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';

export function ProfilePage() {
  const { user, saveProfile } = useAuth();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<z.input<typeof updateProfileSchema>, unknown, UpdateProfileInput>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      name: user?.name ?? '',
      bio: user?.profile.bio ?? '',
      homeCity: user?.profile.homeCity ?? '',
      homeCountry: user?.profile.homeCountry ?? '',
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        bio: user.profile.bio ?? '',
        homeCity: user.profile.homeCity ?? '',
        homeCountry: user.profile.homeCountry ?? '',
      });
    }
  }, [user, reset]);

  const onSubmit = async (values: UpdateProfileInput) => {
    try {
      await saveProfile(values);
      toast.success('Profile details saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save profile.');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink sm:text-4xl">Profile</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Keep your traveller profile current so starting locations and suggestions stay relevant.
        </p>
      </div>

      <Card elevated>
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
          <div>
            <p className="text-sm font-semibold text-ink">{user?.email}</p>
            <p className="text-xs text-ink-muted">Member since {user?.createdAt.slice(0, 10)}</p>
          </div>
          <Badge tone="accent">{user?.planTier.toUpperCase()} TIER</Badge>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="profile-name" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              {...register('name')}
              className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
            {errors.name && <p className="mt-1 text-xs text-danger">{errors.name.message}</p>}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="profile-city" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Home city
              </label>
              <input
                id="profile-city"
                type="text"
                placeholder="London, Singapore, Toronto..."
                {...register('homeCity')}
                className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="profile-country" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Home country
              </label>
              <input
                id="profile-country"
                type="text"
                placeholder="United Kingdom"
                {...register('homeCountry')}
                className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="profile-bio" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Travel bio
            </label>
            <textarea
              id="profile-bio"
              rows={3}
              placeholder="A brief note about how you like to travel..."
              {...register('bio')}
              className="w-full rounded-xl border border-border bg-canvas p-3.5 text-sm text-ink focus:border-accent focus:outline-none"
            />
            {errors.bio && <p className="mt-1 text-xs text-danger">{errors.bio.message}</p>}
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="primary" disabled={isSubmitting || !isDirty}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save changes
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
