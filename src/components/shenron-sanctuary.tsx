import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from 'next/image';
import { PlaceHolderImages } from "@/lib/placeholder-images";

interface ShenronSanctuaryProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ShenronSanctuary({ isOpen, onClose }: ShenronSanctuaryProps) {
  const shenronImage = PlaceHolderImages.find(img => img.id === 'shenron');

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-gray-900/80 backdrop-blur-md border-primary text-white max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-3xl font-headline text-primary text-center">Shenron has been summoned!</DialogTitle>
          <DialogDescription className="text-center text-gray-300 pt-2">
            You have collected all 7 Dragon Balls. The eternal dragon awaits your wish.
          </DialogDescription>
        </DialogHeader>
        <div className="flex justify-center my-4">
          <Image
            src={shenronImage?.imageUrl || "https://picsum.photos/seed/shenron/800/600"}
            alt="Shenron, the Eternal Dragon"
            width={400}
            height={300}
            className="rounded-lg shadow-lg shadow-primary/20"
            data-ai-hint={shenronImage?.imageHint || "dragon mystical"}
          />
        </div>
        <p className="text-center text-lg mt-4">The journey continues... Make your wish to grow stronger.</p>
        <p className="text-center text-sm text-muted-foreground mt-2">(Wish implementation is part of a future update.)</p>
        <DialogFooter className="sm:justify-center mt-6">
            <Button onClick={onClose}>Begin the Hunt Anew</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
