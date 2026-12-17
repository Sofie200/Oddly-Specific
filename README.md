# Oddly Specific Candle Co.
 
En fiktiv webbshop som säljer doftljus för väldigt specifika ögonblick. Skolprojekt i kursen Utveckling mot e-handelsplattformar, Medieinstitutet.
 
- **Butik:** https://oddly-specific.sofie200.workers.dev
- **Admin:** https://oddly-specific.sofie200.workers.dev/admin
- **Logg:** https://oddly-specific.sofie200.workers.dev/admin/log
 
Admin och logg kräver lösenord, som skickas med i inlämningen.
 
## Så möter projektet kraven
 
### Godkänt (G)
 
| Krav | Lösning |
|---|---|
| E-handelsplattform | Shopify (utvecklingsbutik) |
| Produkter administreras i plattformens admin | Produkter, priser och kollektioner läggs in i Shopify admin och hämtas via Storefront API |
| Eget tema | Headless-butik med egen design, byggd i Hydrogen och React Router |
| Google Analytics via Google Tag Manager | GTM laddas i `app/root.jsx` och skickar data till Google Analytics 4 |
| Funktionalitet via API eller kod | Egen adminsida som läser och ändrar produkter via Shopify Admin API |
| Deployat | Cloudflare Workers |
 
### Väl godkänt (VG)
 
**Batch-funktionalitet: `/admin/collections`**
 
Butikens kollektioner styrs av taggar på produkterna. På adminsidan kan administratören:
 
- se alla taggstyrda kollektioner och vilka produkter som ingår
- välja flera produkter och ta bort dem från en kollektion
- välja flera produkter och lägga till dem i en kollektion
- se produkter som saknar kollektion och lägga till dem i en eller flera kollektioner samtidigt
 
**Logg: `/admin/log`**
 
Varje batchändring loggas med tidpunkt, åtgärd, tagg, produkter och status. Om bara vissa produkter går att ändra loggas de lyckade och de misslyckade på varsin rad, med felorsak. Loggen sparas i Shopify som metaobjekt.
 
## Köra projektet lokalt
 
Kräver Node.js 22 eller 24 samt en `.env`-fil. Filen ligger inte i repot.
 
```bash
npm install
npm run dev
```