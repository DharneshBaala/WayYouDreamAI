import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  LayoutDashboard,
  Luggage,
  Menu,
  Settings,
  UserCircle,
  X,
} from 'lucide-react';
import { BrandLogo, Button, Container, ThemeToggle } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

const NAV_LINKS = [
  { label: 'Destinations', href: '/#destinations' },
  { label: 'How It Works', href: '/#how-it-works' },
  { label: 'Itineraries', href: '/#itineraries' },
  { label: 'FAQ', href: '/#faq' },
];

export function AppHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const { isAuthenticated, user } = useAuth();
  const isLanding = location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  const overHero = isLanding && !scrolled && !mobileOpen;

  return (
    <header
      className={cn(
        'fixed inset-x-0 top-0 z-50 transition-all duration-300',
        overHero
          ? 'bg-gradient-to-b from-forest-dark/75 via-forest-dark/35 to-transparent text-white'
          : 'border-b border-border/80 bg-canvas/95 text-ink shadow-subtle backdrop-blur-md',
      )}
    >
      <Container className="flex h-16 items-center justify-between gap-2 sm:h-18 sm:gap-4">
        <Link to="/" className="min-w-0 shrink-0 rounded-lg focus-visible:outline-offset-4">
          <div className={cn(overHero && '[&_span]:text-white [&_.text-accent-ink]:text-gold [&_.text-ink-muted]:text-white/75')}>
            <BrandLogo />
          </div>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={cn(
                'text-sm font-medium transition-colors',
                overHero
                  ? 'text-white/90 hover:text-gold'
                  : 'text-ink-secondary hover:text-ink',
              )}
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle
            className={cn(
              overHero && 'border-white/25 bg-white/10 text-white hover:bg-white/20 [&_svg]:text-gold',
            )}
          />
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button
                variant="ghost"
                size="sm"
                className={cn(overHero && 'text-white hover:bg-white/15 hover:text-white')}
              >
                <LayoutDashboard className="h-4 w-4" />
                {user?.name.split(' ')[0] || 'Dashboard'}
              </Button>
            </Link>
          ) : (
            <Link to="/login">
              <Button
                variant="ghost"
                size="sm"
                className={cn(overHero && 'text-white hover:bg-white/15 hover:text-white')}
              >
                Sign in
              </Button>
            </Link>
          )}
          <Link to="/plan">
            <Button variant={overHero ? 'accent' : 'primary'} size="sm">
              Plan My Trip
            </Button>
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle
            className={cn(
              'h-9 w-9',
              overHero && 'border-white/25 bg-white/10 text-white hover:bg-white/20 [&_svg]:text-gold',
            )}
          />
          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className={cn(
              'inline-flex h-9 w-9 items-center justify-center rounded-full border transition-colors',
              overHero
                ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                : 'border-border bg-surface text-ink hover:bg-surface-elevated',
            )}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </Container>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-border bg-canvas shadow-elevated md:hidden"
          >
            <Container className="flex flex-col gap-1 py-5">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-medium text-ink-secondary transition-colors hover:bg-brand-soft hover:text-ink"
                >
                  {link.label}
                </a>
              ))}
              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-brand-soft hover:text-ink"
                    >
                      <LayoutDashboard className="h-4 w-4" />
                      Dashboard
                    </Link>
                    <Link
                      to="/my-trips"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-brand-soft hover:text-ink"
                    >
                      <Luggage className="h-4 w-4" />
                      My Trips
                    </Link>
                    <Link
                      to="/explore"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-brand-soft hover:text-ink"
                    >
                      <Compass className="h-4 w-4" />
                      Explore
                    </Link>
                    <Link
                      to="/profile"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-brand-soft hover:text-ink"
                    >
                      <UserCircle className="h-4 w-4" />
                      Profile
                    </Link>
                    <Link
                      to="/settings"
                      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink-secondary hover:bg-brand-soft hover:text-ink"
                    >
                      <Settings className="h-4 w-4" />
                      Settings
                    </Link>
                  </>
                ) : (
                  <Link to="/login">
                    <Button variant="secondary" className="w-full">
                      Sign in
                    </Button>
                  </Link>
                )}
                <Link to="/plan" className="mt-1">
                  <Button variant="primary" className="w-full">
                    Plan My Trip
                  </Button>
                </Link>
              </div>
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
