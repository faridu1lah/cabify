# Codex-opdracht — Taxiboekingsplatform UI

> **Nieuwe productrichting:** [SAAS-PLAN.md](SAAS-PLAN.md) is leidend voor scope, architectuur en bouwvolgorde. Dit document blijft achtergrond voor de oorspronkelijke UI- en kaartvereisten. Bij verschil geldt het nieuwe plan en de laatste gebruikersinstructie.

## Opdracht en eindresultaat

Implementeer in de huidige repository een werkende, responsive frontend voor een Nederlands white-label taxiplatform. Gebruik Next.js App Router, TypeScript, Tailwind CSS en shadcn/ui. Bouw de boekingsflow als eerste volledig af: een bezoeker zoekt twee echte locaties met Google Places, ziet de autoroute op Google Maps, kiest een voertuig en rondt een demoboeking af. Dezelfde rit verschijnt daarna in de juiste rolweergaven. Lever werkende code, een korte lokale startinstructie en een overzicht van uitgevoerde controles.

Lees eerst de repository-instructies en controleer frameworkversie, package manager, bestaande componenten, stijlen en tests. Integreer met wat er is. In een lege repository initialiseert Codex één Next.js-app met App Router, TypeScript, Tailwind, ESLint en src/. Voeg shadcn/ui volgens de officiële Next.js-installatie toe. Houd zakelijke data deze fase lokaal; Google Maps, Places en routeberekening zijn de echte externe integraties. Productieauthenticatie, Prisma, betalingen, domeinverificatie, website-editor en blog horen bij de vervolgfase.

## Schermen en navigatie

| Route | Scherm en werkende interacties |
|---|---|
| /boeken | Stapsgewijs formulier met vertrek, bestemming, vertrektijd, reizigers, bagage, kaart, voertuigkeuze, contactgegevens en eindcontrole. De hoofdpagina mag naar deze route verwijzen. |
| /boeken/bevestiging/[id] | Demoreferentie, lokale ophaaltijd, beide adressen, voertuig, totaalprijs en betaalwijze. Onbekende referentie toont een herstelactie. |
| /account/ritten | Reiziger ziet eigen demoboekingen, kan details openen en een toekomstige rit annuleren na bevestiging. |
| /chauffeur | Mobiele daglijst voor de geselecteerde chauffeur, ritdetails en opvolgende acties voor ophalen en afronden. |
| /beheer/planning | Dagselectie, rittenlijst, statusfilter en detailpaneel. Planner wijst een beschikbare chauffeur toe of wijzigt de toewijzing. Toon een bruikbare lege staat bij een dag zonder ritten. |
| /beheer/tarieven | Admin wijzigt per klasse instapbedrag, kilometerprijs, tijdtarief en tijdseenheid en krijgt een proefberekening voordat de wijziging wordt opgeslagen. |
| /beheer/instellingen | Preview van logo, merknaam, accentkleur, platformadres en eigen boekingsdomein. Toon domeinverificatie als simulatie. |

Gebruik één expliciete demorolkiezer in de demo-omgeving met user, driver, planner en admin. User ziet eigen ritten, driver alleen zijn toewijzingen, planner de planning, admin ook tarieven en instellingen. Controleer directe navigatie naar een andere rolweergave. De switch demonstreert de gebruikerservaring; echte autorisatie volgt serverzijdig. Voorzie een voorbeeldremise met twee chauffeurs, sedan en taxibus, één klant en enkele ritten met verschillende statussen. Gebruik één gedeelde klantidentiteit voor de gastdemo en het scherm ‘Mijn ritten’.

## Boekingsflow

1. **Route.** Zet ‘Ophaallocatie’ en ‘Bestemming’ bovenaan. Ondersteun straatadressen, stations en luchthavens. Toon plaats en land bij elke selectie. Voorzie een omwisselknop. De tijdkiezer werkt in Europe/Amsterdam. Vraag aantallen personen en koffers met toegankelijke stapknoppen. Blokkeer een verstreken ophaaltijd, identieke locaties en doorgaan zonder geldige route.
2. **Voertuig en prijs.** Toon beschikbare klassen met capaciteit, bagageruimte, totaal en uitklapbare prijsopbouw. Filter op de gevraagde capaciteit. Wijziging van route of klasse ververst het aanbod. Bewaar contactinvoer bij terugnavigeren. Toon bij een volle klasse een concrete herstelactie.
3. **Contact en controle.** Vraag naam, mobiel, e-mail en optionele ophaalinstructie. Toon vertrek, bestemming, datum, lokale tijd, klasse en bedrag vóór afronden. Gebruik ‘Betalen bij de chauffeur’ en een expliciete knop ‘Demoboeking bevestigen’. Toon bij validatiefouten een melding naast het veld en verplaats focus naar de eerste fout.
4. **Bevestiging.** Maak één immutable prijsopname en één referentie. Dubbelklikken en verversen van de bevestiging leveren dezelfde rit op. Na toewijzing in de planning verschijnt die rit bij de chauffeur. Annuleren en statuswijzigingen worden in alle relevante schermen zichtbaar.

