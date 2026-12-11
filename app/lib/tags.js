/**
 * Har produkten taggen? Jämför utan hänsyn till stor/liten bokstav,
 * precis som Shopify gör ("Cozy" och "cozy" räknas som samma tagg).
 */
export function hasTag(product, tag) {
    const wanted = tag.toLowerCase();
    return product.tags.some((t) => t.toLowerCase() === wanted);
}