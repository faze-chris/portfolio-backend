# Portfolio Website (Backend & Frontend)

Dit project bestaat uit twee delen in één repository: de **ASP.NET Core Backend API** in de hoofdmap en de **React Frontend** in de map `frontend`.

# Deel 1: Backend (Portfolio Backend API)

Dit is de backend voor mijn portfolio. Het is gebouwd met ASP.NET Core Minimal API en Identity Framework. Voor de database opslag wordt een PostgreSQL database gebruikt.

## Stappenplan: Backend opstarten
Volg de stappen om de backend voor de eerste keer op localhost te laten runnen:

1. Open de terminal in het project (`portfolio-backend`).
2. Typ het commando `"dotnet build PortfolioSolution.slnx"` in om te controleren of er geen typefouten in je code zitten.
3. Typ het commando `"dotnet ef database update --project portfolio-backend.csproj"` in. Dit zorgt ervoor dat de lege database wordt gevuld met de juiste tabellen (zoals users, projecten en blogposts). (Werkt `"dotnet ef"` niet? Installeer de tool eerst eenmalig met `"dotnet tool install --global dotnet-ef"`.)
4. Typ het commando `"dotnet run"` in om de lokale server op te starten (deze draait op `http://localhost:5139`).
5. Open je browser en ga naar de lokale link die in de terminal verschijnt en voeg `/swagger` toe aan de URL als dat nodig is. Hier kun je alle endpoints zien en testen.

## Data toevoegen aan de database
Er zijn twee manieren waarop er data in de database komt:

### Automatisch bij het opstarten (DbInitializer)
Zodra je de server start met `"dotnet run"`, draait er een stukje code op de achtergrond. Deze code checkt of de database helemaal leeg is. Is dat zo? Dan maakt hij direct de rollen **Admin** en **Gast** aan, en voegt hij meteen een test-admin (`admin@gmail.com` / `Admin123!`) toe. Zo kun je altijd inloggen. Nieuwe gebruikers die zich via de website registreren krijgen automatisch de rol **Gast**.

### Handmatig via Swagger (POST requests)
Om zelf nieuwe projecten of blogposts toe te voegen, doe je het volgende in de browser via Swagger:

1. Ga naar de `/login` endpoint (met `useCookies=true`) en log in met de test-admin gegevens.
2. Na het inloggen herkent de server jou als Admin.
3. Ga naar de POST endpoint van bijvoorbeeld `/api/projects`.
4. Vul de JSON velden in (zoals Title, Description en ImageUrl).
5. Klik op Execute. De API pakt jouw data op en slaat deze veilig op in de PostgreSQL database.

## Veelgebruikte Backend Commando's
Hier is een lijst met commando's die veel worden gebruikt tijdens het programmeren:

* `"dotnet run"`: Start je lokale ASP.NET Core server op. Hiermee komt je backend online en kun je via de browser naar je Swagger UI navigeren om je endpoints te testen.
* `"dotnet build PortfolioSolution.slnx"`: Controleert de hele solution (backend en testen) op syntaxfouten zonder de server op te starten. Handig om na een aanpassing snel te checken of je ergens een puntkomma bent vergeten.
* `"dotnet ef migrations add <Naam> --project portfolio-backend.csproj"`: Maakt een nieuw migratiebestand aan. Dit commando gebruik je direct nadat je een veld in je datamodel hebt toegevoegd, gewijzigd of verwijderd (bijvoorbeeld `"dotnet ef migrations add AddImageUrl --project portfolio-backend.csproj"`). Zorg dat de server gestopt is voordat je dit typt.
* `"dotnet ef database update --project portfolio-backend.csproj"`: Pusht de wijzigingen uit je migratie daadwerkelijk naar de PostgreSQL database. Dit zorgt ervoor dat de nieuwe tabellen of kolommen fysiek worden aangemaakt.

## Testen Uitvoeren (xUnit)
Het project bevat integratietesten voor de CRUD-operaties (Create, Read, Update, Delete) voor zowel Projects als Blogposts. Naast de standaard testen worden ook edge cases en de beveiliging getest (zoals 401 Unauthorized, 403 Forbidden, 400 BadRequest en 404 NotFound).

Hoe de testen werken:

