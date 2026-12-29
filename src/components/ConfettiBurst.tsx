import type { CSSProperties } from 'react';

interface ConfettiBurstProps {
  active: boolean;
  count?: number;
}

const COLORS = ['#1D4ED8', '#A3E635', '#F59E0B', '#DC2626', '#111318', '#0EA5E9'];

export function ConfettiBurst({ active, count = 24 }: ConfettiBurstProps) {
  if (!active) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 top-12 z-40 flex justify-center overflow-hidden" aria-hidden="true">
      <div className="relative h-72 w-full max-w-3xl">
        {Array.from({ length: count }).map((_, idx) => {
          const leftPct = 8 + ((idx * 37) % 84);
          const driftX = ((idx % 2 === 0 ? 1 : -1) * (25 + ((idx * 17) % 90)));
          const spinDeg = (idx % 2 === 0 ? 1 : -1) * (280 + ((idx * 53) % 420));
          const duration = 850 + ((idx * 97) % 600);
          const color = COLORS[idx % COLORS.length];
          const isRect = idx % 3 !== 0;

          const style = {
            left: `${leftPct}%`,
            backgroundColor: color,
            width: isRect ? '10px' : '9px',
            height: isRect ? '16px' : '9px',
            borderRadius: isRect ? '2px' : '9999px',
            border: '1.5px solid #111318',
            animationDelay: `${(idx % 6) * 45}ms`,
            '--drift-x': `${driftX}px`,
            '--spin-deg': `${spinDeg}deg`,
            '--fall-dur': `${duration}ms`,
          } as CSSProperties;

          return <span key={idx} className="animate-confetti absolute top-0" style={style} />;
        })}
      </div>
    </div>
  );
}
