import { Compass } from 'lucide-react';
import { cn } from '@/utils/cn';

interface BrandLogoProps {
  className?: string;
  showTagline?: boolean;
}

export function BrandLogo({ className, showTagline = false }: BrandLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-forest text-gold shadow-subtle dark:bg-gold dark:text-forest-dark">
        <Compass className="h-5 w-5" strokeWidth={1.75} />
      </span>
      <div className="flex flex-col leading-none">
        <span className="font-serif text-lg font-semibold tracking-tight text-ink">
          WayYouDream <span className="text-accent-ink dark:text-gold">AI</span>
        </span>
        {showTagline && (
          <span className="mt-0.5 text-[11px] font-medium tracking-wide text-ink-muted">
            Dream it. Plan it. Live it.
          </span>
        )}
      </div>
    </div>
  );
}
