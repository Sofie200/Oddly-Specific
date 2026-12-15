import { useLoaderData } from 'react-router';
import { requireAdmin } from '~/lib/admin';
import { PageTitle } from '~/components/PageTitle';
import { getLogEntries } from '~/lib/shopifyAdmin.server';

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

export default function AdminLog() {
    const { entries, error } = useLoaderData();

    return (
        <div className="catalog">
            <PageTitle breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Log' }]}>
                Log
            </PageTitle>

            {error && <p role="alert">Error: {error}</p>}

            {entries.length === 0 ? (
                <p>No logged actions available.</p>
            ) : (
                <table>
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
                                <td>{formatDate(entry.created_at)}</td>
                                <td>{entry.action === 'add' ? 'Added' : 'Deleted'}</td>
                                <td>{entry.tag}</td>
                                <td>
                                    {entry.products?.split('\n').map((title) => (
                                        <div key={title}>{title}</div>
                                    ))}
                                </td>
                                <td>{entry.status}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            )}
        </div>
    );
}