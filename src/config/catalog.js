import { MEDIA } from './app.js';

/** Product catalogue config — categories drive icons, colours and filters. */
export const CATEGORIES = [
  { id: 'phones', label: 'Phones', icon: 'phone' },
  { id: 'accessories', label: 'Accessories', icon: 'shield' },
  { id: 'audio', label: 'Audio & power', icon: 'headphones' },
  { id: 'parts', label: 'Repair parts', icon: 'tool' },
];

export const CATEGORY_BY_ID = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c]),
);

export function categoryLabel(id) {
  return CATEGORY_BY_ID[id]?.label ?? 'Other';
}

export function categoryIcon(id) {
  return CATEGORY_BY_ID[id]?.icon ?? 'box';
}

/** Turn any label into a filesystem-safe slug: "APL-13-128" -> "apl-13-128". */
function slug(value) {
  return String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

/**
 * Resolve an item's product photo.
 *  1. `item.image` wins when set — a full URL/path, or a filename inside the
 *     product-image folder.
 *  2. Otherwise fall back to the item's SKU slug, e.g. /products/apl-13-128.jpg.
 * Returns null when the item has neither, so callers can show an icon instead.
 */
export function productImagePath(item) {
  if (!item) return null;
  const explicit = item.image;
  if (explicit) {
    if (/^(https?:)?\/\//.test(explicit) || explicit.startsWith('/')) {
      return explicit;
    }
    return `${MEDIA.productImages}/${explicit}`;
  }
  if (!item.sku) return null;
  return `${MEDIA.productImages}/${slug(item.sku)}.${MEDIA.productImageExt}`;
}

