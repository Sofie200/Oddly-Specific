import {Link} from 'react-router';
import {labelColor} from '~/lib/labelColors';
import styles from './MomentCard.module.css';

/**
 * En moment-ruta i etikettfärg. Används på startsidan ("Shop by moment")
 * och på sidan Moments (/collections).
 * @param {{title: string; to: string; index: number}}
 */
export function MomentCard({title, to, index}) {
  return (
    <Link
      className={styles.moment}
      to={to}
      style={{'--label': labelColor(index)}}
      prefetch="intent"
    >
      <span className={styles.number}>
        Moment {String(index + 1).padStart(2, '0')}
      </span>
      <span className={styles.title}>{title}</span>
      <span className={styles.arrow}>
        Explore <span aria-hidden="true">→</span>
      </span>
    </Link>
  );
}

/**
 * Rutnätet som moment-rutorna ligger i.
 * @param {{children: React.ReactNode}}
 */
export function MomentGrid({children}) {
  return <div className={styles.grid}>{children}</div>;
}
