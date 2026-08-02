import { Outlet } from 'react-router-dom';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopNav } from '@/components/layout/TopNav';
import { ClientSelector } from '@/components/layout/ClientSelector';
import { ShopSelector } from '@/components/layout/ShopSelector';

export function AppLayout() {
  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex flex-1 flex-col overflow-hidden">
        <TopNav />
        <ClientSelector />
        <ShopSelector />
        <main className="flex-1 overflow-y-auto bg-(--bg-surface-2) p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
