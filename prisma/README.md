# Cabfiy database

Prisma 7 met Neon PostgreSQL. De server gebruikt de gepoolde `DATABASE_URL` via de Neon-adapter. Migraties gebruiken `DIRECT_URL` (optioneel); bij een Neon-pooladres leidt de configuratie automatisch het directe adres af. Zet geheimen alleen in `.env.local`/`.env` of de hostingomgeving.

## Gebruik

```sh
npm install
npm run db:validate
npm run db:generate
npm run db:deploy
```

Nieuwe wijzigingen: `npm run db:migrate -- --name beschrijving` op een aparte ontwikkelbranch van Neon. Gebruik `db:deploy` voor bestaande migraties. Gebruik geen `db push` voor dit schema: aanvullende SQL-controles en triggers staan in de migratie. Prisma Studio: `npm run db:studio`.

## Structuur

- **Tenant, TenantBranding, TenantDomain**: taxibedrijf, eigen huisstijl en domeinverificatie.
- **User, Membership, Customer**: globale identiteit, bedrijfsgebonden rollen en gastklanten. Een gebruiker kan bij meerdere bedrijven horen. CUSTOMER geeft geen beheertoegang; autorisatie volgt in de serverlaag.
- **VehicleClass, Vehicle, Driver, AvailabilityBlock**: voertuigklassen, vloot, chauffeurs en beschikbaarheidsblokkades.
- **TariffVersion**: versiebeheer van tarieven; gepubliceerde bedragen kunnen niet worden gewijzigd. Alleen de einddatum kan worden aangepast. Nieuwe prijzen krijgen een nieuwe versie.
- **Booking, BookingPriceSnapshot, BookingAccessToken, BookingEvent**: ritten, vastgelegde prijs, gehashte gastlinks en statushistorie. Bewaar alleen SHA-256 hashes van willekeurige toegangstokens.
- **Assignment**: planning met maximaal één actieve toewijzing per rit en geen overlappende actieve toewijzingen voor dezelfde chauffeur of hetzelfde voertuig. Aansluitende tijdvakken zijn toegestaan.
- **Plan, Subscription**: abonnement en pakket per bedrijf; betaalprovider en definitieve pakketprijzen volgen later.
- **AuditLog, Notification**: activiteitenlog en transactionele e-mailwachtrij; verzending is nog niet geïmplementeerd.

Samengestelde foreign keys voorkomen relaties tussen gegevens van verschillende bedrijven. Unieke idempotentiesleutels per bedrijf voorkomen dubbele boekingen bij herhaalde verzoeken. Tarieven gebruiken Decimal; prijsopnames gebruiken gehele centen, exclusief belasting per component, met belasting en totaal afzonderlijk. Tijdstippen worden als timestamptz opgeslagen; de lokale tijdzone staat apart.

## Grenzen van deze eerste stap

De UI gebruikt nog demodata. Authenticatie, tenant-resolutie, serverautorisatie en databasequeries moeten nog aangesloten worden. Foreign keys vervangen geen toegangscontrole: er is nog geen PostgreSQL row-level security. Exporteer de databaseclient nooit naar clientcomponenten; gebruik `getDb()` uit `lib/db/client.ts` uitsluitend op de server.

De toekomstige boekingsservice moet rit, prijsopname, beginstatus en notificatie samen in één transactie opslaan. Ze controleert capaciteit, geldigheid en valuta van tarieven, rollen, geldige statusovergangen, bedrijfsopeningstijden en beschikbaarheidsblokkades. De database voorkomt overlapping van toewijzingen onderling, maar vergelijkt nog niet met beschikbaarheidsblokkades. Online betalingen, zones/toeslagen, platformbeheerrechten en abonnementslimieten vereisen nog eigen servicelogica/modellen.

Prijsopnames zijn onveranderlijk en niet rechtstreeks verwijderbaar. Bewaarbeleid en gecontroleerde opschoning/anonymisering moeten vóór productie worden uitgewerkt. Er zijn geen demoaccounts of boekingen automatisch toegevoegd.

Integratietests: `npm run test:db` met een afzonderlijke Neon-testbranch in `DATABASE_URL`. Testfixtures worden steeds teruggedraaid.

## Superadmin en demo-inloggen

