'use client';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { Menu, Star, BookOpen } from 'lucide-react';
import Link from 'next/link';

export function MainMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon">
          <Menu className="h-6 w-6" />
          <span className="sr-only">Ouvrir le menu</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Menu</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <Link href="/wishes" passHref>
          <DropdownMenuItem>
            <Star className="mr-2 h-4 w-4" />
            <span>Voeux</span>
          </DropdownMenuItem>
        </Link>
        <Link href="/rules" passHref>
          <DropdownMenuItem>
            <BookOpen className="mr-2 h-4 w-4" />
            <span>Fonctionnement du jeu</span>
          </DropdownMenuItem>
        </Link>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
