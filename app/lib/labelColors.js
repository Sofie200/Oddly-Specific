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
