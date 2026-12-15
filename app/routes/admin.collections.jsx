import { Form, useActionData, useLoaderData, useNavigation } from 'react-router';
import { requireAdmin } from '~/lib/admin';
import {
    getCollectionsOverview,
    addTagToProducts,
    removeTagFromProducts,
    getProductTitles,
    createLogEntry,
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

    if (!tag || productIds.length === 0) {
        return { message: 'Välj minst en produkt (och en kollektion).' };
    }

    // 1. Utför åtgärden
    let status = 'success';
    let message;

    try {
        if (intent === 'add') {
            await addTagToProducts(context.env, tag, productIds);
            message = `OK: lade till "${tag}" på ${productIds.length} produkt(er)`;
        } else if (intent === 'remove') {
            await removeTagFromProducts(context.env, tag, productIds);
            message = `OK: tog bort "${tag}" från ${productIds.length} produkt(er)`;
        } else {
            return { message: 'Okänd åtgärd' };
        }
    } catch (error) {
        status = `error: ${error.message}`;
        message = `Fel: ${error.message}`;
    }

    // 2. Logga vad som hände
    try {
        const titles = await getProductTitles(context.env, productIds);
        await createLogEntry(context.env, { action: intent, tag, products: titles, status });
    } catch (logError) {
        console.error('Kunde inte skriva till loggen:', logError);
    }

    return { message };
}

export default function AdminCollections() {
    const { collections, products, uncategorized, error } = useLoaderData();
    const result = useActionData();
    const busy = useNavigation().state !== 'idle';

    return (
        <div className="catalog">
            <PageTitle breadcrumb={[{ label: 'Admin', to: '/admin' }, { label: 'Manage collections' }]}>
                Manage collections
            </PageTitle>

            {error && <p role="alert">Error: {error}</p>}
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
                        <p>No products</p>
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
                                {busy ? 'Saving...' : 'Delete'}
                            </button>
                        </Form>
                    )}
                    {collection.tag && (
                        <AddProductsForm collection={collection} products={products} busy={busy} />
                    )}
                </section>
            ))}

            <section>
                <h2>Products without collection ({uncategorized.length})</h2>

                {uncategorized.length === 0 ? (
                    <p>All products belong to at least one collection</p>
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
                            Add to:{' '}
                            <select name="tag" required defaultValue="">
                                <option value="" disabled>Choose collection</option>
                                {collections
                                    .filter((c) => c.tag)
                                    .map((c) => (
                                        <option key={c.id} value={c.tag}>{c.title}</option>
                                    ))}
                            </select>
                        </label>{' '}

                        <button type="submit" className="pill" disabled={busy}>
                            {busy ? 'Saving...' : 'Add'}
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
            <summary>Add products ({available.length} available)</summary>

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
                    {busy ? 'Saving...' : 'Add markerade'}
                </button>
            </Form>
        </details>
    );
}