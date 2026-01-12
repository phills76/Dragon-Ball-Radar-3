import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Star } from 'lucide-react';
import Link from 'next/link';

const wishes = [
  {
    title: 'Force Accrue',
    description: 'Augmente votre rayon de collecte de 10 mètres.',
  },
  {
    title: 'Radar Amélioré',
    description: "Réduit le temps de recharge du scan de 20%.",
  },
  {
    title: 'Téléportation',
    description: 'Vous téléporte instantanément à l\'emplacement d\'une Dragon Ball (usage unique).',
  },
  {
    title: 'Richesse',
    description:
      'Vous accorde une grande quantité de Zeni (monnaie du jeu, à venir).',
  },
  {
    title: 'Immortalité',
    description: 'Vous rend invulnérable aux obstacles (fonctionnalité à venir).',
  },
];

export default function WishesPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-grid-zinc-200/20 dark:bg-grid-zinc-800/20">
      <div className="absolute top-4 left-4">
        <Link href="/" passHref>
          <Button variant="outline">Retour au Radar</Button>
        </Link>
      </div>
      <Card className="w-full max-w-2xl bg-background/80 backdrop-blur-sm border-primary/30">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline text-primary">
            Liste des Vœux
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {wishes.map((wish, index) => (
            <div
              key={index}
              className="flex items-start gap-4 rounded-lg border border-accent/20 bg-secondary/30 p-4"
            >
              <Star className="mt-1 h-5 w-5 text-primary" />
              <div>
                <h3 className="font-semibold text-foreground">{wish.title}</h3>
                <p className="text-sm text-muted-foreground">
                  {wish.description}
                </p>
              </div>
            </div>
          ))}
           <p className="text-center text-xs text-muted-foreground pt-4">
            La fonctionnalité de vœux sera implémentée dans une future mise à jour.
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
