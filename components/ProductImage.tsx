'use client';

import { useState } from 'react';
import { ShoppingCart } from 'lucide-react';

interface ProductImageProps {
  src: string | null | undefined;
  alt: string;
}

export function ProductImage({ src, alt }: ProductImageProps) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div className="absolute inset-0 flex items-center justify-center text-slate-600">
        <div className="text-center">
          <ShoppingCart className="w-12 h-12 mx-auto mb-2 opacity-20" />
          <span className="text-sm">No Image</span>
        </div>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className="w-full h-full object-contain p-8"
      onError={() => setHasError(true)}
    />
  );
}
