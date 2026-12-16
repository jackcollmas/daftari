import { useState } from 'react';
import Icon from './Icon.jsx';
import { categoryIcon, productImagePath } from '../../config/catalog.js';

/**
 * A product photo that degrades to the category icon.
 * Drop real photos in /public/products named after each item's SKU
 * (e.g. /public/products/apl-13-128.jpg). Until a file exists — or if it
 * fails to load — the tinted category icon shows instead, so nothing breaks.
 */
export default function ProductImage({ item, iconSize = 18, className = '' }) {
  const src = productImagePath(item);
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return <Icon name={categoryIcon(item?.category)} size={iconSize} />;
  }

  return (
    <img
      className={`product-image ${className}`.trim()}
      src={src}
      alt={item?.name ?? ''}
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}
