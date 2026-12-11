import { useLoaderData } from 'react-router';
import { requireAdmin } from '~/lib/admin';
import { getCollectionsOverview } from '~/lib/shopifyAdmin.server';

export async function loader({ context }) {
    requireAdmin(context);

    try {
        const overview = await getCollectionsOverview(context.env);
        return { ...overview, error: null };
    } catch (error) {
        return { collections: [], products: [], uncategorized: [], error: error.message };
    }
}

export default function AdminCollections() {
    const data = useLoaderData();

    return (
        <div className="catalog">
            <h1>Test av getCollectionsOverview</h1>
            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>
                {JSON.stringify(data, null, 2)}
            </pre>
        </div>
    );
}