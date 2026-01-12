import { cn } from "@/lib/utils";

interface DragonBallIconProps {
  starCount: number;
  isCollected?: boolean;
  className?: string;
}

const Star = ({ x, y }: { x: string; y: string }) => (
  <svg x={x} y={y} width="20%" height="20%" viewBox="0 0 100 100" fill="#E53935">
    <polygon points="50,0 61,35 98,35 68,57 79,91 50,70 21,91 32,57 2,35 39,35" />
  </svg>
);

export function DragonBallIcon({ starCount, isCollected = false, className }: DragonBallIconProps) {
  const positions = [
    [{ x: '40%', y: '40%' }],
    [{ x: '25%', y: '25%' }, { x: '55%', y: '55%' }],
    [{ x: '20%', y: '55%' }, { x: '40%', y: '20%' }, { x: '60%', y: '55%' }],
    [{ x: '25%', y: '25%' }, { x: '55%', y: '25%' }, { x: '25%', y: '55%' }, { x: '55%', y: '55%' }],
    [{ x: '20%', y: '20%' }, { x: '60%', y: '20%' }, { x: '40%', y: '40%' }, { x: '20%', y: '60%' }, { x: '60%', y: '60%' }],
    [{ x: '20%', y: '25%' }, { x: '40%', y: '25%' }, { x: '60%', y: '25%' }, { x: '20%', y: '55%' }, { x: '40%', y: '55%' }, { x: '60%', y: '55%' }],
    [{ x: '40%', y: '10%' }, { x: '20%', y: '30%' }, { x: '60%', y: '30%' }, { x: '40%', y: '45%' }, { x: '20%', y: '60%' }, { x: '60%', y: '60%' }, { x: '40%', y: '75%' }],
  ];

  const stars = starCount > 0 && starCount <= 7
    ? positions[starCount - 1].map((pos, i) => <Star key={i} x={pos.x} y={pos.y} />)
    : [];

  return (
    <div className={cn("relative aspect-square w-10 h-10 transition-all duration-500", className, !isCollected && "grayscale opacity-50")}>
      <svg viewBox="0 0 100 100" className="w-full h-full">
        <defs>
          <radialGradient id="grad1" cx="30%" cy="30%" r="70%" fx="30%" fy="30%">
            <stop offset="0%" style={{ stopColor: "hsl(45, 100%, 75%)", stopOpacity: 1 }} />
            <stop offset="100%" style={{ stopColor: "hsl(28, 100%, 50%)", stopOpacity: 1 }} />
          </radialGradient>
        </defs>
        <circle cx="50" cy="50" r="48" fill="url(#grad1)" stroke="#A04000" strokeWidth="4" />
        {stars}
      </svg>
    </div>
  );
}
