import { Check } from 'lucide-react';
import { formatSlugLabel } from '@/utils/labels';
import { cn } from '@/utils/cn';

interface OptionPillGroupProps<T extends string> {
  options: readonly T[];
  selected: readonly T[];
  onToggle: (value: T) => void;
  maxSelected?: number;
  label?: string;
  helperText?: string;
  error?: string;
}

export function OptionPillGroup<T extends string>({
  options,
  selected,
  onToggle,
  maxSelected,
  label,
  helperText,
  error,
}: OptionPillGroupProps<T>) {
  return (
    <div>
      {label && (
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            {label}
          </span>
          {helperText && <span className="text-xs text-ink-muted">{helperText}</span>}
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isSelected = selected.includes(option);
          const isDisabled = !isSelected && maxSelected !== undefined && selected.length >= maxSelected;
          return (
            <button
              key={option}
              type="button"
              disabled={isDisabled}
              aria-pressed={isSelected}
              onClick={() => onToggle(option)}
              className={cn(
                'inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm',
                isSelected
                  ? 'border-brand bg-brand text-brand-contrast shadow-subtle'
                  : 'border-border bg-canvas text-ink-secondary hover:border-border-strong hover:text-ink',
              )}
            >
              {isSelected && <Check className="h-3.5 w-3.5" strokeWidth={2.2} />}
              {formatSlugLabel(option)}
            </button>
          );
        })}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
