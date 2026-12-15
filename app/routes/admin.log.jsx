import { useLoaderData } from 'react-router';
import { requireAdmin } from '~/lib/admin';
import { PageTitle } from '~/components/PageTitle';
import { getLogEntries } from '~/lib/shopifyAdmin.server';
import styles from '~/styles/AdminLog.module.css';

export async function loader({ context }) {
    requireAdmin(context);

    try {
        const entries = await getLogEntries(context.env);
        return { entries, error: null };
    } catch (error) {
        return { entries: [], error: error.message };
    }
}

function formatDate(value) {
    return new Date(value).toLocaleString('sv-SE', { timeZone: 'Europe/Stockholm' });
}

/** Status sparas som "success" eller "error: <meddelande>" */
function Status({ value }) {
    if (value === 'success') {
        return <span className={styles.ok}>Success</span>;
    }

    return (
        <span className={styles.fail}>
            Failed
            <span className={styles.failDetail}>{value?.replace(/^error:\s*/, '')}</span>
        </span>
    );
}

export default function AdminLog() {
    const { entries, error } = useLoaderData();

    return (
        <div className="catalog">
            <PageTitle breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Log' }]}>
                Log
            </PageTitle>

            {error && <p role="alert" className={styles.error}>Error: {error}</p>}

            <section className={styles.frame}>
                <div className={styles.card}>
                    <header className={styles.header}>
                        <h2 className={styles.title}>Batch actions</h2>
                        <span className={styles.meta}>
                            {entries.length} {entries.length === 1 ? 'entry' : 'entries'} · newest first
                        </span>
                    </header>

                    {entries.length === 0 ? (
                        <p className={styles.empty}>No logged actions yet.</p>
                    ) : (
                        <div className={styles.tableWrap}>
                            <table className={styles.table}>
                                <thead>
                                    <tr>
                                        <th>Timestamp</th>
                                        <th>Action</th>
                                        <th>Tag</th>
                                        <th>Products</th>
                                        <th>Status</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {entries.map((entry) => (
                                        <tr key={entry.id}>
                                            <td className={styles.time}>{formatDate(entry.created_at)}</td>
                                            <td>
                                                <span
                                                    className={`${styles.badge} ${
                                                        entry.action === 'add' ? styles.added : styles.removed
                                                    }`}
                                                >
                                                    {entry.action === 'add' ? 'Added' : 'Removed'}
                                                </span>
                                            </td>
                                            <td className={styles.tag}>{entry.tag}</td>
                                            <td>
                                                <ul className={styles.products}>
                                                    {entry.products?.split('\n').map((title) => (
                                                        <li key={title}>{title}</li>
                                                    ))}
                                                </ul>
                                            </td>
                                            <td>
                                                <Status value={entry.status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
