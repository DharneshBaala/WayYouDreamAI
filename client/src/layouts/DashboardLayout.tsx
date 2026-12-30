import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Compass,
  LayoutDashboard,
  LogOut,
  Luggage,
  Menu,
  Plus,
  Settings,
  UserCircle,
  X,
} from 'lucide-react';
import { BrandLogo, Button, Container, ThemeToggle } from '@/components/common';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { cn } from '@/utils/cn';

const SIDEBAR_LINKS = [
  { label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
  { label: 'My Trips', to: '/my-trips', icon: Luggage },
  { label: 'Explore', to: '/explore', icon: Compass },
  { label: 'Profile', to: '/profile', icon: UserCircle },
  { label: 'Settings', to: '/settings', icon: Settings },
];

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = async () => {
    setMobileMenuOpen(false);
    await logout();
    toast.info('You have been signed out.');
    navigate('/', { replace: true });
  };

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <header className="sticky top-0 z-50 border-b border-border bg-canvas/95 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-2 sm:gap-4">
          <Link to="/" className="min-w-0 shrink-0">
            <BrandLogo />
          </Link>

          {/* Desktop & Tablet actions */}
          <div className="hidden items-center gap-3 lg:flex">
            <Link to="/plan">
              <Button variant="primary" size="sm">
                <Plus className="h-4 w-4" />
                New Trip
              </Button>
            </Link>
            <ThemeToggle />
            <Button variant="ghost" size="sm" onClick={handleLogout} title="Sign out">
              <LogOut className="h-4 w-4" />
              <span>Sign out</span>
            </Button>
          </div>

          {/* Mobile & Tablet hamburger trigger */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle className="h-9 w-9" />
            <button
              type="button"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-ink transition-colors hover:bg-surface-elevated"
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </Container>

        {/* Mobile / Tablet Slide-Down Menu Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="max-h-[calc(100svh-4rem)] overflow-y-auto border-t border-border bg-canvas shadow-elevated lg:hidden"
            >
              <Container className="flex flex-col gap-1 py-4">
                {user && (
                  <div className="mb-2 border-b border-border px-3 pb-3">
                    <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                    <p className="truncate text-xs text-ink-muted">{user.email}</p>
                    <span className="mt-1.5 inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-ink dark:text-gold">
                      {user.planTier} plan
                    </span>
                  </div>
                )}

                <nav aria-label="Mobile dashboard navigation" className="flex flex-col gap-1">
                  {SIDEBAR_LINKS.map((link) => {
                    const Icon = link.icon;
                    return (
                      <NavLink
                        key={link.to}
                        to={link.to}
                        onClick={() => setMobileMenuOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                            isActive
                              ? 'bg-brand text-brand-contrast shadow-subtle'
                              : 'text-ink-secondary hover:bg-brand-soft hover:text-ink',
                          )
                        }
                      >
                        <Icon className="h-4 w-4" />
                        {link.label}
                      </NavLink>
                    );
                  })}
                </nav>

                <div className="mt-3 flex flex-col gap-2 border-t border-border pt-4">
                  <Link to="/plan" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="primary" className="w-full">
                      <Plus className="h-4 w-4" />
                      New Trip
                    </Button>
                  </Link>
                  <Button variant="secondary" className="w-full" onClick={() => void handleLogout()}>
                    <LogOut className="h-4 w-4" />
                    Sign out
                  </Button>
                </div>
              </Container>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      <Container className="flex flex-1 flex-col gap-6 py-6 sm:py-8 lg:flex-row lg:gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:w-60 lg:shrink-0">
          <div className="sticky top-24 rounded-[1.5rem] border border-border bg-surface p-3 shadow-subtle">
            {user && (
              <div className="mb-3 border-b border-border px-3 pb-3">
                <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
                <p className="truncate text-xs text-ink-muted">{user.email}</p>
                <span className="mt-2 inline-flex rounded-full bg-accent-soft px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-accent-ink dark:text-gold">
                  {user.planTier} plan
                </span>
              </div>
            )}

            <nav aria-label="Dashboard navigation" className="flex flex-col gap-1">
              {SIDEBAR_LINKS.map((link) => {
                const Icon = link.icon;
                return (
                  <NavLink
                    key={link.to}
                    to={link.to}
                    className={({ isActive }) =>
                      cn(
                        'inline-flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                        isActive
                          ? 'bg-brand text-brand-contrast shadow-subtle'
                          : 'text-ink-secondary hover:bg-brand-soft hover:text-ink',
                      )
                    }
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 flex-1">
          <Outlet />
        </main>
      </Container>
    </div>
  );
}