`/login` en `/superadmin` gebruiken nu echte databasegegevens. `User.platformRole = SUPERADMIN` geeft platformtoegang, los van bedrijfsrollen. Iedere lees- en schrijfactie controleert de serversessie en actuele rol. Tenants worden met branding en auditrecord in één transactie aangemaakt.

Maak het demoaccount met `npm run db:seed:admin` (idempotent). Account: `superadmin@cabfiy.demo`. Zet lokaal `DEMO_LOGIN_ENABLED=true` en start `npm run dev`. Alleen dit account kan deze tijdelijke login gebruiken; er wordt nog geen e-mail verstuurd. In productie is codeweergave én deze demo-login uitgeschakeld, ook als de vlag aanstaat.

`LoginChallenge` bewaart een gehashte, browsergebonden code: 10 minuten geldig, maximaal 5 pogingen, eenmalig te gebruiken, 30 seconden tussen aanvragen. `AuthSession` bewaart alleen de hash van een willekeurig sessietoken; de HttpOnly-cookie verloopt na 8 uur. Uitloggen verwijdert de sessie. E-mailbezorging, reguliere gebruikerslogin en automatische opschoning van verlopen sessies volgen later.

## Bedrijfsbeheerders

Op de superadmin-tenantdetailpagina kunnen beheerders via een popup worden toegevoegd. De transactie maakt een User (of hergebruikt een bestaand account) en een actieve Membership met rol ADMIN aan, plus een auditrecord. Bestaande bedrijfsrollen worden niet overschreven. Er wordt geen uitnodiging verstuurd.

De ontwikkellogin ondersteunt nu ook actieve ADMIN/OWNER-leden van bedrijven met status DRAFT of ACTIVE. De tijdelijke code verschijnt op het scherm, uitsluitend met `DEMO_LOGIN_ENABLED=true` in development. De eerdere beperking tot alleen het superadmin-demoaccount is hiermee vervallen. Productie-e-mailbezorging is nog niet aangesloten.

`/bedrijf` toont uitsluitend eigen beheerde bedrijven en opent direct het bedrijf als er maar één is. `/bedrijf/[id]` en alle bedrijfs-/vlootmutaties controleren de actuele sessie, bedrijfsrol, lidmaatschapsstatus en tenantstatus op de server. Een bedrijfsbeheerder kan contactgegevens, chauffeurs en voertuigen beheren, maar geen platformrollen, andere bedrijven, tenantstatus of slug wijzigen. Het wijzigen van een bestaand globaal gebruikers-e-mailadres blijft voorbehouden aan superadmin, met de bestaande beperkingen voor gedeelde accounts.

## Voertuigiconen en tarieven

Voertuigen bewaren een `VehicleIcon` (sedan, taxi, SUV, taxibus, elektrisch of rolstoeltaxi). Bestaande voertuigen krijgen standaard SEDAN.

Op de bedrijfsdetailpagina kunnen superadmin en bedrijfsbeheerder per voertuigklasse tarieven publiceren. Bedragen zijn exclusief btw; het percentage wordt als decimale factor opgeslagen. Iedere wijziging maakt een nieuwe `TariffVersion`, sluit de geldigheidsperiode van de voorgaande versie en schrijft een auditrecord. Een lock per voertuigklasse en versievergelijking voorkomen dat gelijktijdige wijzigingen elkaar stilzwijgend overschrijven. Prijsopnames van bestaande boekingen wijzigen niet. De openbare boekingsdemo gebruikt nog voorbeeldprijzen; aansluiten op deze tarieven is een aparte stap.

### Tenantdomeinen

Op de tenantdetailpagina kunnen superadmins en eigen bedrijfsbeheerders domeinen
via een popup toevoegen, wijzigen en uitschakelen. Hostnamen zijn uniek over alle
tenants. In development worden `.localhost`-domeinen direct geverifieerd; alleen
ACTIVE bedrijven met een VERIFIED domein krijgen een boekingspagina. Open bij de
standaard ontwikkelserver bijvoorbeeld `http://test-taxi.localhost:3000`.
Onbekende, uitgeschakelde en gepauzeerde tenantdomeinen tonen geen demo van een
ander bedrijf. Publieke domeinen worden PENDING opgeslagen: DNS-verificatie,
HTTPS-provisioning en productie-onboarding zijn nog niet geïmplementeerd.

