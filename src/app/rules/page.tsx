import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';

export default function RulesPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 bg-grid-zinc-200/20 dark:bg-grid-zinc-800/20">
       <div className="absolute top-4 left-4">
        <Link href="/" passHref>
          <Button variant="outline">Retour au Radar</Button>
        </Link>
      </div>
      <Card className="w-full max-w-3xl bg-background/80 backdrop-blur-sm border-accent/30">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-headline text-primary">Fonctionnement du Jeu</CardTitle>
          <CardDescription>Comment devenir le maître des Dragon Balls</CardDescription>
        </CardHeader>
        <CardContent className="prose prose-invert max-w-none text-foreground prose-headings:text-accent prose-strong:text-primary">
          <ol className="space-y-4">
            <li>
              <strong>Scanner la zone :</strong> Utilisez le bouton SCAN sur le radar pour disperser 7 Dragon Balls dans la portée satellite que vous avez sélectionnée. Plus la portée est grande, plus le défi est relevé !
            </li>
            <li>
              <strong>Explorer :</strong> Le radar principal vous donnera une idée générale de la direction des Dragon Balls. Pour une vue précise, zoomez au maximum (niveau 5) pour activer la vision tactique (la carte).
            </li>
            <li>
              <strong>Se déplacer :</strong> Vous devez vous déplacer physiquement dans le monde réel. Votre position est suivie par GPS et représentée sur la carte.
            </li>
            <li>
              <strong>Collecter :</strong> Lorsque vous entrez dans le rayon de collecte (indiqué dans vos statistiques de joueur) d'une Dragon Ball, elle est automatiquement ajoutée à votre inventaire.
            </li>
            <li>
              <strong>Invoquer Shenron :</strong> Une fois les 7 Dragon Balls collectées, le bouton "Appeler Shenron" apparaîtra. Cliquez dessus pour l'invoquer et faire un vœu.
            </li>
            <li>
              <strong>Faire un vœu :</strong> Choisissez un vœu parmi la liste pour obtenir des améliorations. Après votre vœu, les Dragon Balls se dispersent à nouveau, et la chasse recommence !
            </li>
          </ol>
        </CardContent>
      </Card>
    </main>
  );
}
