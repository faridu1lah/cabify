# Cabfiy — product- en implementatieplan

Voorlopige platformnaam: **Cabfiy**. Taxibedrijven behouden hun eigen merk in de white-label boekingsomgeving.

Status: voorstel voor de verdere bouw. Dit document vervangt de productrichting en bouwvolgorde van `codex-ui-taxiplatform.md`. `TAXI-DESIGN.md` blijft de visuele basis. Er worden met dit plan nog geen nieuwe bedrijfsfuncties geïmplementeerd.

## 1. Product en uitgangspunt

We bouwen software waarmee een zelfstandig taxibedrijf onder zijn eigen naam online ritten verkoopt en uitvoert. Het taxibedrijf beheert zijn klanten, prijzen, chauffeurs en boekingen. De platformexploitant levert de software, onboarding, abonnementen en technische ondersteuning.

Er zijn drie gebruiksniveaus en vier afzonderlijke omgevingen:

| Omgeving | Gebruiker | Hoofddoel |
| --- | --- | --- |
| SaaS-website | Eigenaar van een taxibedrijf | Product bekijken, demo proberen, bedrijf aanmelden |
| Platformbeheer | Platformexploitant | Aangesloten bedrijven, abonnementen en platformgezondheid beheren |
| Bedrijfsportaal | Eigenaar, beheerder, planner en chauffeur | Eigen vervoersbedrijf organiseren |
| White-label boekingsomgeving | Reiziger | Bij één herkenbaar taxibedrijf boeken en eigen rit bekijken |

Een reiziger ziet het merk van het taxibedrijf. Er komt geen openbare vergelijking van vervoerders, gedeelde chauffeursmarkt of automatische verdeling van ritten over bedrijven in de MVP.

**Eerste doelgroep:** Nederlandse taxibedrijven met een eigen website en een kleine tot middelgrote vloot, die vooraf geboekte transfers en vervoer per uur aanbieden. Start met één pilotbedrijf; gebruik vanaf het begin twee testbedrijven om datascheiding te bewijzen.

## 2. Wat we behouden

De huidige boekingsflow is het uitgangspunt: ritgegevens, voertuigkeuze, contactgegevens en bevestiging. Behoud de compacte sticky bovenbalk met logo links en taal, thema en account rechts. Geen demorolkiezer in de publieke boekingsomgeving en geen tekst ‘PRIVATE TRANSFERS’.

De huidige naam Bosch Taxi, voertuigen, prijzen en locaties zijn voorbeeldinhoud. Ze worden bedrijfsconfiguratie. Het bestaande prototype bevat nog geen productieauthenticatie, betrouwbare beschikbaarheidscontrole, echte betalingen of duurzame centrale ritadministratie.

De vier omgevingen krijgen eigen navigatie. Platformfuncties verschijnen niet in het bedrijfsportaal; de boekingsomgeving krijgt geen beheerzijbalk. De chauffeur krijgt een compacte mobiele werkweergave.

## 3. Eerste verkoopbare versie

### White-label boekingsomgeving

- Eigen logo, naam, accentkleur, contactinformatie en ondersteunde talen.
- Deelbare boekingspagina op een platformsubdomein.
- Transfer of per uur, echte adresselectie en autoroute, datum/tijd, passagiers en bagage.
- Bedrijfsspecifieke voertuigklassen, prijzen, extra opties en boekingsvoorwaarden.
- Capaciteitsfilter en actuele boekbaarheid; een volledige ritcontrole vóór bevestigen.
- Gastboeking zonder verplichte accountregistratie.
- Bevestiging met referentie, prijs, contactinformatie en actuele ritstatus.
- Beveiligde toegang tot een eigen boeking via een beperkte toegangslink of login. Een referentienummer alleen verleent geen toegang.
- E-mailbevestiging; in de eerste pilot betalen bij de chauffeur.

### Bedrijfsportaal