`PLATFORM_HOSTNAMES` bevat de eigen platformhostnamen, kommagescheiden zonder
protocol of poort. localhost en loopback zijn standaard platformhosts.
`lib/tenancy/storefront.ts` bepaalt de tenant op basis van de Host-header, los van
de pagina-inhoud en zonder gedeelde tenantcache. De root verwijst nu naar
`/boeken`; later kan `/` een tenantwebsite renderen terwijl `/boeken` hetzelfde
boekingspad blijft. Tenantnaam wordt toegepast op de boekingspagina. Op tenantdomeinen komen actieve voertuigklassen en huidig gepubliceerde tarieven uit de database. De routeafstand en reistijd zijn nog demo-schattingen; boekingen worden alleen in de browser opgeslagen.


### Bedrijfstarieven in de boekingspagina

De server selecteert alleen de actieve klassen van de domeintenant met een nu
geldig gepubliceerd tarief. Er is geen fallback naar demovoertuigen als tarieven
ontbreken. Transfers gebruiken starttarief + km-tarief + tijdtarief (minuut of uur),
met de ingestelde minimumprijs. Uurboekingen gebruiken het uurtarief maal het
hoogste van de gekozen uren en minimumuren. Btw wordt daarna toegevoegd en het
totaal afgerond op centen. De valuta komt uit de tariefversie. Kinderzitjes met de
vaste demo-toeslag zijn op tenantdomeinen verborgen zolang hiervoor geen eigen
prijsinstelling bestaat. De browserbevestiging bewaart klassenaam, tenant-id,
tariefversie en valuta. Dit is een prijsindicatie: echte routering en server-side
herberekening bij het opslaan van een echte boeking moeten nog worden gekoppeld.

### Superadminnavigatie en pakketcatalogus

De superadmin heeft een vaste zijbalk met Overzicht, Bedrijven, Abonnementen,
Gebruikers, Domeinen en Activiteiten. Op mobiel opent dezelfde navigatie als
modaal zijmenu. De drie centrale overzichten tonen maximaal 200 recente records;
beheer van gebruikers en domeinen verloopt voorlopig via de tenantdetailpagina.

Pakketten kunnen via een popup worden toegevoegd en bewerkt met chauffeurs- en
voertuiglimieten, eigen domein en widget. Lege limieten betekenen onbeperkt; nul
betekent niet inbegrepen. Pakketten met gekoppelde abonnementen kunnen nog niet
worden gewijzigd, om bestaande afspraken te behouden. Pakketten worden via de tenantdetailpagina toegewezen. Facturatie volgt nog.


### Pakketkoppeling en handhaving

Alleen superadmins kunnen een beschikbaar pakket koppelen. Toewijzing maakt het
abonnement ACTIVE zonder automatische betaling of einddatum; elke wijziging
wordt gelogd. Providerbeheerde abonnementen zijn uitgesloten van handmatige
vervanging. Een verouderde popup kan een nieuwe wijziging niet overschrijven.

Alle opgeslagen chauffeurs en voertuigen tellen mee, inclusief inactieve.
Toevoegen vereist een geldig abonnement en vrije capaciteit; bestaande records
blijven bewerkbaar. Toewijzingen en capaciteitwijzigingen vergrendelen dezelfde
Tenant-rij zodat gelijktijdige verzoeken de limiet niet kunnen overschrijden.
Een downgrade onder bestaand gebruik wordt afgewezen. Domeinen moeten eerst
worden uitgeschakeld voordat een pakket zonder eigen domein kan worden gekoppeld.

Geen abonnement, PAST_DUE, CANCELLED, een verlopen periode of een proefperiode
zonder toekomstige einddatum geven geen pakketrechten. Pakket-isActive bepaalt
beschikbaarheid voor nieuwe toewijzingen; bestaande afspraken blijven bestaan.
Eigen domeinen vereisen customDomain, ook bij het openen van de boekingspagina.
De HTTP-response staat framing alleen toe voor een geldige tenant/domeinkoppeling
met widgetrecht (CSP frame-ancestors); anders geldt DENY. Het widgetrecht staat
inbedden toe, maar levert nog geen widgetgenerator. Lokale .localhost-domeinen
zijn niet vrijgesteld. Zonder pakket blijven bestaande tenantgegevens bewaard.

