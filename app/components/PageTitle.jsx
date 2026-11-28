import {Link} from 'react-router';
import styles from './PageTitle.module.css';

/**
 * Sidrubrik i Fraunces. Valfritt: en brödsmulestig ovanför
 * (t.ex. MOMENTS > 01) och/eller en kort, kursiv underrad.
 * @param {{
 *   breadcrumb?: Crumb[] | null;
 *   subtitle?: string;
 *   compact?: boolean;
 *   children: React.ReactNode;
 * }}
 */
export function PageTitle({breadcrumb, subtitle, compact, children}) {
  return (
    <div className={`${styles.wrap} ${compact ? styles.compact : ''}`}>
      {breadcrumb?.length ? <Breadcrumb items={breadcrumb} /> : null}
      <h1 className={styles.title}>{children}</h1>
      {subtitle ? <p className={styles.subtitle}>{subtitle}</p> : null}
    </div>
  );
}

/**
 * Brödsmulestig, t.ex. PRODUCTS > NO. 11. Länkade led är terrakotta,
 * övriga i textfärgen. Kan också användas fristående (som på produktsidan).
 * @param {{items: Crumb[]; className?: string}}
 */
export function Breadcrumb({items, className = ''}) {
  return (
    <nav aria-label="Breadcrumb" className={className}>
      <ol className={styles.breadcrumb}>
        {items.map((crumb, i) => {
          const isLast = i === items.length - 1;
          return (
            <li key={crumb.label} className={styles.crumb}>
              {crumb.to && !isLast ? (
                <Link to={crumb.to} prefetch="intent" className={styles.crumbLink}>
                  {crumb.label}
                </Link>
              ) : (
                <span aria-current={isLast ? 'page' : undefined}>
                  {crumb.label}
                </span>
              )}
              {!isLast ? (
                <span className={styles.separator} aria-hidden="true">
                  &gt;
                </span>
              ) : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** @typedef {{label: string; to?: string}} Crumb */
