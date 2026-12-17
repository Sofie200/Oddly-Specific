import { hasTag } from '~/lib/tags';

let cachedToken = null;
let tokenExpiresAt = 0;

async function getAccessToken(env) {
    // Återanvänd token tills det är ca 1 minut kvar
    if (cachedToken && Date.now() < tokenExpiresAt - 60_000) {
        return cachedToken;
    }

    console.log('STORE:', JSON.stringify(env.SHOPIFY_STORE));
    console.log('VERSION:', JSON.stringify(env.SHOPIFY_API_VERSION));
    console.log('HAR CLIENT_ID:', Boolean(env.SHOPIFY_CLIENT_ID));
    console.log('HAR SECRET:', Boolean(env.SHOPIFY_CLIENT_SECRET));

    let response = await fetch("https://" + env.SHOPIFY_STORE + "/admin/oauth/access_token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            grant_type: "client_credentials",
            client_id: env.SHOPIFY_CLIENT_ID,
            client_secret: env.SHOPIFY_CLIENT_SECRET
        })
    });

    let data = await response.json();
    if (!data.access_token) {
        throw new Error("Could not get access token: " + JSON.stringify(data));
    }

    cachedToken = data.access_token;
    tokenExpiresAt = Date.now() + (data.expires_in ?? 86400) * 1000;
    return cachedToken;
};

async function shopifyGraphQL(env, query, variables = {}){
    let baseUrl = "https://" + env.SHOPIFY_STORE + "/admin/api/" + env.SHOPIFY_API_VERSION;
    let token = await getAccessToken(env);

    let response = await fetch(baseUrl + "/graphql.json", {
        method: "POST",
        headers: {
            "X-Shopify-Access-Token": token,
            "Content-Type": "application/json"
        },
        body: JSON.stringify({ query, variables })
    });

    let result = await response.json();
    if (result.errors) throw new Error(JSON.stringify(result.errors));
    return result.data;
};

export async function getShopStatus(env) {
    const data = await shopifyGraphQL(env, `
    query {
      shop { name }
      productsCount { count }
    }
  `);
    return { name: data.shop.name, productCount: data.productsCount.count };
}

export async function getCollectionsOverview(env) {
    let data = await shopifyGraphQL(env, `
        query CollectionsOverview {
            collections(first: 50, sortKey: TITLE) {
                nodes {
                    id
                    title
                    ruleSet {
                        appliedDisjunctively
                        rules { column relation condition }
                    }
                }
            }
            products(first: 100, sortKey: TITLE) {
                nodes { id title tags }
            }
        }
    `);

    let products = data.products.nodes;

    let collections = data.collections.nodes.map((collection) => {
        // Taggarna som styr kollektionen, t.ex. ["cozy"]
        let tagRules = (collection.ruleSet?.rules ?? [])
            .filter((rule) => rule.column === "TAG" && rule.relation === "EQUALS")
            .map((rule) => rule.condition);

        // Bara kollektioner som styrs av EN tagg kan vi hantera säkert
        let tag = tagRules.length === 1 ? tagRules[0] : null;

        return {
            id: collection.id,
            title: collection.title,
            tag,
            products: tag ? products.filter((p) => hasTag(p, tag)) : []
        };
    });

    // Alla taggar som styr någon kollektion
    let collectionTags = collections.map((c) => c.tag).filter(Boolean);

    // Produkter utan någon av de taggarna
    let uncategorized = products.filter(
        (p) => !collectionTags.some((tag) => hasTag(p, tag))
    );

    return { collections, products, uncategorized };
}

export async function addTagToProducts(env, tag, productIds) {
    let succeeded = [];
    let failed = [];

    for (let id of productIds) {
        try {
            let data = await shopifyGraphQL(env, `
                mutation AddTag($id: ID!, $tags: [String!]!) {
                    tagsAdd(id: $id, tags: $tags) {
                        userErrors { field message }
                    }
                }
            `, { id, tags: [].concat(tag) });

            let { userErrors } = data.tagsAdd;
            if (userErrors.length > 0) {
                throw new Error(userErrors.map((e) => e.message).join(", "));
            }
            succeeded.push(id);
        } catch (error) {
            failed.push({ id, message: error.message });
        }
    }

    return { succeeded, failed };
}

export async function removeTagFromProducts(env, tag, productIds) {
    let succeeded = [];
    let failed = [];

    for (let id of productIds) {
        try {
            let data = await shopifyGraphQL(env, `
                mutation RemoveTag($id: ID!, $tags: [String!]!) {
                    tagsRemove(id: $id, tags: $tags) {
                        userErrors { field message }
                    }
                }
            `, { id, tags: [].concat(tag) });

            let { userErrors } = data.tagsRemove;
            if (userErrors.length > 0) {
                throw new Error(userErrors.map((e) => e.message).join(", "));
            }
            succeeded.push(id);
        } catch (error) {
            failed.push({ id, message: error.message });
        }
    }

    return { succeeded, failed };
}

export async function getProductTitles(env, productIds) {
    let data = await shopifyGraphQL(env, `
        query ProductTitles($ids: [ID!]!) {
            nodes(ids: $ids) {
                ... on Product { title }
            }
        }
    `, { ids: productIds });

    return data.nodes.map((node, index) => node?.title ?? productIds[index]);
}

export async function createLogEntry(env, { action, tag, products, status }) {
    let data = await shopifyGraphQL(env, `
        mutation CreateLogEntry($metaobject: MetaobjectCreateInput!) {
            metaobjectCreate(metaobject: $metaobject) {
                metaobject { id }
                userErrors { field message }
            }
        }
    `, {
        metaobject: {
            type: "batch_log",
            fields: [
                { key: "created_at", value: new Date().toISOString().replace(/\.\d{3}Z$/, "Z") },
                { key: "action", value: action },
                { key: "tag", value: tag },
                { key: "products", value: products.join("\n") },
                { key: "status", value: status }
            ]
        }
    });

    let { userErrors } = data.metaobjectCreate;
    if (userErrors.length > 0) {
        throw new Error(userErrors.map((e) => e.message).join(", "));
    }
}

export async function getLogEntries(env) {
    let data = await shopifyGraphQL(env, `
        query BatchLog {
            metaobjects(type: "batch_log", first: 100, sortKey: "updated_at", reverse: true) {
                nodes {
                    id
                    fields { key value }
                }
            }
        }
    `);

    return data.metaobjects.nodes.map((node) => ({
        id: node.id,
        ...Object.fromEntries(node.fields.map((field) => [field.key, field.value]))
    }));
}

export async function logBatchResult(env, { action, tag, succeeded, failed }) {
    let entries = [];

    if (succeeded.length > 0) {
        entries.push({ ids: succeeded, status: "success" });
    }
    if (failed.length > 0) {
        // Set tar bort dubbletter om flera produkter fick samma fel
        let reasons = [...new Set(failed.map((f) => f.message))].join(", ");
        entries.push({ ids: failed.map((f) => f.id), status: "error: " + reasons });
    }

    let allSaved = true;
    for (let { ids, status } of entries) {
        try {
            let products = await getProductTitles(env, ids);
            await createLogEntry(env, { action, tag, products, status });
        } catch (error) {
            console.error("Kunde inte skriva till loggen:", error);
            allSaved = false;
        }
    }

    return allSaved;
}