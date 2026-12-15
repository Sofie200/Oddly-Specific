import { useRef } from 'react';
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
import { labelColor } from '~/lib/labelColors';
import styles from '~/styles/AdminCollections.module.css';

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
    // getAll: en tagg från dolda fält, eller flera från kollektions-chipsen
    const tags = form.getAll('tag');
    const tagText = tags.join(', ');
    const productIds = form.getAll('productIds');

    if (tags.length === 0 || productIds.length === 0) {
        return { message: 'Välj minst en produkt (och en kollektion).' };
    }

    // 1. Utför åtgärden
    let status = 'success';
    let message;

    try {
        if (intent === 'add') {
            await addTagToProducts(context.env, tags, productIds);
            message = `OK: lade till "${tagText}" på ${productIds.length} produkt(er)`;
        } else if (intent === 'remove') {
            await removeTagFromProducts(context.env, tags, productIds);
            message = `OK: tog bort "${tagText}" från ${productIds.length} produkt(er)`;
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
        await createLogEntry(context.env, { action: intent, tag: tagText, products: titles, status });
    } catch (logError) {
        console.error('Kunde inte skriva till loggen:', logError);
    }

    return { message, ok: status === 'success' };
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

            {error && (
                <p role="alert" className={`${styles.message} ${styles.messageError}`}>
                    Error: {error}
                </p>
            )}
            {result && (
                <p
                    role="status"
                    className={`${styles.message} ${result.ok === false ? styles.messageError : ''}`}
                >
                    {result.message}
                </p>
            )}

            <div className={styles.grid}>
                {/* Bara kollektioner som styrs av en tagg kan hanteras här – övriga döljs */}
                {collections.filter((collection) => collection.tag).map((collection, index) => (
                    <section
                        key={collection.id}
                        className={styles.frame}
                        style={{ '--label': labelColor(index) }}
                    >
                        <div className={styles.card}>
                            <header className={styles.header}>
                                <h2 className={styles.title}>{collection.title}</h2>
                            </header>

                            {collection.products.length === 0 ? (
                                <p className={styles.empty}>No products</p>
                            ) : (
                                <Form method="post" id={`remove-${collection.id}`}>
                                    <input type="hidden" name="intent" value="remove" />
                                    <input type="hidden" name="tag" value={collection.tag} />

                                    <ul className={styles.list}>
                                        {collection.products.map((product) => (
                                            <li key={product.id} className={styles.item}>
                                                <label>
                                                    <input type="checkbox" name="productIds" value={product.id} />
                                                    {product.title}
                                                </label>
                                            </li>
                                        ))}
                                    </ul>
                                </Form>
                            )}

                            {/* Knapparna ligger UTANFÖR formuläret, eftersom modalen har ett eget
                                formulär och formulär inte får ligga inuti varandra.
                                form="..." kopplar Remove-knappen till formuläret ovanför ändå. */}
                            <div className={styles.actions}>
                                {collection.products.length > 0 && (
                                    <button
                                        type="submit"
                                        form={`remove-${collection.id}`}
                                        className={`pill pill--outline ${styles.small}`}
                                        disabled={busy}
                                    >
                                        {busy ? 'Saving…' : 'Remove selected'}
                                    </button>
                                )}
                                <AddProductsDialog collection={collection} products={products} busy={busy} />
                            </div>
                        </div>
                    </section>
                ))}

                <section className={`${styles.frame} ${styles.full}`}>
                    <div className={styles.card}>
                        <header className={styles.header}>
                            <h2 className={styles.title}>Without collection</h2>
                            <span className={styles.tag}>{uncategorized.length} products</span>
                        </header>

                        {uncategorized.length === 0 ? (
                            <p className={styles.empty}>All products belong to at least one collection.</p>
                        ) : (
                            <Form method="post">
                                <input type="hidden" name="intent" value="add" />

                                <ul className={styles.list}>
                                    {uncategorized.map((product) => (
                                        <li key={product.id} className={styles.item}>
                                            <label>
                                                <input type="checkbox" name="productIds" value={product.id} />
                                                {product.title}
                                            </label>
                                        </li>
                                    ))}
                                </ul>

                                {/* Välj en eller flera kollektioner – samma färger som korten ovanför */}
                                <fieldset className={styles.chips}>
                                    <legend className={styles.chipsLabel}>Add to</legend>
                                    {collections
                                        .filter((c) => c.tag)
                                        .map((c, index) => (
                                            <label
                                                key={c.id}
                                                className={styles.chip}
                                                style={{ '--label': labelColor(index) }}
                                            >
                                                <input type="checkbox" name="tag" value={c.tag} />
                                                {c.title}
                                            </label>
                                        ))}
                                </fieldset>

                                <div className={styles.actions}>
                                    <button type="submit" className={`pill ${styles.small}`} disabled={busy}>
                                        {busy ? 'Saving…' : 'Add selected'}
                                    </button>
                                </div>
                            </Form>
                        )}
                    </div>
                </section>
            </div>
        </div>
    );
}

function AddProductsDialog({ collection, products, busy }) {
    const dialogRef = useRef(null);
    const available = products.filter((p) => !hasTag(p, collection.tag));

    if (available.length === 0) return null;

    const open = () => dialogRef.current.showModal();
    const close = () => dialogRef.current.close();

    return (
        <>
            <button type="button" className={`pill ${styles.small}`} onClick={open}>
                + Add more
            </button>

            <dialog
                ref={dialogRef}
                className={styles.dialog}
                aria-labelledby={`add-${collection.id}`}
                onClick={(event) => {
                    // Klick på den nedtonade bakgrunden träffar själva <dialog> – stäng då
                    if (event.target === dialogRef.current) close();
                }}
            >
                <div className={styles.dialogCard}>
                    <header className={styles.header}>
                        <h2 id={`add-${collection.id}`} className={styles.title}>
                            Add to {collection.title}
                        </h2>
                        <span className={styles.tag}>{available.length} available</span>
                    </header>

                    <Form method="post" onSubmit={close}>
                        <input type="hidden" name="intent" value="add" />
                        <input type="hidden" name="tag" value={collection.tag} />

                        <ul className={`${styles.list} ${styles.columns}`}>
                            {available.map((product) => (
                                <li key={product.id} className={styles.item}>
                                    <label>
                                        <input type="checkbox" name="productIds" value={product.id} />
                                        {product.title}
                                    </label>
                                </li>
                            ))}
                        </ul>

                        <div className={`${styles.actions} ${styles.dialogActions}`}>
                            <button type="button" className={`pill pill--outline ${styles.small}`} onClick={close}>
                                Cancel
                            </button>
                            <button type="submit" className={`pill ${styles.small}`} disabled={busy}>
                                Add to selected
                            </button>
                        </div>
                    </Form>
                </div>
            </dialog>
        </>
    );
}
