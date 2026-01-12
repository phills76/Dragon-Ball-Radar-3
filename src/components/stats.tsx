import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface StatsProps {
  race: string;
  collectRadius: number;
}

export function Stats({ race, collectRadius }: StatsProps) {
  return (
    <Card className="bg-secondary/30 backdrop-blur-sm border-accent/20 w-full max-w-xs">
      <CardHeader className="p-4">
        <CardTitle className="text-accent text-lg font-headline text-center">Player Stats</CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-foreground text-sm p-4 pt-0 text-center">
        <p><strong className="font-medium text-accent/80">Race:</strong> {race}</p>
        <p><strong className="font-medium text-accent/80">Collect Radius:</strong> {collectRadius}m</p>
      </CardContent>
    </Card>
  );
}
