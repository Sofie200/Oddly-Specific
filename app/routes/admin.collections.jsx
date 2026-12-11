import { Form, useActionData, useLoaderData, useNavigation } from 'react-router';
import { requireAdmin } from '~/lib/admin';
import {
    getCollectionsOverview,
    addTagToProducts,
    removeTagFromProducts,
} from '~/lib/shopifyAdmin.server';
import { hasTag } from '~/lib/tags';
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
    const { collections, products, uncategorized, error } = useLoaderData();
    const result = useActionData();
    const busy = useNavigation().state !== 'idle';

    return (
        <div className="catalog">
            <PageTitle breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Kollektioner' }]}>
                Kollektioner
            </PageTitle>

            {error && <p role="alert">Fel: {error}</p>}
            {result && <p role="status">{result.message}</p>}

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
                        <Form method="post">
                            <input type="hidden" name="intent" value="remove" />
                            <input type="hidden" name="tag" value={collection.tag} />

                            <ul>
                                {collection.products.map((product) => (
                                    <li key={product.id}>
                                        <label>
                                            <input type="checkbox" name="productIds" value={product.id} />{' '}
                                            {product.title}
                                        </label>
                                    </li>
                                ))}
                            </ul>

                            <button type="submit" className="pill" disabled={busy}>
                                {busy ? 'Sparar…' : 'Ta bort markerade'}
                            </button>
                        </Form>
                    )}
                    {collection.tag && (
                        <AddProductsForm collection={collection} products={products} busy={busy} />
                    )}
                </section>
            ))}

            <section>
                <h2>Utan kollektion ({uncategorized.length})</h2>

                {uncategorized.length === 0 ? (
                    <p>Alla produkter ligger i minst en kollektion.</p>
                ) : (
                    <Form method="post">
                        <input type="hidden" name="intent" value="add" />

                        <ul>
                            {uncategorized.map((product) => (
                                <li key={product.id}>
                                    <label>
                                        <input type="checkbox" name="productIds" value={product.id} />{' '}
                                        {product.title}
                                    </label>
                                </li>
                            ))}
                        </ul>

                        <label>
                            Lägg markerade i:{' '}
                            <select name="tag" required defaultValue="">
                                <option value="" disabled>Välj kollektion</option>
                                {collections
                                    .filter((c) => c.tag)
                                    .map((c) => (
                                        <option key={c.id} value={c.tag}>{c.title}</option>
                                    ))}
                            </select>
                        </label>{' '}

                        <button type="submit" className="pill" disabled={busy}>
                            {busy ? 'Sparar…' : 'Lägg till'}
                        </button>
                    </Form>
                )}
            </section>
        </div>
    );
}

function AddProductsForm({ collection, products, busy }) {
    const available = products.filter((p) => !hasTag(p, collection.tag));

    if (available.length === 0) return null;

    return (
        <details>
            <summary>Lägg till produkter ({available.length} tillgängliga)</summary>

            <Form method="post">
                <input type="hidden" name="intent" value="add" />
                <input type="hidden" name="tag" value={collection.tag} />

                <ul>
                    {available.map((product) => (
                        <li key={product.id}>
                            <label>
                                <input type="checkbox" name="productIds" value={product.id} />{' '}
                                {product.title}
                            </label>
                        </li>
                    ))}
                </ul>

                <button type="submit" className="pill" disabled={busy}>
                    {busy ? 'Sparar…' : 'Lägg till markerade'}
                </button>
            </Form>
        </details>
    );
}