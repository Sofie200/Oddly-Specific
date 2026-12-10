import {requireAdmin} from '~/lib/admin';
import {PageTitle} from '~/components/PageTitle';
import styles from '~/styles/AdminDashboard.module.css';

export async function loader({context}) {
  requireAdmin(context);
  return {};
}

/** Platshållare för funktionerna som kommer – byt till länkar när routerna finns */
const TOOLS = [
  {
    id: 'batch',
    title: 'Batch',
    text: 'Ändra pris, lager eller kollektion på flera ljus samtidigt.',
    color: 'var(--color-terracotta)',
  },
  {
    id: 'log',
    title: 'Logg',
    text: 'Allt batch-funktionen gör, med tid och vad som ändrades.',
    color: 'var(--color-ochre)',
  },
];

export default function AdminHome() {
  return (
    // .catalog ger samma luft upptill som butikens sidor (app.css)
    <div className="catalog">
      <PageTitle
        breadcrumb={[{label: 'Admin'}, {label: 'Dashboard'}]}
        subtitle="Behind the counter."
      >
        Dashboard
      </PageTitle>

      <div className={styles.grid}>
        {TOOLS.map((tool) => (
          <div
            key={tool.id}
            className={styles.card}
            style={{'--label': tool.color}}
          >
            <h2 className={styles.title}>{tool.title}</h2>
            <p className={styles.text}>{tool.text}</p>
            <span className={styles.soon}>Kommer snart</span>
          </div>
        ))}
      </div>
    </div>
  );
}
