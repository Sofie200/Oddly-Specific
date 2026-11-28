/**
 * Kollektionen i Shopify som styr urvalet "The oddest of the odd" på startsidan.
 */
export const ODDEST_COLLECTION_HANDLE = 'oddest-of-the-odd';

/**
 * Kollektioner som INTE är moments: Shopifys automatiska "Home page"
 * (frontpage) och urvalet "oddest-of-the-odd". Alla andra kollektioner
 * visas som moments.
 */
export const NON_MOMENT_HANDLES = ['frontpage', ODDEST_COLLECTION_HANDLE];

/**
 * @param {{handle: string}} collection
 */
export function isMoment(collection) {
  return !NON_MOMENT_HANDLES.includes(collection.handle);
}

/**
 * Alla moment-kollektioner i samma ordning som på sidan Moments
 * (alfabetiskt på titel). Används för att numrera "Moment 01", "Moment 02" …
 */
export const MOMENT_HANDLES_QUERY = `#graphql
  query MomentHandles($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 50, sortKey: TITLE) {
      nodes {
        handle
      }
    }
  }
`;

/**
 * Ger momentets nummer, t.ex. "01", eller null om kollektionen inte är ett moment.
 * @param {Array<{handle: string}>} collections
 * @param {string} handle
 */
export function momentNumber(collections, handle) {
  const index = collections.filter(isMoment).findIndex((c) => c.handle === handle);
  if (index === -1) return null;
  return String(index + 1).padStart(2, '0');
}
