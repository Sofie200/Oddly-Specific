import { Form, useActionData, useLoaderData } from 'react-router';
import { requireAdmin } from '~/lib/admin';
import {
    getCollectionsOverview,
    addTagToProducts,
    removeTagFromProducts,
} from '~/lib/shopifyAdmin.server';
import { PageTitle } from '~/components/PageTitle';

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
    const { collections, uncategorized, error } = useLoaderData();

    return (
        <div className="catalog">
            <PageTitle breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Kollektioner' }]}>
                Kollektioner
            </PageTitle>

            {error && <p role="alert">Fel: {error}</p>}

            {collections.map((collection) => (
                <section key={collection.id}>
                    <h2>
                        {collection.title}
                        {collection.tag && ` (tagg: ${collection.tag})`}
                    </h2>

                    {!collection.tag ? (
                        <p>Styrs av andra regler än en enda tagg – ändra i Shopify.</p>
                    ) : collection.products.length === 0 ? (
                        <p>Inga produkter.</p>
                    ) : (
                        <ul>
                            {collection.products.map((product) => (
                                <li key={product.id}>{product.title}</li>
                            ))}
                        </ul>
                    )}
                </section>
            ))}

            <p>Utan kollektion: {uncategorized.length} produkt(er)</p>
        </div>
    );
}