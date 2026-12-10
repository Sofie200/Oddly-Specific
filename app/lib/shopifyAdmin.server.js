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
        throw new Error("Kunde inte hämta token: " + JSON.stringify(data));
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