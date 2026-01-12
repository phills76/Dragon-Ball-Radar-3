import { DragonBallIcon } from "./dragon-ball-icon";

interface InventoryProps {
  collectedBalls: boolean[];
}

export function Inventory({ collectedBalls }: InventoryProps) {
  return (
    <div className="flex justify-center items-center gap-2 sm:gap-4 p-2 bg-secondary/30 rounded-lg backdrop-blur-sm border border-accent/10">
      {Array.from({ length: 7 }, (_, i) => (
        <DragonBallIcon
          key={i}
          starCount={i + 1}
          isCollected={collectedBalls[i]}
        />
      ))}
    </div>
  );
}
