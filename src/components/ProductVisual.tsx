import React, { useState } from 'react';
import { Droplets } from 'lucide-react';
import { ProductCategory } from '../types';

interface ProductVisualProps {
  src: string;
  alt: string;
  category: ProductCategory;
  sku: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  src,
  alt,
  category,
  sku,
  className = '',
}) => {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-sky-50 p-4 text-center ${className}`}
      >
        <Droplets className="h-8 w-8 text-sky-700/70" />
        <span className="mt-2 text-xs font-medium text-slate-600">{category}</span>
        <span className="mt-0.5 font-mono-tabular text-[11px] text-slate-400">{sku}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`h-full w-full object-cover ${className}`}
      loading="lazy"
    />
  );
};
