"use client";

import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { cn } from '@/lib/utils';

interface SchoolLogoProps {
  className?: string;
}

export function SchoolLogo({ className }: SchoolLogoProps) {
  const logo = PlaceHolderImages.find(img => img.id === 'school-logo');
  
  if (!logo) return null;

  return (
    <div className={cn("relative overflow-hidden rounded-full border-2 border-primary/20 bg-white p-1", className)}>
      <Image
        src={logo.imageUrl}
        alt={logo.description}
        width={200}
        height={200}
        className="object-contain w-full h-full"
        data-ai-hint={logo.imageHint}
        priority
      />
    </div>
  );
}