### Tenantlevenscyclus

Statuswijzigingen zijn aparte superadminacties met bevestiging en optimistic
concurrency via updatedAt. Concept kan worden geactiveerd, actief kan worden
gepauzeerd, gepauzeerd kan worden hervat. Concept/actief/gepauzeerd kunnen worden
gearchiveerd na het overtypen van de bedrijfsnaam. Archiveren vult archivedAt en
is via de UI niet omkeerbaar. Statuswijzigingen worden in AuditLog vastgelegd.

DRAFT en ACTIVE geven actieve bedrijfsbeheerders toegang; alleen ACTIVE kan een
openbare boekingspagina tonen (ook pakket/domein/tariefregels blijven gelden).
SUSPENDED en ARCHIVED blokkeren toegang bij elke nieuwe servercontrole, ook voor
bestaande sessies. Accounts met toegang tot andere bedrijven behouden die toegang.
Superadmins kunnen een gearchiveerd dossier lezen, maar niet wijzigen. Mutaties
vergrendelen de tenant en controleren toegang opnieuw om races met pauzeren en
archiveren te voorkomen. De normale gegevenseditor kan geen status wijzigen.

Bestaande ritten, abonnementen en records blijven behouden. Er worden geen
betalingen gestopt of ritten automatisch geannuleerd. Reeds geladen browserinhoud
wordt niet op afstand gewist; lokale demoboekingen zijn nog geen serverboekingen.

### Centraal gebruikersbeheer

Superadmins openen gebruikers via /superadmin/gebruikers. De detailpagina toont
bedrijfsrollen en niet-verlopen sessies, zonder sessietokens of tokenhashes naar
de browser te sturen. Popups bieden naam/e-mailwijziging, globaal blokkeren en
deblokkeren, één sessie intrekken en alle sessies intrekken.

Een nieuw e-mailadres, blokkeren of alle sessies intrekken maakt ook openstaande
inlogcodes ongeldig. Deblokkeren herstelt geen oude sessies of bedrijfsrollen.
Eigen account blokkeren en het eigen loginadres wijzigen worden geweigerd.
Providergekoppelde e-mailadressen zijn alleen-lezen. Platformrollen kunnen via
deze acties niet worden gewijzigd. Wijzigingen controleren updatedAt en
serialiseren superadminwijzigingen; de laatste actieve superadmin blijft behouden.
Codeverificatie vergrendelt de gebruiker vóór sessieaanmaak, zodat intrekken niet
door een gelijktijdig gebruik van een oude code kan worden omzeild.

### Publieke domeinverificatie en HTTPS

Superadmin → Domeinen biedt per domein een unieke publieke TXT-challenge op
`_cabfiy-verification.<hostname>`. Alleen een exacte TXT-match verifieert eigendom.
De server bewaart de challenge plus SHA-256-hash; hostwijziging wist verificatie en
controlegegevens. Lokale .localhost-koppelingen worden apart als development getoond.

`TENANT_DOMAIN_TARGET` is het werkelijke publieke CNAME-doel van de hosting. Zonder
dit doel blijft DNS-status NOT_CONFIGURED en wordt HTTPS niet getest. De controle
ondersteunt een directe CNAME naar dit doel, geen apex ALIAS/ANAME. Na eigendoms- en
CNAME-verificatie wordt TLS op poort 443 gecontroleerd met domein-SNI en normale
certificaat/hostnaamvalidatie. Alleen publieke IP-adressen zijn toegestaan, de
verbinding gebruikt het gecontroleerde IP rechtstreeks (geen DNS-rebinding of
HTTP-redirects). Tijdslimieten beperken de duur. Certificaatverval en controletijd
worden opgeslagen. Statussen zijn momentopnames; geen automatische monitoring.

Verificatie bewijst domeineigendom, geen succesvolle hostingprovisioning. Hosting
moet het custom domein accepteren en HTTPS-certificaten leveren. Deze versie vraagt
geen certificaten aan en wijzigt geen DNS-records bij providers. Bij een mislukte
TXT-hercontrole vervalt de VERIFIED-status totdat eigendom opnieuw is aangetoond.

