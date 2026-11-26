import styles from './Flame.module.css';

/**
 * Liten låga som fladdrar. Dekorativ, så den döljs för skärmläsare.
 * @param {{className?: string}}
 */
export function Flame({className = ''}) {
  return (
    <svg
      className={`${styles.flame} ${className}`}
      width="12"
      height="18"
      viewBox="0 0 18 30"
      aria-hidden="true"
    >
      <path
        d="M9 1C12 8 17 12 17 20a8 8 0 0 1-16 0C1 13 6 9 9 1Z"
        fill="#E6A04B"
      />
      <path d="M9 12c2 4 4 6 4 9a4 4 0 0 1-8 0c0-3 2-5 4-9Z" fill="#F6E7B8" />
    </svg>
  );
}