- **Overzicht:** nieuwe aanvragen, ritten vandaag, nog toe te wijzen ritten en operationele meldingen.
- **Boekingen:** zoeken, filters, handmatige boeking, details en annulering met reden.
- **Planning:** dagoverzicht, chauffeur en voertuig toewijzen, conflicten en onbeschikbaarheid tonen.
- **Chauffeurs:** uitnodigen, activeren/deactiveren, beschikbaarheid en toewijzingen.
- **Voertuigen:** afzonderlijke voertuigen, kenteken, klasse, capaciteit en inzetbaarheid.
- **Tarieven:** tarieven per klasse, uurtarieven, minimumprijs, eenvoudige zones en toeslagen, met proefberekening en versies.
- **Klanten:** eigen klantgegevens en ritgeschiedenis; geen gedeeld klantenbestand tussen vervoerders.
- **Boekingspagina:** branding en tekst aanpassen, preview en publicatie.
- **Team en instellingen:** rollen, bedrijfsgegevens, tijdzone, notificaties en boekingsbeleid.
- **Abonnement:** huidig pakket, limieten en factuurverwijzing zodra SaaS-facturering is aangesloten.

### Chauffeursweergave

Eigen ritten voor vandaag, ritdetails, contact met de reiziger en opvolgende acties: onderweg naar ophalen, aangekomen, reiziger opgehaald, afgerond. De chauffeur ziet alleen de gegevens die nodig zijn voor zijn toegewezen ritten. Geen tariefbeheer, abonnementen of klantendatabase.

### Platformbeheer

Overzicht van bedrijven, onboardingstatus, pakket, actieve/blokkeerde status, verbruik, domeinen en integratiefouten. Een supportactie is expliciet, beperkt en gelogd. Platformmedewerkers krijgen niet automatisch vrije toegang tot alle reizigersgegevens.

### SaaS-website

Productuitleg, voorbeelden van de boekingspagina en planning, pakketten, demo, contact en aanmelden. De hoofdactie is ‘Start uw boekingsomgeving’. Een reiziger die rechtstreeks een rit wil boeken wordt niet naar een SaaS-aanmeldproces gestuurd.

## 4. Onboarding van een taxibedrijf

1. Eigenaar maakt een account aan en verifieert het e-mailadres.
2. Bedrijfsnaam, contactgegevens, tijdzone en gewenste boekingsnaam invoeren.
3. Logo en accentkleur instellen; direct een preview zien.
4. Minimaal één voertuigklasse, voertuig, chauffeur en tarief instellen.
5. Werkgebied, boekingsvenster en annuleringsbeleid kiezen.
6. Een duidelijk herkenbare testboeking uitvoeren.
7. Publiceren op het platformsubdomein en de boekingslink delen.

Onboarding toont ontbrekende instellingen en bewaart voortgang. Een bedrijf wordt niet publiek boekbaar voordat prijzen, bereikbaarheid en boekingsbeleid compleet zijn. Een eigen domein is optioneel en blokkeert de eerste publicatie niet.

‘Binnen vijf minuten starten’ is een te toetsen productdoel, nog geen belofte voor volledige operationele inrichting of een werkend eigen domein.

## 5. Merk, boekingspagina en widget

**MVP:** één zorgvuldig ontworpen boekingstemplate met instelbare inhoud en designvariabelen. Geen vrije HTML, scripts of volledige drag-and-drop websitebouwer.

Publicatie kent een concept en een actieve versie. Een wijziging in de preview verandert de publieke pagina pas na publiceren. Accentkleuren krijgen een contrastcontrole; logo’s worden als gevalideerde uploads verwerkt.

Drie distributievormen, in deze volgorde:

1. **Boekingslink:** `bedrijfsnaam.boeken.<platformdomein>`.
2. **Eigen domein:** bijvoorbeeld `boeken.taxibedrijf.nl` na eigendomscontrole en certificaatinrichting.
3. **Insluitbare widget:** geïsoleerd iframe met instelbare hoogte en toegestane insluitdomeinen. De volledige pagina blijft een fallback als embedding of browseropslag beperkt is.

De widget gebruikt dezelfde boekingslogica en bedrijfsinstellingen. Voor iframe-berichten worden afzender en berichtstructuur gecontroleerd. Publieke widgetconfiguratie bevat geen beheersleutels.

## 6. Rollen en toegang

| Rol | Toegang |
| --- | --- |
| Platformbeheerder | Bedrijven, pakketten, platforminstellingen en expliciete supportacties |
| Bedrijfseigenaar | Alle eigen bedrijfsfuncties, eigenaarschap en abonnement |
| Bedrijfsbeheerder | Dagelijks bedrijfsbeheer binnen toegekende rechten |
| Planner | Boekingen, planning, toewijzing en relevante klantinformatie |
| Chauffeur | Eigen toegewezen ritten en toegestane statusacties |
| Reiziger/gast | Uitsluitend eigen toegankelijke boekingen |

