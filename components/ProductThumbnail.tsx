import { useEffect,useState } from 'react';
import { HERO_PHOTO,getProductAlt,getProductPhoto,productMask } from '../lib/images';
import type { Product } from '../lib/types';
export default function ProductThumbnail({
  product,
  shape,
  colorHex,
  alt,
  priority = false,
  className = 'w-full h-48'
}: { product?: Product; shape?: string; colorHex?: string; alt?: string; priority?: boolean; className?: string }) {
  const initialSrc = getProductPhoto(product || shape);
  const [imgSrc, setImgSrc] = useState(initialSrc);
  const mask = product && productMask(product);
  const label = alt || getProductAlt(product || shape);

  useEffect(() => {
    setImgSrc(getProductPhoto(product || shape));
  }, [product, shape]);

  return (
    <div className={`relative overflow-hidden bg-[#E8E1D7] ${className}`}>
      <img
        src={imgSrc}
        alt={label}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onError={() => {
          if (imgSrc !== HERO_PHOTO) {
            setImgSrc(HERO_PHOTO);
          }
        }}
        className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
      />
      {colorHex && mask && imgSrc === initialSrc && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 mix-blend-color opacity-65 transition-colors duration-300"
          style={{ backgroundColor: colorHex, maskImage: `url("${mask}")`, maskSize: 'cover', maskPosition: 'center' }}
        />
      )}
    </div>
  );
};

