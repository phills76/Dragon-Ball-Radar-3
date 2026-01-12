import AppHeader from '@/components/app-header';
import CapsuleOS from '@/components/capsule-os';

export default function Home() {
  return (
    <main className="relative flex min-h-screen flex-col items-center justify-center p-2 sm:p-4 bg-grid-zinc-200/20 dark:bg-grid-zinc-800/20 overflow-hidden">
      <AppHeader race="Terrien" />
      <CapsuleOS />
    </main>
  );
}
