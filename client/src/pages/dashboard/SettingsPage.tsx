import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, Save } from 'lucide-react';
import { z } from 'zod';
import {
  SUPPORTED_CURRENCIES,
  TRAVEL_STYLES,
  updatePreferencesSchema,
  type UpdatePreferencesInput,
} from '@wayyoudream/shared';
import { Button, Card } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';

function formatLabel(slug: string): string {
  return slug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

export function SettingsPage() {
  const { preferences, savePreferences } = useAuth();
  const { setTheme } = useTheme();
  const toast = useToast();

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { isSubmitting },
  } = useForm<z.input<typeof updatePreferencesSchema>, unknown, UpdatePreferencesInput>({
    resolver: zodResolver(updatePreferencesSchema),
    defaultValues: {
      preferredCurrency: preferences?.preferredCurrency ?? 'USD',
      preferredLanguage: preferences?.preferredLanguage ?? 'en',
      theme: preferences?.theme ?? 'light',
      travelPreferences: {
        travelStyles: (preferences?.travelPreferences.travelStyles ?? []) as UpdatePreferencesInput['travelPreferences']['travelStyles'],
        interests: (preferences?.travelPreferences.interests ?? []) as UpdatePreferencesInput['travelPreferences']['interests'],
        accommodationTypes: (preferences?.travelPreferences.accommodationTypes ?? []) as UpdatePreferencesInput['travelPreferences']['accommodationTypes'],
        dietaryPreferences: (preferences?.travelPreferences.dietaryPreferences ?? ['no-preference']) as UpdatePreferencesInput['travelPreferences']['dietaryPreferences'],
        transportationModes: (preferences?.travelPreferences.transportationModes ?? ['mixed']) as UpdatePreferencesInput['travelPreferences']['transportationModes'],
      },
    },
  });

  useEffect(() => {
    if (preferences) {
      reset({
        preferredCurrency: preferences.preferredCurrency,
        preferredLanguage: preferences.preferredLanguage,
        theme: preferences.theme,
        travelPreferences: {
          travelStyles: preferences.travelPreferences.travelStyles as UpdatePreferencesInput['travelPreferences']['travelStyles'],
          interests: preferences.travelPreferences.interests as UpdatePreferencesInput['travelPreferences']['interests'],
          accommodationTypes: preferences.travelPreferences.accommodationTypes as UpdatePreferencesInput['travelPreferences']['accommodationTypes'],
          dietaryPreferences: preferences.travelPreferences.dietaryPreferences as UpdatePreferencesInput['travelPreferences']['dietaryPreferences'],
          transportationModes: preferences.travelPreferences.transportationModes as UpdatePreferencesInput['travelPreferences']['transportationModes'],
        },
      });
    }
  }, [preferences, reset]);

  const selectedStyles = watch('travelPreferences.travelStyles') ?? [];

  const toggleStyle = (style: (typeof TRAVEL_STYLES)[number]) => {
    const exists = selectedStyles.includes(style);
    if (exists) {
      setValue(
        'travelPreferences.travelStyles',
        selectedStyles.filter((s) => s !== style),
      );
    } else if (selectedStyles.length < 5) {
      setValue('travelPreferences.travelStyles', [...selectedStyles, style]);
    }
  };

  const onSubmit = async (values: UpdatePreferencesInput) => {
    try {
      await savePreferences(values);
      if (values.theme === 'light' || values.theme === 'dark') {
        setTheme(values.theme);
      }
      toast.success('Travel and display preferences saved.');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save settings.');
    }
  };

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-3xl font-semibold text-ink sm:text-4xl">Settings</h1>
        <p className="mt-1 text-sm text-ink-secondary">
          Configure your default international currency, appearance, and travel style defaults.
        </p>
      </div>

      <Card elevated>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="pref-currency" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Preferred currency
              </label>
              <select
                id="pref-currency"
                {...register('preferredCurrency')}
                className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name} ({c.symbol})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="pref-theme" className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
                Theme preference
              </label>
              <select
                id="pref-theme"
                {...register('theme')}
                className="h-11 w-full rounded-xl border border-border bg-canvas px-3.5 text-sm text-ink focus:border-accent focus:outline-none"
              >
                <option value="light">Light (Warm Ivory)</option>
                <option value="dark">Dark (Deep Evergreen)</option>
                <option value="system">System default</option>
              </select>
            </div>
          </div>

          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-ink-muted">
              Default travel styles (pick up to 5)
            </span>
            <div className="flex flex-wrap gap-2">
              {TRAVEL_STYLES.map((style) => {
                const active = selectedStyles.includes(style);
                return (
                  <button
                    key={style}
                    type="button"
                    onClick={() => toggleStyle(style)}
                    className={cn(
                      'cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors',
                      active
                        ? 'border-brand bg-brand text-brand-contrast'
                        : 'border-border bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink',
                    )}
                  >
                    {formatLabel(style)}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-end border-t border-border pt-4">
            <Button type="submit" variant="primary" disabled={isSubmitting}>
              {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Save preferences
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
