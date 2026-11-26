/**
 * Raden "For: ..." på produktkorten hämtas från en tagg i Shopify
 * som börjar med "for:", t.ex. taggen "for: Sunday dread".
 * Har produkten ingen sådan tagg visas ingen rad.
 * @param {{tags?: string[] | null}} product
 * @returns {string | null}
 */
export function getForLine(product) {
  const tag = product.tags?.find((t) => t.toLowerCase().startsWith('for:'));
  if (!tag) return null;
  const text = tag.slice(4).trim();
  return text || null;
}
