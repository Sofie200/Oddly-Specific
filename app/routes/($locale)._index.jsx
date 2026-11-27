import {Await, useLoaderData, Link} from 'react-router';
import {Suspense, useEffect, useRef, useState} from 'react';
import {Image} from '@shopify/hydrogen';
import {ProductItem} from '~/components/ProductItem';
import {MockShopNotice} from '~/components/MockShopNotice';
import {Flame} from '~/components/Flame';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import {labelColor} from '~/lib/labelColors';
import {getForLine} from '~/lib/forLine';
import styles from '~/styles/Home.module.css';

/**
 * Kollektionen i Shopify som styr urvalet "The oddest of the odd".
 * Skapa en kollektion med just det här handle:t och lägg i de ljus ni vill visa.
 */
const ODDEST_COLLECTION_HANDLE = 'oddest-of-the-odd';

/**
 * Taggen som väljer veckans ljus. Sätt den på ett ljus i Shopify-admin.
 */
const WEEKLY_TAG = 'weekly';

/**
 * Doftnoterna hämtas från metafälten custom.top_note, custom.heart_note
 * och custom.base_note på produkten.
 */
const NOTE_LABELS = [
  {key: 'top', label: 'Top'},
  {key: 'heart', label: 'Heart'},
  {key: 'base', label: 'Base'},
];

/**
 * Visas under "Shop by moment" om butiken inte har några collections än.
 */
const FALLBACK_MOMENTS = [
  {id: 'm1', title: 'Sunday dread', handle: null},
  {id: 'm2', title: 'Pretending to work', handle: null},
  {id: 'm3', title: 'Got the apartment to yourself', handle: null},
  {id: 'm4', title: 'Small wins, big deal', handle: null},
];

/**
 * @type {Route.MetaFunction}
 */
export const meta = () => {
  return [{title: 'Oddly Specific Candle Co.'}];
};

/**
 * Hämta inte om startsidans data när något läggs i varukorgen –
 * varukorgen uppdateras ändå via root-loadern. Annars laddas sektionerna
 * om och blinkar till vid varje "Add to cart".
 * @type {Route.ShouldRevalidateFunction}
 */
export function shouldRevalidate({formAction, defaultShouldRevalidate}) {
  if (formAction && formAction.endsWith('/cart')) return false;
  return defaultShouldRevalidate;
}

/**
 * @param {Route.LoaderArgs} args
 */
export async function loader(args) {
  // Start fetching non-critical data without blocking time to first byte
  const deferredData = loadDeferredData(args);

  // Await the critical data required to render initial state of the page
  const criticalData = await loadCriticalData(args);

  return {...deferredData, ...criticalData};
}

/**
 * Collections = "moments". Shopifys automatiska "Home page"-collection
 * (frontpage), "all" och urvalet "oddest-of-the-odd" filtreras bort.
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context}) {
  const [{collections}] = await Promise.all([
    context.storefront.query(MOMENTS_QUERY),
  ]);

  const moments = collections.nodes
    .filter(
      (c) => !['frontpage', 'all', ODDEST_COLLECTION_HANDLE].includes(c.handle),
    )
    .slice(0, 4);

  return {
    isShopLinked: Boolean(context.env.PUBLIC_STORE_DOMAIN),
    moments,
  };
}

/**
 * @param {Route.LoaderArgs}
 */
function loadDeferredData({context}) {
  const products = context.storefront
    .query(HOME_PRODUCTS_QUERY)
    .catch((error) => {
      // Log query errors, but don't throw them so the page can still render
      console.error(error);
      return null;
    });

  const oddest = context.storefront
    .query(ODDEST_QUERY, {variables: {handle: ODDEST_COLLECTION_HANDLE}})
    .catch((error) => {
      console.error(error);
      return null;
    });

  const weekly = context.storefront
    .query(WEEKLY_QUERY, {variables: {query: `tag:${WEEKLY_TAG}`}})
    .catch((error) => {
      console.error(error);
      return null;
    });

  // Slå ihop svaren här i loadern i stället för i komponenterna. Ett
  // Promise.all i JSX skapar ett nytt promise vid varje rendering, vilket
  // får <Await> att börja om och montera om sektionen (och knappen i den).
  const oddestProducts = Promise.all([oddest, products]).then(
    ([oddestResponse, productsResponse]) => {
      const curated = oddestResponse?.collection?.products.nodes ?? [];
      return curated.length ? curated : (productsResponse?.products.nodes ?? []);
    },
  );

  const weeklyProduct = Promise.all([weekly, products]).then(
    ([weeklyResponse, productsResponse]) => {
      const nodes = productsResponse?.products.nodes ?? [];
      return (
        weeklyResponse?.products.nodes[0] ??
        nodes.find((p) => p.description) ??
        nodes[0] ??
        null
      );
    },
  );

  return {oddestProducts, weeklyProduct};
}

