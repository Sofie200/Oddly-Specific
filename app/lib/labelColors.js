/**
 * Etikettfärgerna i samma ordning som på ljusens etiketter
 * (oliv, terrakotta, ockra, rost, sten). Produkt nr 1 får oliv,
 * nr 2 terrakotta osv. – sedan börjar det om.
 */
export const LABEL_COLORS = [
  'var(--color-olive)',
  'var(--color-terracotta)',
  'var(--color-ochre)',
  'var(--color-rust)',
  'var(--color-stone)',
];

/**
 * @param {number} index
 */
export function labelColor(index = 0) {
  return LABEL_COLORS[index % LABEL_COLORS.length];
}

/**
 * Ljusets nummer (1–25) från SKU:n, t.ex. "OSC-11" → 11.
 * Produkten behöver selectedOrFirstAvailableVariant { sku } i sin fråga.
 * @param {{selectedOrFirstAvailableVariant?: {sku?: string | null} | null}} product
 * @returns {number | null}
 */
export function productNumber(product) {
  const sku = product?.selectedOrFirstAvailableVariant?.sku;
  const match = sku?.match(/(\d+)\s*$/);
  return match ? Number(match[1]) : null;
}

/**
 * Etikettfärgen för en produkt utifrån dess nummer, så att ramen alltid
 * matchar etiketten oavsett i vilken ordning produkterna visas.
 * Saknas nummer används platsen i listan som reserv.
 * @param {Parameters<typeof productNumber>[0]} product
 * @param {number} [fallbackIndex]
 */
export function productLabelColor(product, fallbackIndex = 0) {
  const number = productNumber(product);
  return labelColor(number ? number - 1 : fallbackIndex);
}