Een persoon kan lid zijn van meerdere bedrijven. Een bedrijfswissel selecteert alleen een bestaande membership. Rollen worden per bedrijf toegekend; een admin van bedrijf A is niet automatisch admin van bedrijf B.

Alle controles gebeuren serverzijdig, ook bij directe URL’s, API-aanroepen, exports en achtergrondtaken. Een verborgen knop is geen toegangscontrole.

## 7. Architectuur en datascheiding

**Voorgestelde basis:** de bestaande Next.js-app behouden als modulaire applicatie, met PostgreSQL voor centrale opslag. Eerst heldere domeinmodules; afzonderlijke services alleen wanneer beheer, schaal of deployment dat noodzakelijk maakt. Keuze van hosting, authenticatie-, database- en betaalprovider volgt vóór de backendfase op concrete eisen.

Domeinmodules: `tenancy`, `identity`, `branding`, `booking`, `pricing`, `fleet`, `dispatch`, `notifications`, `billing` en `platform`.

### Bedrijfscontext

- Publieke hosts worden serverzijdig opgezocht in een geverifieerde domeintabel.
- Het bedrijfsportaal bepaalt context via de ingelogde gebruiker én membership.
- Een meegestuurde `tenantId` is nooit op zichzelf een toestemming.
- Onbekende, niet-geverifieerde of losgekoppelde domeinen tonen geen andere bedrijfsomgeving.
- Proxyheaders worden alleen vertrouwd vanuit de ingestelde infrastructuur.

### Scheiding in alle opslaglagen

Elke bedrijfsgebonden record heeft een `tenantId`. Queries en mutaties zijn verplicht bedrijfsgebonden. Samengestelde sleutels/constraints voorkomen bijvoorbeeld dat een chauffeur van A aan een rit van B wordt gekoppeld. Databasebeleid zoals row-level security biedt een aanvullende scheidingslaag; het vervangt applicatiecontroles niet.

Ook cachekeys, bestanden, zoekindexen, notificaties, achtergrondtaken en realtime-kanalen zijn bedrijfsgebonden. Dit geldt nadrukkelijk voor gecachete Next.js-pagina’s en branding: een cachehit mag nooit de naam, prijs of rit van een ander bedrijf tonen.

Test toegang tussen twee bedrijven via detail-ID’s, downloads, zoekopdrachten, dashboardcijfers, hosts en directe API-aanroepen. Neem databaseherstel, auditlogs en gecontroleerde toegang tot secrets mee vóór de pilot.

## 8. Datamodel

| Onderdeel | Hoofdrecords |
| --- | --- |
| Platform | Tenant, Subscription, Plan, Entitlement, UsageRecord |
| Identiteit | User, Membership, Invitation, BookingAccessToken |
| Branding | TenantBranding, BookingPageVersion, TenantDomain |
| Vloot | Driver, Vehicle, VehicleClass, AvailabilityBlock |
| Tarieven | TariffVersion, Zone, SurchargeRule, ExtraOption |
| Boeken | Customer, Quote, Booking, BookingPriceSnapshot, BookingEvent |
| Uitvoering | Assignment, AssignmentHistory |
| Betalen | Payment, Refund, ProviderEvent |
| Communicatie | Notification, DeliveryAttempt, OutboxEvent, AuditLog |

Een `VehicleClass` beschrijft het aanbod; een `Vehicle` is een werkelijk inzetbare auto. Chauffeur en voertuig zijn afzonderlijke middelen. Een prijsopname bewaart valuta, prijscomponenten, eventuele belastingcomponenten en tariefversie zoals bevestigd. Een latere tariefwijziging verandert eerdere boekingen niet.

Operationele ritstatus, betaalstatus en abonnementsstatus zijn afzonderlijke velden en processen. Zo kan een rit afgerond zijn terwijl de betaling nog openstaat.

## 9. Boekbaarheid, prijzen en rituitvoering

### Boekingsbeleid

