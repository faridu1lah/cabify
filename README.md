# Cabfiy — white-label taxiplatform

Cabfiy is de voorlopige platformnaam. Bosch Taxi is het voorbeeldtaxibedrijf in de boekingsomgeving.

Next.js 16.4.6, React 19, TypeScript, Tailwind CSS 4 en shadcn/ui (Base UI). Vormgeving volgens `TAXI-DESIGN.md`: Plus Jakarta Sans, donkerblauw, amberkleurige acties en een optionele lichte weergave.

## Starten

```sh
npm ci
npm run dev
```

Open http://localhost:3000/booking. Geen Google-sleutel nodig. `npm ci` kopieert via `postinstall` de MapLibre-worker naar de genegeerde map `public/maplibre/`.

## Boekingsschermen

1. **Ritgegevens:** transfer of per uur, zoekbare voorbeeldlocaties, omwisselen/wissen, datum en tijd in Europe/Amsterdam, passagiers en koffers. De kaart staat op desktop naast het formulier en is op mobiel uitklapbaar na de locatiekeuze.
2. **Voertuig:** vier voertuigklassen, capaciteitsfilter, selectie en directe prijsweergave. Bij vijf of meer reizigers blijft de taxibus over.
3. **Gegevens:** contactvalidatie met focus op het eerste foutveld, kinderzitjes, optioneel vluchtnummer en opmerkingen, pin of contant bij de chauffeur. Teruggaan behoudt invoer.
4. **Bevestiging:** één referentie en vastgelegd bedrag, opgeslagen in `sessionStorage`. De bevestigingspagina kan worden ververst; dezelfde rit verschijnt bij Mijn ritten en in de bestaande planning. Een onbekende referentie toont een herstelactie.

De boekingspagina heeft geen demorolkiezer, beheerheader of algemene footer. De eerdere rolweergaven blijven beschikbaar; ze zijn in deze stap niet opnieuw ontworpen.

Gebruik fictieve contactgegevens. Er wordt geen echte rit besteld, betaling uitgevoerd, e-mail of WhatsApp-bericht verstuurd. Er worden geen kaartgegevens gevraagd. De prijzen zijn vaste voorbeeldberekeningen en gebruiken voorlopig niet het tariefbeheerscherm.

## Kaart en voorbeeldgegevens

MapLibre toont de [CARTO-vectorbasiskaart](https://docs.carto.com/faqs/carto-basemaps) met zichtbare CARTO/OpenStreetMap-vermelding. De kaart vereist netwerktoegang. Bij een laadfout blijft het formulier bruikbaar, met een schematische lokale fallback en een herlaadknop. De stippen en gestippelde verbinding tonen alleen de gekozen voorbeeldlocaties: **geen berekende autoroute**. Afstanden en reistijden komen uit lokale fixtures.

Google Places en Google Routes worden in een volgende stap aangesloten. `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY` in `.env.example` is gereserveerd en wordt nog niet gebruikt. De CARTO-configuratie is voor deze lokale prototypefase; controleer voor publicatie de actuele API-key- en gebruiksvoorwaarden.

Voertuigillustraties zijn lokale SVG-componenten zonder externe afbeeldingsafhankelijkheid. Het lettertype wordt lokaal via Fontsource geleverd.

## Controles

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

De tests vereisen Node 22.6 of nieuwer met TypeScript-stripping. Ze controleren prijzen, extra opties, ongeldige routes, capaciteit en Amsterdamse zomer-/wintertijd.

Browsercontroles: 1440 px en 390 px; transfer doorlopen tot bevestiging; adresselectie via toetsenbord; contactfouten en focus; teruggaan met behoud van gegevens; prijs met kinderzitje; bevestiging verversen; per-uurboeking van € 98; capaciteitsfilter bij vijf reizigers; lichte weergave. Typecheck, lint en zes domeintests slagen. Productiebuild is in deze uitvoeromgeving geblokkeerd door Turbopacks interne poort (`Operation not permitted`).

## Volgende stappen

Het nieuwe [SaaS-product- en implementatieplan](SAAS-PLAN.md) beschrijft de vier omgevingen, datascheiding, MVP en verdere bouwvolgorde.

Echte adreszoeker en autoroute, definitieve tarieven, verdere vormgeving van Mijn ritten en beheer, serverauthenticatie en betalingen. De huidige rolcontrole is uitsluitend een demosimulatie.

## Database

Prisma 7 en Neon PostgreSQL zijn ingericht. Zie [prisma/README.md](prisma/README.md) voor modellen, migraties en de grenzen van deze eerste databasefase. De huidige UI gebruikt nog demodata.

### Code naming

Use English for routes, file and folder names, variables, functions, types,
component names, database fields and technical identifiers. User-facing Dutch
copy remains Dutch. Legacy Dutch URLs redirect to their English equivalents;
new links and redirects inside the application must use the English routes.
