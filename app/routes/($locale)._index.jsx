import {Await, useLoaderData, Link} from 'react-router';
import {Suspense} from 'react';
import {Image} from '@shopify/hydrogen';
import {ProductItem} from '~/components/ProductItem';
import {MockShopNotice} from '~/components/MockShopNotice';
import {Flame} from '~/components/Flame';
import {labelColor} from '~/lib/labelColors';
import {getForLine} from '~/lib/forLine';
import styles from '~/styles/Home.module.css';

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
 * (frontpage) och "all" filtreras bort.
 * @param {Route.LoaderArgs}
 */
async function loadCriticalData({context}) {
  const [{collections}] = await Promise.all([
    context.storefront.query(MOMENTS_QUERY),
  ]);

  const moments = collections.nodes
    .filter((c) => !['frontpage', 'all'].includes(c.handle))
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

  return {products};
}

export default function Homepage() {
  /** @type {LoaderReturnData} */
  const data = useLoaderData();
  return (
    <div className={styles.home}>
      {data.isShopLinked ? null : <MockShopNotice />}
      <Hero />
      <Moments moments={data.moments} />
      <LabelWall products={data.products} />
      <CandleOfTheWeek products={data.products} />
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
        <p className={styles.kicker}>Scented candles · Est. this semester</p>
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
          Not &ldquo;vanilla&rdquo;. Not &ldquo;fresh linen&rdquo;. Pick the
          situation, we&rsquo;ll handle the smell.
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
/* The label wall                                                      */
/* ------------------------------------------------------------------ */

/**
 * @param {{products: Promise<HomeProductsQuery | null>}}
 */
function LabelWall({products}) {
  return (
    <section className={styles.section} aria-labelledby="label-wall">
      <div className={styles.sectionHead}>
        <h2 id="label-wall" className={styles.sectionTitle}>
          The label wall
        </h2>
        <Link className="nav-link" to="/collections/all">
          View all candles
        </Link>
      </div>
      <Suspense fallback={<p>Lighting the candles…</p>}>
        <Await resolve={products}>
          {(response) => (
            <div className="products-grid">
              {(response?.products.nodes ?? []).map((product, index) => (
                <ProductItem
                  key={product.id}
                  product={product}
                  index={index}
                />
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
 * Plockar första produkten som har en beskrivning.
 * @param {{products: Promise<HomeProductsQuery | null>}}
 */
function CandleOfTheWeek({products}) {
  return (
    <Suspense fallback={null}>
      <Await resolve={products}>
        {(response) => {
          const nodes = response?.products.nodes ?? [];
          const product = nodes.find((p) => p.description) ?? nodes[0];
          if (!product) return null;
          const image = product.featuredImage;
          const forLine = getForLine(product);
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
                {product.description ? (
                  <p className={styles.weeklyDescription}>
                    {product.description}
                  </p>
                ) : null}
                <Link
                  className="pill pill--light"
                  to={`/products/${product.handle}`}
                  prefetch="intent"
                >
                  <Flame />
                  Light it up
                </Link>
              </div>
            </section>
          );
        }}
      </Await>
    </Suspense>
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

const HOME_PRODUCTS_QUERY = `#graphql
  fragment HomeProduct on Product {
    id
    title
    handle
    tags
    description(truncateAt: 260)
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
  }
  query HomeProducts($country: CountryCode, $language: LanguageCode)
    @inContext(country: $country, language: $language) {
    products(first: 8, sortKey: CREATED_AT) {
      nodes {
        ...HomeProduct
      }
    }
  }
`;

/** @typedef {import('./+types/_index').Route} Route */
/** @typedef {import('storefrontapi.generated').MomentCollectionFragment} MomentCollectionFragment */
/** @typedef {import('storefrontapi.generated').HomeProductFragment} HomeProduct */
/** @typedef {import('storefrontapi.generated').HomeProductsQuery} HomeProductsQuery */
/** @typedef {ReturnType<typeof useLoaderData<typeof loader>>} LoaderReturnData */