## Google Maps en adreszoeken

Gebruik één client-side loader voor Maps JavaScript API. Laad de kaart pas in het boekingsscherm. Plaats twee afzonderlijke PlaceAutocompleteElement-instanties uit de places-library in gelabelde containers. Houd de widget toegankelijk en behoud de Google-vermelding. Bias de suggesties richting de pilotregio Den Bosch en laat luchthavens en stations vindbaar. Bij gmp-select zet je placePrediction om naar een Place en haal je alleen id, displayName, formattedAddress en location op. Bewaar per veld het geselecteerde plaats-ID, de weergavenaam, het adres en de coördinaten in de actuele sessie. Maak een duidelijke wis/vervangactie die ook de afgeleide route en prijs ongeldig maakt.

Zodra beide locaties geselecteerd zijn, gebruik je de routes-library en Route.computeRoutes met rijmodus DRIVING. Vraag distanceMeters, durationMillis en path op. Teken de werkelijke route als polyline, toon onderscheidbare A/B-markeringen en pas de kaartuitsnede aan met ruimte rond de eindpunten. Gebruik meters en seconden intern; converteer durationMillis één keer naar seconden. De tekstsamenvatting toont afstand in km en duur in minuten. Houd de kaart stabiel tijdens invoer. Laat bij snelle wijzigingen alleen het nieuwste resultaat de UI bijwerken. Ruim widgets, overlays en eventlisteners op bij unmount.

**Configuratie.** Beschrijf in README welke Google Cloud-projectinstellingen nodig zijn: billing, Maps JavaScript API, Places API (New), Routes API, en een browser-key beperkt tot de benodigde API’s en toegestane website-referrers voor lokaal gebruik en deployment. Gebruik NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in .env.local en zet alleen een lege voorbeeldwaarde in .env.example. Kies bij Advanced Markers een ondersteunde map ID en documenteer de bijbehorende variabele.

**Twee uitvoermodi.** Met geldige configuratie werkt live zoeken en routeren. Zonder key start de app in duidelijk gemarkeerde demomodus met zoekbare synthetische locaties, bijvoorbeeld ‘Demo Centraal Station’ en ‘Demo Airport’, en vooraf bepaalde routes. Toon dan een tekstuele routesamenvatting en een kaartplaceholder. Bij een fout met key, quota, netwerk of onvindbare route blijft het formulier bedienbaar, verschijnt ‘Opnieuw proberen’ en kan de gebruiker expliciet naar de demo wisselen. Gebruik een fictieve demoafstand uitsluitend in demomodus.

## Componenten en vormgeving

Desktop: links het formulier, rechts een ruime kaart met afstand en duur direct eronder. Mobiel: locatievelden eerst, vervolgens de routesamenvatting met uitklapbare kaart en daarna de primaire actie. Gebruik een rustige achtergrond, goed leesbare donkere tekst, één accentkleur per vervoerder en een heldere focusrand. Gebruik Nederlands als standaardinterface en plaats de labels centraal zodat Engels later kan worden toegevoegd.

Gebruik shadcn/ui Button, Input, Label, Select, RadioGroup, Card en Separator voor de flow, Sheet voor ritdetails, Table voor desktopplanning, AlertDialog voor annuleren en Skeleton/Alert voor laad- en foutstatussen. Op mobiel wordt de planningslijst een leesbare kaart per rit. Houd CTAs zichtbaar wanneer het mobiele toetsenbord opent en laat instructies en prijsinformatie ook zonder kaart leesbaar zijn. Controleer toetsenbordbediening van beide adreszoekers, focus na iedere stap, zichtbare veldlabels en foutmeldingen die ook zonder kleur duidelijk zijn.

## Structuur en gedrag van de demo