### Vercel: hoofddomeinen en subdomeinen

TENANT_DOMAIN_IPS bevat de werkelijke publieke IPv4-adressen uit de Vercel-project-
instellingen. De DNS-controle accepteert A-records alleen als alle IPv4-antwoorden
in deze lijst staan en geen afwijkend AAAA-record bestaat. TENANT_DOMAIN_TARGET
blijft een optioneel CNAME-alternatief (de aanbevolen Vercel-route voor subdomeinen).
Geen IP-adres wordt automatisch aangenomen. Beide typen hostnaam worden exact
gekoppeld: root en subdomein vereisen afzonderlijke TenantDomain-records en hun
eigen TXT-challenge. Een gedeeld Vercel-IP bewijst nooit eigendom of tenantidentiteit.

Voeg elke hostname tevens toe aan hetzelfde Vercel-project. Dit gebeurt nog niet
automatisch via de Vercel API. Vercel kan aanvullend een eigen TXT-verificatie eisen.
HTTPS wordt door de hosting verzorgd; Cabfiy controleert het resultaat. Een
DNS-koppeling is geen HTTP-redirect: de oorspronkelijke hostname blijft behouden
voor de tenantselectie. De A-recordondersteuning vervangt de eerdere beperking
tot directe CNAME-records; apexdomeinen worden nu eveneens gecontroleerd.

### Prisma tijdens development

De server hergebruikt één Prisma-client via globalThis, ook tijdens Next.js hot
reload. Sluit deze gedeelde client niet af bij modulevervanging of na een verzoek:
andere verzoeken kunnen hem nog gebruiken. Na een schemawijziging en
`prisma generate` moet de ontwikkelserver opnieuw worden gestart om het nieuwe
Prisma-runtime-model te laden. Een zelfstandig CLI-script mag zijn eigen client
bij afsluiten wel disconnecten.

### Superadmin-activiteitenlog

/superadmin/activiteiten biedt GET-filters op tenant, uitvoerende gebruiker en
inclusieve kalenderdatums in Europe/Amsterdam, met pagina’s van 50 resultaten.
Een volgende-daggrens in lokale tijd voorkomt fouten op zomer-/wintertijdwissels.
Ongeldige filters geven geen ongefilterde resultaten terug.

Nieuwe auditregels bewaren actorUserId en naam/e-mail van de uitvoerder, in dezelfde
transactie als de wijziging. Bestaande actor-ID’s worden overgenomen uit de eerder
gebruikte metadata-sleutels of membership. Historische namen worden niet verzonnen:
zonder snapshot toont de log de huidige accountgegevens. Platformacties hebben
geen tenantId; gebruikers- en pakketbeheer worden nu ook vastgelegd. Details tonen
alleen toegestane velden, nooit sessietokens, hashes of verificatiecodes.
Niet eerder opgeslagen veldhistorie kan niet achteraf worden gereconstrueerd.

### Centrale platforminstellingen

Superadmin → Instellingen beheert platformnaam/contactgegevens, boekingsstandaarden
voor nieuwe tenants en Vercel DNS-doelen. Naam/contact worden toegepast in de
beheeromgeving en loginheader/footer; white-label tenantbranding blijft zelfstandig.
Nieuwe tenants nemen boekingsbeleid, minimumvoorlooptijd en boekingshorizon over;
bestaande tenants worden niet bijgewerkt. De huidige browserdemo handhaaft deze
boekingsinstellingen nog niet.

PlatformSettings heeft één rij (id platform). Tot de eerste opslag gelden de
bestaande defaults en TENANT_DOMAIN_IPS/TENANT_DOMAIN_TARGET als startwaarden.
Na opslag is de database leidend; leeg betekent uitgeschakeld/niet ingesteld.
Wijzigingen worden met before/after en uitvoerder geaudit. Versiecontrole en een
transactionele advisory lock voorkomen overschrijven door verouderde formulieren.
Nieuwe DNS-doelen wissen oude DNS/HTTPS-controleresultaten, niet het eigendomsbewijs.
Alle schrijfacties vereisen superadmin. API-tokens en databasecredentials horen
niet in deze tabel. PLATFORM_HOSTNAMES blijft bewust serverconfiguratie.