Een bedrijf kiest expliciet tussen **direct bevestigen** en **eerst goedkeuren**. Bij een aanvraag communiceert de UI ‘aanvraag ontvangen’; pas na acceptatie volgt een definitieve bevestiging. In directe modus moet de server beschikbare capaciteit reserveren.

Respecteer werkgebied, minimale voorbereidingstijd, boekingshorizon, dienstroosters en tijdblokkades. Een klasse met voldoende zitplaatsen is niet automatisch beschikbaar op het gekozen tijdstip.

### Prijsberekening

Bereken en valideer de offerte serverzijdig. Een offerte heeft een beperkte geldigheid en een tariefversie. De server accepteert nooit het bedrag uit de browser als definitieve prijs.

- Transfer: instap + kilometers × km-prijs + rijtijd × tijdtarief, aangevuld met toepasselijke extra’s.
- Per uur: minimaal aantal uren × uurtarief, met expliciete regels voor inbegrepen kilometers en eventuele meerkosten.
- Zones: een vaste zoneprijs vervangt de basistransferprijs volgens een vastgelegde prioriteit. Bij meerdere passende zones gelden prioriteit en vervolgens specificiteit; dubbelzinnige regels mogen niet worden gepubliceerd.
- Toeslagen krijgen een expliciete stapelvolgorde en mogen niet ongemerkt dubbel worden berekend.
- Gebruik decimale berekeningen en duidelijke afrondingsregels; bewaar het definitieve bedrag in centen en formatteer Nederlands.

### Betrouwbare afhandeling

Dubbele submits gebruiken dezelfde idempotentiesleutel. Capaciteit reserveren en de boeking aanmaken gebeurt transactioneel. Toewijzing controleert overlap voor zowel chauffeur als voertuig, inclusief ingestelde buffers.

Geldige statussen: aanvraag → bevestigd → toegewezen → onderweg naar ophalen → aangekomen → opgehaald → afgerond. Afwijzen en annuleren zijn expliciete alternatieve overgangen. Elke wijziging heeft actor, tijdstip en reden waar nodig. Gelijktijdige planneracties mogen elkaar niet stil overschrijven.

Een databaseboeking moet behouden blijven als een e-mailprovider uitvalt. Een outbox/taakwachtrij zorgt voor herhaalbare aflevering en zichtbare foutstatussen.

## 10. SaaS-abonnementen en ritbetalingen

Dit zijn twee aparte geldstromen:

- Het taxibedrijf betaalt het platform voor softwaregebruik.
- De reiziger betaalt het taxibedrijf voor vervoer.

**Voorstel voor de pilot:** één eenvoudig maandabonnement en betalen bij de chauffeur. Geen automatische platformcommissie in de eerste versie. Dit houdt de eerste exploitatie overzichtelijk; concrete prijzen bepalen we na pilotfeedback en inzicht in kosten per bedrijf.

Mogelijke latere pakketten:

| Pakket | Mogelijke afbakening |
| --- | --- |
| Starter | Boekingspagina, basisplanning, beperkte vloot |
| Pro | Eigen domein, widget, uitgebreid tariefbeheer en extra teamleden |
| Enterprise | Meerdere vestigingen, API/integraties en aanvullende ondersteuning |

Features en limieten worden serverzijdig als rechten vastgelegd, niet verspreid als pakketnamen in UI-code. Upgrades, downgrades, achterstallige betalingen en opzegging krijgen afzonderlijk beleid. Een betalingsprobleem mag bestaande ritten niet onverwacht laten verdwijnen.

Online ritbetaling volgt als aparte fase. Vooraf bepalen: wie ontvangt de betaling, wie verwerkt terugbetalingen en geschillen, en hoe eventuele platformkosten worden ingehouden. Daarna pas de passende betaalopzet kiezen. Providerwebhooks worden geverifieerd, tenantgebonden verwerkt en ontdubbeld; een succespagina in de browser is geen betaalbewijs.

## 11. Bouwvolgorde en oplevercriteria

