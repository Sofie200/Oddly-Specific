import {Link} from 'react-router';
import {Image, Money} from '@shopify/hydrogen';
import {useVariantUrl} from '~/lib/variants';
import {labelColor} from '~/lib/labelColors';
import {getForLine} from '~/lib/forLine';
import styles from './ProductItem.module.css';

/**
 * Produktkort i "etikettväggen". Kortets ram får etikettfärgen
 * utifrån produktens plats i listan (index).
 * "For: ..." visas om produkten har en tagg som börjar med "for:".
 * @param {{
 *   product:
 *     | CollectionItemFragment
 *     | ProductItemFragment
 *     | RecommendedProductFragment;
 *   loading?: 'eager' | 'lazy';
 *   index?: number;
 * }}
 */
export function ProductItem({product, loading, index = 0}) {
  const variantUrl = useVariantUrl(product.handle);
  const image = product.featuredImage;
  const forLine = getForLine(product);
  return (
    <Link
      className={styles.card}
      key={product.id}
      prefetch="intent"
      to={variantUrl}
      style={{'--label': labelColor(index)}}
    >
      <div className={styles.frame}>
        <div className={styles.imageWrap}>
          {image && (
            <Image
              className={styles.image}
              alt={image.altText || product.title}
              aspectRatio="1/1"
              data={image}
              loading={loading}
              sizes="(min-width: 64em) 300px, (min-width: 45em) 33vw, 50vw"
            />
          )}
        </div>
      </div>
      {forLine ? <span className={styles.for}>For: {forLine}</span> : null}
      <h4 className={styles.title}>{product.title}</h4>
      <small className={styles.price}>
        <Money data={product.priceRange.minVariantPrice} />
      </small>
    </Link>
  );
}

/** @typedef {import('storefrontapi.generated').ProductItemFragment} ProductItemFragment */
/** @typedef {import('storefrontapi.generated').CollectionItemFragment} CollectionItemFragment */
/** @typedef {import('storefrontapi.generated').RecommendedProductFragment} RecommendedProductFragment */
