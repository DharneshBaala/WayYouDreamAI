import { Link } from 'react-router-dom';
import { Globe2, ShieldCheck } from 'lucide-react';
import { BrandLogo, Container } from '@/components/common';

const FOOTER_GROUPS = [
  {
    title: 'Plan',
    links: [
      { label: 'AI Trip Planner', to: '/plan' },
      { label: 'Conversational Assistant', to: '/plan/chat' },
      { label: 'Explore Worldwide', to: '/explore' },
      { label: 'Sample Itineraries', to: '/#samples' },
    ],
  },
  {
    title: 'Platform',
    links: [
      { label: 'How It Works', to: '/#how-it-works' },
      { label: 'Key Features', to: '/#features' },
      { label: 'Why WayYouDream', to: '/#why-choose' },
      { label: 'FAQ', to: '/#faq' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign in', to: '/login' },
      { label: 'Create Account', to: '/register' },
      { label: 'Dashboard', to: '/dashboard' },
      { label: 'Saved Trips', to: '/my-trips' },
    ],
  },
];

export function AppFooter() {
  return (
    <footer className="border-t border-border bg-surface text-ink">
      <Container className="py-14">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <BrandLogo showTagline />
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-ink-secondary">
              Intelligent, worldwide travel planning crafted for real schedules, verified places,
              and transparent budgets.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs text-ink-muted">
              <span className="inline-flex items-center gap-1.5">
                <Globe2 className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                Global destinations &amp; ISO currencies
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-accent-ink dark:text-gold" />
                Guest-first privacy
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            {FOOTER_GROUPS.map((group) => (
              <div key={group.title}>
                <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.14em] text-ink-muted">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={link.label}>
                      {link.to.startsWith('/#') ? (
                        <a
                          href={link.to}
                          className="text-sm text-ink-secondary transition-colors hover:text-ink"
                        >
                          {link.label}
                        </a>
                      ) : (
                        <Link
                          to={link.to}
                          className="text-sm text-ink-secondary transition-colors hover:text-ink"
                        >
                          {link.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-ink-muted sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} WayYouDream AI. All rights reserved.</p>
          <p>
            Sample itineraries, budget estimates, and testimonials on this page are clearly labelled
            until live provider data and user reviews are connected.
          </p>
        </div>
      </Container>
    </footer>
  );
}