export default function Homepage() {
  /** @type {LoaderReturnData} */
  const data = useLoaderData();
  return (
    <div className={styles.home}>
      {data.isShopLinked ? null : <MockShopNotice />}
      <Hero />
      <Moments moments={data.moments} />
      <OddestOfTheOdd products={data.oddestProducts} />
      <CandleOfTheWeek product={data.weeklyProduct} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero                                                                */
/* ------------------------------------------------------------------ */

function Hero() {
  return (
    <section className={styles.hero}>
      <div className={styles.heroText}>
        <p className={styles.kicker}>Scented candles · Est. 2026</p>
        <h1 className={styles.heroTitle}>
          Candles for moments nobody else makes candles{' '}
          <span className={styles.nowrap}>
            for 
            <Flame className={styles.heroFlame} />
          </span>
        </h1>
        <div className={styles.heroButtons}>
          <Link className="pill" to="/collections/all">
            Find your oddly specific candle
          </Link>
          <a className="pill pill--outline" href="#moments">
            Shop by moment
          </a>
        </div>
      </div>

    </section>
  );
}

/* ------------------------------------------------------------------ */
/* Shop by moment                                                      */
/* ------------------------------------------------------------------ */

/**
 * @param {{moments: MomentCollectionFragment[]}}
 */
function Moments({moments}) {
  const list = moments.length ? moments : FALLBACK_MOMENTS;
  return (
    <section id="moments" className={styles.section}>
      <div className={styles.sectionHead}>
        <h2 className={styles.sectionTitle}>Shop by moment</h2>
        <p className={styles.sectionIntro}>
          Not &ldquo;vanilla&rdquo; or &ldquo;fresh linen&rdquo;.
          <br />
          Pick an Oddly Specific smell for each occasion.
        </p>
      </div>
      <div className={styles.moments}>
        {list.map((moment, i) => (
          <Link
            key={moment.id}
            className={styles.moment}
            to={
              moment.handle
                ? `/collections/${moment.handle}`
                : '/collections/all'
            }
            style={{'--label': labelColor(i)}}
            prefetch="intent"
          >
            <span className={styles.momentNumber}>
              Moment {String(i + 1).padStart(2, '0')}
            </span>
            <span className={styles.momentTitle}>{moment.title}</span>
            <span className={styles.momentArrow}>
              Explore <span aria-hidden="true">→</span>
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The oddest of the odd                                               */
/* ------------------------------------------------------------------ */

/**
 * Urval av de mest udda dofterna, hämtat från kollektionen
 * ODDEST_COLLECTION_HANDLE. Finns inte kollektionen än visas de senaste
 * ljusen i stället, så sektionen aldrig blir tom.
 * @param {{products: Promise<HomeProduct[]>}}
 */
function OddestOfTheOdd({products}) {
  return (
    <section className={styles.section} aria-labelledby="oddest">
      <div className={styles.sectionHead}>
        <h2 id="oddest" className={styles.sectionTitle}>
          The oddest of the odd
        </h2>
        <Link className="nav-link" to="/collections/all">
          View all candles
        </Link>
      </div>
      <Suspense fallback={<p>Lighting the candles…</p>}>
        <Await resolve={products}>
          {(list) => (
            <div className="products-grid">
              {list.map((product, index) => (
                <ProductItem key={product.id} product={product} index={index} />
              ))}
            </div>
          )}
        </Await>
      </Suspense>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* The oddly specific one of the week                                  */
/* ------------------------------------------------------------------ */

/**
 * Visar ljuset som har taggen WEEKLY_TAG. Finns inget sådant visas
 * första ljuset med en beskrivning bland de senaste.
 * @param {{product: Promise<WeeklyProduct | HomeProduct | null>}}
 */
function CandleOfTheWeek({product: productPromise}) {
  return (
    <Suspense fallback={null}>
      <Await resolve={productPromise}>
        {(product) => {
          if (!product) return null;
          const image = product.featuredImage;
          const forLine = getForLine(product);
          const notes = NOTE_LABELS.map(({key, label}) => ({
            label,
            value: product[key]?.value,
          })).filter((note) => note.value);
          return (
            <section className={styles.weekly}>
              <div className={styles.weeklyImage}>
                {image ? (
                  <Image
                    data={image}
                    alt={image.altText || product.title}
                    aspectRatio="1/1"
                    sizes="(min-width: 45em) 360px, 80vw"
                  />
                ) : null}
              </div>
              <div className={styles.weeklyText}>
                <p className={styles.weeklyKicker}>
                  The oddly specific one of the week
                </p>
                <h2 className={styles.weeklyTitle}>{product.title}</h2>
                {forLine ? (
                  <p className={styles.weeklyFor}>For: {forLine}</p>
                ) : null}
                {product.descriptionHtml ? (
                  <div
                    className={styles.weeklyDescription}
                    // Beskrivningen som HTML från Shopify, så att stycken
                    // och radbrytningar från admin syns
                    dangerouslySetInnerHTML={{__html: product.descriptionHtml}}
                  />
                ) : null}
                {notes.length ? (
                  <dl className={styles.notes}>
                    {notes.map((note) => (
                      <div key={note.label} className={styles.note}>
                        <dt className={styles.noteLabel}>{note.label}</dt>
                        <dd className={styles.noteValue}>{note.value}</dd>
                      </div>
                    ))}
                  </dl>
                ) : null}
                <WeeklyAddToCart
                  variant={product.selectedOrFirstAvailableVariant}
                />
              </div>
            </section>
          );
        }}
      </Await>
    </Suspense>
  );
}

/**
 * Egen komponent så att useAside kan användas (hooks får inte anropas
 * inuti Await:s render-funktion).
 * Effekt: vid hover rullar texten upp och byts mot "Yes, this one →".
 * Vid klick ritas en bock och "Added to cart" visas innan varukorgen öppnas.
 * @param {{variant: HomeProduct['selectedOrFirstAvailableVariant']}}
 */
function WeeklyAddToCart({variant}) {
  const {open} = useAside();
  const [added, setAdded] = useState(false);
  const timers = useRef([]);
  const available = Boolean(variant?.availableForSale);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach(clearTimeout);
  }, []);

  function handleClick() {
    setAdded(true);
    timers.current.push(
      setTimeout(() => open('cart'), 700),
      setTimeout(() => setAdded(false), 2000),
    );
  }

  return (
    <AddToCartButton
      className={`${styles.cartButton} ${added ? styles.cartButtonAdded : ''}`}
      disabled={!available}
      onClick={handleClick}
      lines={
        variant
          ? [{merchandiseId: variant.id, quantity: 1, selectedVariant: variant}]
          : []
      }
    >
      {!available ? (
        'Sold out'
      ) : added ? (
        <span key="added" className={styles.cartAdded}>
          <svg
            className={styles.check}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M4 12.5l5 5L20 6.5" />
          </svg>
          Added to cart
        </span>
      ) : (
        <span className={styles.roll}>
          <span className={styles.rollFront}>Add to cart</span>
          <span className={styles.rollBack} aria-hidden="true">
            Yes, this one →
          </span>
        </span>
      )}
    </AddToCartButton>
  );
}

/* ------------------------------------------------------------------ */
/* Queries                                                             */
/* ------------------------------------------------------------------ */

const MOMENTS_QUERY = `#graphql
  fragment MomentCollection on Collection {
    id
    title
    handle
  }
  query MomentCollections($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    collections(first: 8, sortKey: TITLE) {
      nodes {
        ...MomentCollection
      }
    }
  }
`;

const HOME_PRODUCT_FRAGMENT = `#graphql
  fragment HomeProduct on Product {
    id
    title
    handle
    tags
    description(truncateAt: 260)
    descriptionHtml
    priceRange {
      minVariantPrice {
        amount
        currencyCode
      }
    }
    featuredImage {
      id
      url
      altText
      width
      height
    }
    selectedOrFirstAvailableVariant {
      id
      availableForSale
      title
      price {
        amount
        currencyCode
      }
      image {
        id
        url
        altText
        width
        height
      }
      selectedOptions {
        name
        value
      }
      product {
        title
        handle
      }
    }
  }
`;

const ODDEST_QUERY = `#graphql
  query Oddest(
    $handle: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    collection(handle: $handle) {
      id
      products(first: 8) {
        nodes {
          ...HomeProduct
        }
      }
    }
  }
  ${HOME_PRODUCT_FRAGMENT}
`;

const WEEKLY_QUERY = `#graphql
  query Weekly(
    $query: String!
    $country: CountryCode
    $language: LanguageCode
  ) @inContext(country: $country, language: $language) {
    products(first: 1, query: $query) {
      nodes {
        ...HomeProduct
        top: metafield(namespace: "custom", key: "top_note") {
          value
        }
        heart: metafield(namespace: "custom", key: "heart_note") {
          value
        }
        base: metafield(namespace: "custom", key: "base_note") {
          value
        }
      }
    }
  }
  ${HOME_PRODUCT_FRAGMENT}
`;

const HOME_PRODUCTS_QUERY = `#graphql
  query HomeProducts($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 8, sortKey: CREATED_AT) {
      nodes {
        ...HomeProduct
      }
    }
  }
  ${HOME_PRODUCT_FRAGMENT}
`;

/** @typedef {import('./+types/_index').Route} Route */
/** @typedef {import('storefrontapi.generated').MomentCollectionFragment} MomentCollectionFragment */
/** @typedef {import('storefrontapi.generated').HomeProductFragment} HomeProduct */
/** @typedef {import('storefrontapi.generated').WeeklyQuery['products']['nodes'][number]} WeeklyProduct */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
