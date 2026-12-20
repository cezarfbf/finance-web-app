import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { BottomNav } from "./BottomNav";

export function AppLayout() {
  return (
    <div className="flex h-[100dvh] w-screen overflow-hidden bg-[var(--color-bg)] text-[var(--color-text)]">
      {/* Opaque strip behind the iPhone status bar (translucent in standalone mode). */}
      <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-40 h-[env(safe-area-inset-top)] bg-[var(--color-bg)]" />
      <Sidebar />
      <main className="min-w-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="mx-auto w-full max-w-[1180px] px-4 pb-[calc(6rem+env(safe-area-inset-bottom))] pt-[calc(1.25rem+env(safe-area-inset-top))] md:px-10 md:pb-14 md:pt-8">
          <Header />
          <Outlet />
        </div>
      </main>
      <BottomNav />
    </div>
  );
}
