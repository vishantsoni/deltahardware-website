'use client';

import React, { useState } from 'react';
import { Package } from 'lucide-react';

interface HardwareImageProps {
  src: string;
  alt: string;
  className?: string;
  fill?: boolean;
  width?: number;
  height?: number;
  priority?: boolean;
  sizes?: string;
}

export function HardwareImage({
  src,
  alt,
  className = '',
  fill = false,
  width,
  height,
  priority = false,
}: HardwareImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const isBroken = !src || failedSrc === src;

  if (isBroken) {
    return (
      <div
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-light-surface-container to-light-surface-container-high text-light-on-surface-variant p-4 text-center ${
          fill ? 'absolute inset-0' : 'w-full h-full'
        }`}
      >
        <Package className="w-7 h-7 text-light-secondary opacity-70" aria-hidden="true" />
        <span className="font-mono text-mono-sm line-clamp-2 max-w-[18ch]">{alt}</span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      width={fill ? undefined : width ?? 800}
      height={fill ? undefined : height ?? 600}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedSrc(src)}
      className={
        fill
          ? `absolute inset-0 w-full h-full ${className}`
          : className
      }
    />
  );
}
