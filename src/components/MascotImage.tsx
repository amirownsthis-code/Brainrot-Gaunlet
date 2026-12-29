import { useState } from 'react';
import { Brain, Trophy, Flame } from 'lucide-react';

interface MascotImageProps {
  src: string;
  alt: string;
  variant: 'brain' | 'trophy' | 'toaster';
  className?: string;
}

export function MascotImage({ src, alt, variant, className = '' }: MascotImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    const Icon = variant === 'trophy' ? Trophy : variant === 'toaster' ? Flame : Brain;
    const bgClass =
      variant === 'trophy'
        ? 'bg-amber-100 text-amber-800'
        : variant === 'toaster'
          ? 'bg-rose-100 text-rose-800'
          : 'bg-blue-100 text-blue-800';
    return (
      <div
        className={`flex flex-col items-center justify-center rounded-xl border-2 border-[#111318] p-4 ${bgClass} ${className}`}
        role="img"
        aria-label={alt}
      >
        <Icon className="h-14 w-14 stroke-[2.2]" />
        <span className="mt-2 font-display text-sm font-bold">{variant === 'trophy' ? 'GG' : variant === 'toaster' ? 'Cooked' : 'Brainrot'}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`object-cover ${className}`}
    />
  );
}
