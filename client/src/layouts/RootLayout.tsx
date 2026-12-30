import { Outlet } from 'react-router-dom';
import { AppFooter, AppHeader } from '@/components/navigation';

export function RootLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-canvas text-ink">
      <AppHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <AppFooter />
    </div>
  );
}
