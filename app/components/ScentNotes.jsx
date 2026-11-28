import styles from './ScentNotes.module.css';

const NOTE_LABELS = [
  {key: 'top', label: 'Top'},
  {key: 'heart', label: 'Heart'},
  {key: 'base', label: 'Base'},
];

/**
 * Doftnoterna Top / Heart / Base i tre kolumner.
 * Produkten behöver fälten top, heart och base i sin GraphQL-fråga
 * (metafälten custom.top_note, custom.heart_note, custom.base_note).
 * Färgen följer omgivande text, så den fungerar på både ljus och mörk bakgrund.
 * @param {{product: {
 *   top?: {value: string} | null;
 *   heart?: {value: string} | null;
 *   base?: {value: string} | null;
 * }}}
 */
export function ScentNotes({product}) {
  const notes = NOTE_LABELS.map(({key, label}) => ({
    label,
    value: product[key]?.value,
  })).filter((note) => note.value);

  if (!notes.length) return null;

  return (
    <dl className={styles.notes}>
      {notes.map((note) => (
        <div key={note.label} className={styles.note}>
          <dt className={styles.label}>{note.label}</dt>
          <dd className={styles.value}>{note.value}</dd>
        </div>
      ))}
    </dl>
  );
}