- Gebruik app/ voor routes, components/ui/ voor shadcn en features/booking, features/maps, features/planning en features/settings voor domeincomponenten. Houd pagina’s standaard server-rendered en begrens client components tot interactieve delen.
- Definieer gedeelde typen voor Tenant, PlaceSelection, RouteEstimate, VehicleClass, Tariff, Booking, Assignment en Role. Gebruik dezelfde gegevens voor klantportaal, chauffeur en planning. Geef de live- en demokaartadapter hetzelfde contract.
- Houd de actuele invoer en Google-zoekresultaten in geheugen. Gebruik sessionStorage voor de demo-administratie, zodat herladen de demorit herstelt. Gebruik fictieve contactgegevens tijdens tests. Bewaar van live Google-plaatsen uitsluitend de plaats-ID’s duurzaam waar nodig en haal benodigde weergavedetails opnieuw op; houd Google-routegeometrie buiten opgeslagen fixtures. Voeg ‘Demo herstellen’ toe om terug te gaan naar de beginsituatie.
- Reken de previewprijs uit als instap + afstand in km × km-tarief + duur in seconden × tijdtarief / (60 of 3600). Reken met decimale bedragen en rond het totaal één keer af op eurocenten. Formatteer als EUR met nl-NL. Valideer nul en positieve tarieven en accepteer een Nederlandse decimale komma. Sla bij bevestiging tariefversie, componenten en eindbedrag op. Later neemt de backend deze berekening en de definitieve capaciteitscontrole over.
- Laad-, fout-, leeg-, succes- en onbekende-referentietoestanden horen bij elk betrokken scherm. Gebruik echte navigatie voor werkende functies en presenteer toekomstige functionaliteit uitsluitend waar dit voor de gebruiker nodig is.

## Bouwvolgorde en oplevering

| Stap | Werk | Controle vóór de volgende stap |
|---|---|---|
| 1 | Projectbasis, thema, rollen, fixtures en componenten | App start zonder sleutel en alle rolgebonden routes hebben een werkende navigatie. |
| 2 | Volledige boeking met demo-adreszoeker | Een synthetische route leidt op mobiel van adreskeuze tot precies één bevestiging. |
| 3 | Google-adapters en kaart | Twee echte plaatsselecties tonen een rijroute, afstand en tijd. Vervangen of omwisselen werkt ook na snel achter elkaar wijzigen. |
| 4 | Rollen, toewijzing, tariefbeheer en huisstijl | Een nieuwe boeking gebruikt het gewijzigde tarief. Een eerder bevestigde rit behoudt zijn prijs. Alleen de toegewezen chauffeur ziet de rit. |
| 5 | Verificatie en overdracht | Typecheck, lint, productiebuild en gerichte interactietests slagen. README bevat starten, Google configureren, demo resetten en live testen. |

**Acceptatiescenario’s voor Codex**

1. Bij een fictieve rit van 12,5 km en 20 min zijn € 5 instap, € 2/km en € 0,30/min samen € 36. Wisselen naar € 18/uur geeft hetzelfde totaal.
2. In live modus kan de tester bijvoorbeeld ’s-Hertogenbosch Centraal en Eindhoven Airport selecteren via suggesties. A/B, route, afstand en duur verschijnen. De test gebruikt geen vast verwachte afstand.
3. Na het verwijderen van een locatie verdwijnen de oude offerte en route. Een vertraagd eerder antwoord kan de verwijderde route niet herstellen.
4. Zonder key blijven adreszoeken met demoficties, boeking, toewijzing en annulering testbaar. Een ongeldige key veroorzaakt een herkenbare foutstatus.
5. Test de hele flow bij 390 px en 1440 px, met alleen toetsenbord en bij terugnavigeren. De prijs en afrondknop blijven bereikbaar.
6. Open een bevestiging opnieuw, wijzig daarna de tarieven en controleer dat referentie en opgeslagen totaal gelijk blijven. Test ook een niet-bestaande referentie en een geannuleerde rit.
7. Lever een kort eindverslag met gewijzigde onderdelen, startcommando’s en testresultaten. Als geen geldige key beschikbaar is, vermeld expliciet dat de live Google-test openstaat en welke handmatige controle nog nodig is.

## Officiële implementatiereferenties

- [shadcn/ui met Next.js](https://ui.shadcn.com/docs/installation/next)
- [Google Place Autocomplete Widget](https://developers.google.com/maps/documentation/javascript/place-autocomplete-new)
- [Google Maps JavaScript Routes](https://developers.google.com/maps/documentation/javascript/routes/get-a-route)
