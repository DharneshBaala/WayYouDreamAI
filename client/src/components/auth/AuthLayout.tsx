import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { BrandLogo, ThemeToggle } from '@/components/common';

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}

export function AuthLayout({ title, subtitle, children, footer }: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen bg-canvas lg:grid-cols-12">
      {/* Editorial visual side panel */}
      <div className="relative hidden overflow-hidden bg-forest-dark lg:col-span-5 lg:flex lg:flex-col lg:justify-between lg:p-10">
        <img
          src="/images/dest-amalfi.jpg"
          alt="Sunlit coastal village on the Amalfi Coast"
          className="absolute inset-0 h-full w-full object-cover opacity-55"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-forest-dark via-forest-dark/55 to-forest-dark/65"
        />

        <div className="relative z-10">
          <Link to="/" className="[&_span]:text-white [&_.text-accent-ink]:text-gold [&_.text-ink-muted]:text-white/75">
            <BrandLogo showTagline />
          </Link>
        </div>

        <div className="relative z-10 max-w-md text-ivory">
          <p className="font-serif text-3xl font-semibold leading-snug text-white">
            Every journey deserves a calm, thoughtful plan.
          </p>
          <p className="mt-4 text-sm leading-relaxed text-ivory/80">
            Save your generated itineraries, maintain conversational AI context, manage budgets in
            any currency, and share trips securely.
          </p>
          <div className="mt-6 flex items-center gap-2 text-xs text-gold">
            <ShieldCheck className="h-4 w-4" />
            HTTP-only cookie sessions · Guest planning stays open
          </div>
        </div>
      </div>

      {/* Form column */}
      <div className="flex flex-col px-4 py-6 sm:px-8 lg:col-span-7 lg:px-14">
        <div className="flex items-center justify-between">
          <Link to="/" className="lg:invisible">
            <BrandLogo />
          </Link>
          <ThemeToggle />
        </div>

        <div className="mx-auto my-auto w-full max-w-md py-10">
          <h1 className="text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{subtitle}</p>

          <div className="mt-8 rounded-[1.5rem] border border-border bg-surface p-6 shadow-card sm:p-7">
            {children}
          </div>

          {footer && <div className="mt-6 text-center text-sm text-ink-secondary">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
