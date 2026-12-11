import { Form, useActionData, useLoaderData } from 'react-router';
import { requireAdmin } from '~/lib/admin';
import { getCollectionsOverview, addTagToProducts } from '~/lib/shopifyAdmin.server';

export async function loader({ context }) {
    requireAdmin(context);

    try {
        const overview = await getCollectionsOverview(context.env);
        return { ...overview, error: null };
    } catch (error) {
        return { collections: [], products: [], uncategorized: [], error: error.message };
    }
}

export async function action({ request, context }) {
    requireAdmin(context);

    const form = await request.formData();
    const tag = form.get('tag');
    const productIds = form.getAll('productIds');

    try {
        await addTagToProducts(context.env, tag, productIds);
        return { message: `OK: lade till "${tag}" på ${productIds.length} produkt(er)` };
    } catch (error) {
        return { message: `Fel: ${error.message}` };
    }
}

export default function AdminCollections() {
    const data = useLoaderData();
    const result = useActionData();

    return (
        <div className="catalog">
            <h1>Test av getCollectionsOverview</h1>

            <Form method="post">
                <p>
                    <label>
                        Tagg: <input name="tag" required defaultValue="test" />
                    </label>
                </p>

                {data.products.map((product) => (
                    <label key={product.id} style={{ display: 'block' }}>
                        <input type="checkbox" name="productIds" value={product.id} />{' '}
                        {product.title} – [{product.tags.join(', ')}]
                    </label>
                ))}

                <button type="submit">Lägg till tagg</button>
            </Form>

            {result && <p>{result.message}</p>}

            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>
                {JSON.stringify(data, null, 2)}
            </pre>
        </div>
    );
}