| Fase | Resultaat | Klaar wanneer |
| --- | --- | --- |
| 1. White-label UI-basis | Bestaande boeking gebruikt één bedrijfsconfiguratie; twee verschillende voorbeeldbedrijven; compact sticky merkheader | Beide bedrijven hebben eigen merk, voertuigen en prijzen; de flow blijft op 390 en 1440 px bruikbaar |
| 2. Bedrijfsportaal als prototype | Overzicht, boekingen, planning, vloot, tarieven en branding in een samenhangende UI | Een voorbeeldrit is van boeken tot toewijzen en afronden te demonstreren; data/configuratie zijn ook in de demo per bedrijf gescheiden |
| 3. Multi-tenant backend | Centrale database, login, memberships, serverrechten, auditlog en tenantcontext | Toegang tussen bedrijven wordt aantoonbaar geweigerd; dezelfde rit blijft over sessies en apparaten beschikbaar |
| 4. Operationele boeking | Echte adreszoeker/route, serverofferte, boekingsbeleid, capaciteit, statusovergangen en e-mail | Twee gelijktijdige aanvragen kunnen geen overboeking veroorzaken; dubbele bevestiging blijft één boeking; oude prijzen blijven gelijk |
| 5. SaaS-onboarding en platformbeheer | Bedrijf aanmaken, publiceren, pakketrechten, platformdashboard en B2B-website | Een nieuw pilotbedrijf kan zelfstandig zijn basisomgeving inrichten en publiceren |
| 6. Distributie en SaaS-facturering | Eigen domeinen, widget, abonnementsbetaling en aflevermonitoring | Een geverifieerd domein wijst naar precies één bedrijf; de widget werkt ook met beperkte browseropslag; abonnementswijzigingen zijn consistent |
| 7. Pilot en online ritbetaling | Gecontroleerde praktijkpilot, daarna betaalprovider en eventuele commissie | Operationele pilotcriteria zijn gehaald; online betaling en terugbetaling zijn getest inclusief fouten, retries en dubbele webhooks |

Fase 1 en 2 gebruiken nepdata om de gebruikerservaring te beoordelen. Ze worden niet als productiegeschikt gepresenteerd. Elke fase levert een werkende, controleerbare uitbreiding op; geen volledige backend bouwen voordat de hoofdschermen inhoudelijk zijn afgestemd.

## 12. Buiten de eerste versie

Volledige website-/blogbouwer, native apps, automatische routeoptimalisatie, live chauffeurtracking, gedeelde ritten tussen bedrijven, marketplace, dynamische vraagprijzen, complexe contractfacturatie en een uitgebreide integratiemarkt.

Een productiesysteem krijgt vóór lancering expliciete afspraken voor persoonsgegevens, bewaartermijnen, toegang door support, export/verwijdering, operationele ondersteuning en herstel. Exacte verplichtingen en leveranciersvoorwaarden moeten bij de gekozen inrichting worden gecontroleerd.

## 13. Eerstvolgende concrete bouwstap

**Maak de bestaande boekingsflow configureerbaar per voorbeeldbedrijf, zonder opnieuw het ontwerp te veranderen.**

1. Introduceer een getypeerde bedrijfsconfiguratie voor merk, contactgegevens, voertuigaanbod, tarieven en boekingsopties.
2. Verplaats alle hardcoded Bosch Taxi-inhoud en voertuigprijzen naar de eerste configuratie.
3. Voeg een tweede fictief bedrijf met andere kleuren, voertuigen en prijzen toe.
4. Geef beide bedrijven een afzonderlijke lokale preview-URL, bijvoorbeeld `/demo/bosch/booking` en `/demo/amstel/booking`; geen publieke tenantswitch in de navbar.
5. Houd demoboekingen, klantidentiteiten en sessieopslag per bedrijf gescheiden.
6. Controleer dat eenzelfde route verschillende ingestelde prijzen kan opleveren en dat wisselen tussen bedrijven nooit eerdere bedrijfsdata toont.

Daarna ontwerpen we het bedrijfsdashboard rond echte dagelijkse taken: nieuwe boekingen verwerken, een chauffeur toewijzen en tarieven aanpassen. De hostingprovider, definitieve SaaS-merknaam, abonnementsprijzen, pilotomvang en betaalopzet blijven expliciete beslispunten voor hun betreffende fase; ze blokkeren de eerstvolgende UI-stap niet.

### Databasekeuze — 28 november 2026

Cabfiy gebruikt Prisma 7 met Neon PostgreSQL. Het eerste schema en de migratie staan in `prisma/`; configuratie, invarianten en vervolgstappen staan in `prisma/README.md`. De UI wordt in een volgende stap via geautoriseerde serveracties aangesloten.
