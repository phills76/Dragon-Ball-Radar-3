import { MainMenu } from './main-menu';

interface AppHeaderProps {
    race: string;
}

export default function AppHeader({ race }: AppHeaderProps) {
    return (
        <header className="fixed top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-4xl z-20">
            <div className="flex items-center justify-between w-full h-16 px-4 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full shadow-2xl">
                {/* Le Titre */}
                <div>
                    <h1 
                        className="font-headline-alt font-black italic text-lg sm:text-xl text-[#AAFFAA]"
                        style={{ filter: 'drop-shadow(0 0 5px #AAFFAA)' }}
                    >
                        DRAGON BALL RADAR
                    </h1>
                    <p className="font-mono text-[7px] tracking-[0.2em] text-white/40 -mt-1">
                        CAPSULE OS • {race.toUpperCase()}
                    </p>
                </div>
                {/* Les Boutons */}
                <div className="flex items-center gap-2">
                    <MainMenu />
                </div>
            </div>
        </header>
    );
}
