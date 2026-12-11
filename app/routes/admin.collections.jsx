import { Form, useActionData, useLoaderData } from 'react-router';
import { requireAdmin } from '~/lib/admin';
import {
    getCollectionsOverview,
    addTagToProducts,
    removeTagFromProducts,
} from '~/lib/shopifyAdmin.server';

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
    const intent = form.get('intent');
    const tag = form.get('tag');
    const productIds = form.getAll('productIds');

    try {
        if (intent === 'add') {
            await addTagToProducts(context.env, tag, productIds);
            return { message: `OK: lade till "${tag}" på ${productIds.length} produkt(er)` };
        }

        if (intent === 'remove') {
            await removeTagFromProducts(context.env, tag, productIds);
            return { message: `OK: tog bort "${tag}" från ${productIds.length} produkt(er)` };
        }

        return { message: 'Okänd åtgärd' };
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

                <button type="submit" name="intent" value="add">Lägg till tagg</button>{' '}
                <button type="submit" name="intent" value="remove">Ta bort tagg</button>
            </Form>

            {result && <p>{result.message}</p>}

            <pre style={{ whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}>
                {JSON.stringify(data, null, 2)}
            </pre>
        </div>
    );
}