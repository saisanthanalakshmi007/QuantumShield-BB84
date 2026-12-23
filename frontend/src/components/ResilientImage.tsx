import { useState } from 'react';
import { Atom } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  fallbackLabel: string;
  className?: string;
}

export function ResilientImage({ src, alt, fallbackLabel, className = '' }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-3 bg-gradient-to-br from-[#0D1424] via-[#121D35] to-[#17122B] text-slate-400 p-6 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Atom className="w-8 h-8 text-cyan-400/70" />
        <span className="text-xs font-medium text-slate-300 text-center">{fallbackLabel}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
