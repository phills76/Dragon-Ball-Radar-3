import AppHeader from '@/components/app-header';
import CapsuleOS from '@/components/capsule-os';

export default function Home() {
  return (
    <main
      className="relative flex min-h-screen flex-col items-center justify-start p-2 sm:p-4 overflow-hidden"
      style={{
        backgroundImage: `url('https://cdn.jsdelivr.net/gh/phills76/images-dragon-ball-radar2/home-page/dragonball-homepage.png')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <AppHeader race="Terrien" />
      <CapsuleOS />
    </main>
  );
}
