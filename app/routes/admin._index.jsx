import {requireAdmin} from '~/lib/admin';
import {PageTitle} from '~/components/PageTitle';
import { Link, useLoaderData } from 'react-router';
import { getShopStatus } from '~/lib/shopifyAdmin.server';
import styles from '~/styles/AdminDashboard.module.css';

export async function loader({ context }) {
  
  requireAdmin(context);
  

  try {
    const shop = await getShopStatus(context.env);
    return { status: `Connected to ${shop.name} - ${shop.productCount} products` };
  } catch (error) {
    return { status: `Error: ${error.message}` };
  }
}

/** Platshållare för funktionerna som kommer – byt till länkar när routerna finns */
const TOOLS = [
  {
    id: 'batch',
    title: 'Manage collections (moments)',
    text: 'Manage collections by adding/removing product tags in batches.',
    color: 'var(--color-terracotta)',
    linkname: 'Manage collections',
    linkurl: '/admin/collections'
  },
  {
    id: 'log',
    title: 'Log',
    text: 'View all actions executed by the Manage collections functionality.',
    color: 'var(--color-ochre)',
    linkname: 'View log',
    linkurl: '/admin/log'
  },
];

export default function AdminHome() {
  const { status } = useLoaderData();

  return (
    // .catalog ger samma luft upptill som butikens sidor (app.css)
    <div className="catalog">
      <PageTitle
        breadcrumb={[{label: 'Admin'}, {label: 'Dashboard'}]}
        subtitle="Behind the counter."
      >
        Dashboard
      </PageTitle>

      <p>{status}<br /><br /></p>

      <div className={styles.grid}>
        {TOOLS.map((tool) => (
          <div
            key={tool.id}
            className={styles.card}
            style={{'--label': tool.color}}
          >
            <h2 className={styles.title}>{tool.title}</h2>
            <p className={styles.text}>{tool.text}</p>
            <Link className={styles.arrow} to={tool.linkurl}>
              {tool.linkname} <span aria-hidden="true">→</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