* `"WebApplicationFactory"` (Factory): Start een nep-server in het geheugen op met de hele API (`Program.cs`, inclusief endpoints, beveiliging en database-koppeling), zodat de testen kunnen draaien zonder `"dotnet run"` of localhost.
* `"IClassFixture"`: Zorgt ervoor dat xUnit de WebApplicationFactory maar één keer opstart voor een hele testklasse en hergebruikt tussen de testen, zodat alles snel blijft draaien.
* `"HttpClient"` (Client): Werkt als een nep-browser (net als Swagger) die echte HTTP-verzoeken (GET, POST, PUT, DELETE) naar de nep-server stuurt en het antwoord opvangt om te controleren met Assert.
* Mock authenticatie (`"MockAuthHandler"` en `"MockGuestAuthHandler"`): Via `WithWebHostBuilder` wordt tijdens een test een nep-gebruiker met de rol Admin of Gast meegegeven. Zo wordt getest of een Admin toegang krijgt (201/204) en een ingelogde Gast wordt geweigerd (403 Forbidden).

Stop eerst `"dotnet run"` en typ: `"dotnet test PortfolioSolution.slnx"`

# Deel 2: Frontend (React + Vite)

Dit is de frontend voor mijn portfolio. De website is gebouwd met React, Vite en React Router in de map `frontend` en haalt alle projecten en blogposts live op uit mijn eigen ASP.NET Core API.

## Stappenplan: Frontend opstarten
Zorg dat de backend al draait via `"dotnet run"` in een eerste terminal. Open daarna een **tweede** terminal:

1. Ga naar de frontend-map met `"cd frontend"`.
2. Typ `"npm install"` om alle benodigde pakketten te installeren (dit hoeft alleen de eerste keer).
3. Typ `"npm run dev"` om de lokale React-server op te starten.
4. Open je browser en ga naar `http://localhost:5173`.

## Hoe Frontend, API en Database lokaal samenwerken
* **API-laag (`frontend/src/api/`)**: Alle fetch-aanroepen staan los van de React-componenten.
* **Vite-proxy (`frontend/vite.config.js`)**: Alle verzoeken vanuit React naar `/api`, `/login` en `/register` worden door Vite automatisch doorgestuurd naar de backend op `http://localhost:5139`. Omdat de browser denkt dat alles op hetzelfde adres draait, worden de Identity-cookies automatisch meegestuurd (`credentials: "include"`).
* **Rollen in de UI**: Bezoekers en ingelogde gebruikers met de rol **Gast** kunnen projecten en blogposts bekijken. Alleen gebruikers met de rol **Admin** zien de knoppen en formulieren om items toe te voegen, te bewerken of te verwijderen. De API controleert deze rechten bij elke schrijfactie nog een keer zelf.

## Veelgebruikte Frontend Commando's
(Uitvoeren in de map `frontend`):

* `"npm install"`: Installeert alle benodigde dependencies uit `package.json`.
* `"npm run dev"`: Start de lokale Vite development-server op `http://localhost:5173`.
* `"npm run build"`: Bouwt de productie-versie van de React-app in `frontend/dist` en controleert of er geen build-fouten in de code zitten.

## Aandachtspunten voor Deployment (Cookies & CSRF)
Lokaal werkt alles via de Vite-proxy op `http://localhost`, maar vóór een echte deployment naar een server zijn de volgende instellingen belangrijk:

* **Cookies (`HttpOnly`, `Secure`, `SameSite`)**: De Identity-cookie moet op `HttpOnly` staan zodat JavaScript er niet bij kan, en op `Secure` zodat deze alleen over **HTTPS** wordt verstuurd. Draaien frontend en API later op verschillende domeinen, dan is `SameSite=None; Secure` nodig samen met een strikte CORS-configuratie (`AllowCredentials()` met een vaste domeinnaam, geen `*`).
* **CSRF-beveiliging**: Omdat cookies automatisch worden meegestuurd bij verzoeken, moet bij een publieke deployment Antiforgery / CSRF-bescherming worden ingesteld voor schrijfacties (`POST`, `PUT`, `DELETE`).
* **Geen geheimen in de frontend**: Wachtwoorden, keys en connection strings worden nooit in de React-code of `localStorage` opgeslagen.