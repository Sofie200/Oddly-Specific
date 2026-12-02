export async function action({ request }) {

    if (request.method !== "POST") {
        return Response.json({ error: "Endast POST tillåtet" }, { status: 405 });
    }

    try {

        console.log(request.header);
        console.log(request.body);

        const payload = await request.json();

        console.log("Webhook mottagen i React Router:", payload);

        // Här hanterar du datan (t.ex. sparar i databasen)

        // Svara avsändaren med 200 OK
        return Response.json({ received: true }, { status: 200 });

    } catch (error) {
        console.error("Fel vid hantering av webhook:", error);
        return Response.json({ error: "Ogiltig payload" }, { status: 400 });
    }
}