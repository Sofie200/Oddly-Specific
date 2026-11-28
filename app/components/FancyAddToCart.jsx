import {useEffect, useRef, useState} from 'react';
import {AddToCartButton} from '~/components/AddToCartButton';
import {useAside} from '~/components/Aside';
import styles from './FancyAddToCart.module.css';

/**
 * Add to cart-knapp med effekt:
 * - hover: texten rullar upp och byts mot "Yes, this one →"
 * - klick: knappen studsar, en bock ritas och "Added to cart" visas,
 *   sedan öppnas varukorgen.
 * tone="light" passar på mörk bakgrund, tone="dark" på ljus.
 * @param {{
 *   variant: {id: string; availableForSale: boolean} | null | undefined;
 *   tone?: 'light' | 'dark';
 * }}
 */
export function FancyAddToCart({variant, tone = 'dark'}) {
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

  const className = [
    styles.button,
    tone === 'light' ? styles.light : styles.dark,
    added ? styles.added : '',
  ].join(' ');

  return (
    <AddToCartButton
      className={className}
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
        <span key="added" className={styles.addedLabel}>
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
