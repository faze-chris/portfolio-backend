# Portfolio Website (Backend, Frontend, Docker & Azure)

Dit project bestaat uit een **ASP.NET Core (.NET 10) Minimal API** in de hoofdmap en een **React + Vite Frontend** in de map `frontend`, met **PostgreSQL** als database. De applicatie kan lokaal met Docker Compose worden gedraaid en wordt via GitHub Actions automatisch gepubliceerd naar **Microsoft Azure**.

* **Live Frontend (Azure):** `https://portfolio-web.proudforest-00741239.norwayeast.azurecontainerapps.io`
* **Live Backend API (Azure):** `https://portfolio-api.proudforest-00741239.norwayeast.azurecontainerapps.io`

---

## 1. Lokaal starten met Docker Compose (Aanbevolen)

De snelste manier om database, backend en frontend samen te starten is met Docker Compose.

### Configuratie invullen (`.env`)
1. Kopieer `.env.example` naar `.env` in de hoofdmap van het project (of maak een nieuw `.env`-bestand aan).
2. Vul je eigen lokale databasegegevens in (commit `.env` **nooit**; deze staat in `.gitignore`):
   ```env
   POSTGRES_DB=portfolio
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=kies-een-lokaal-wachtwoord
   ```

### Containers starten en testen
1. Bouw en start alle drie de services (`db`, `api` en `web`):
   ```bash
   docker compose up -d --build
   ```
2. Controleer of alle containers draaien:
   ```bash
   docker compose ps
   ```
3. Open de website in je browser op `http://localhost:8080`.
4. **Gegevensbehoud testen:** vervang de containers zonder het benoemde database-volume te verwijderen:
   ```bash
   docker compose up -d --force-recreate
   ```
   Aangemaakte projecten en blogposts blijven behouden doordat PostgreSQL een benoemd Docker-volume gebruikt.

---

## 2. Lokaal ontwikkelen zonder Docker

### Backend (ASP.NET Core Minimal API)
1. Open een terminal in de hoofdmap (`portfolio-backend`).
2. Bouw de solution:
   ```bash
   dotnet build PortfolioSolution.slnx
   ```
3. Pas de EF Core-migraties toe op je lokale PostgreSQL-database:
   ```bash
   dotnet ef database update --project portfolio-backend.csproj
   ```
   *(Werkt `dotnet ef` niet? Installeer eerst eenmalig `dotnet tool install --global dotnet-ef`.)*
4. Start de backend (draait standaard op `http://localhost:5139`):
   ```bash
   dotnet run
   ```

### Frontend (React + Vite)
Open een tweede terminal:
1. Ga naar de frontend-map en installeer dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start de development-server op `http://localhost:5173`:
   ```bash
   npm run dev
   ```
   Via `frontend/vite.config.js` worden `/api`, `/login` en `/register` lokaal doorgestuurd naar `http://localhost:5139`.

### Testen uitvoeren (xUnit)
Stop eerst `dotnet run` en draai alle integratie- en beveiligingstesten (CRUD, `401`, `403`, `400`, `404`):
```bash
dotnet test PortfolioSolution.slnx
```

---

## 3. Database, Migraties & Testrollen

### EF Core-migraties
* **Nieuwe migratie aanmaken** na een wijziging in de modellen:
  ```bash
  dotnet ef migrations add <NaamVanMigratie> --project portfolio-backend.csproj
  ```
* **Migraties toepassen:**
  * *Lokaal:* `dotnet ef database update --project portfolio-backend.csproj`
  * *Op Azure:* de GitHub Actions `deploy`-job bouwt automatisch een EF Core migration bundle (`efbundle`) en past deze toe op de Azure PostgreSQL-database via de `DB_CONNECTION` secret.

### Testrollen beschikbaar maken (`DbInitializer`)
Bij het opstarten van de API controleert `DbInitializer` of de basisrollen bestaan:
* Rollen **Admin** en **Gast** worden automatisch aangemaakt.
* Er wordt een standaard test-admin aangemaakt zodat je direct kunt inloggen en projecten/blogposts kunt beheren.
* Nieuwe accounts die zich via `/register` aanmelden krijgen automatisch de rol **Gast** (alleen lezen; schrijfacties worden door de API geweigerd met `403 Forbidden`).

---

## 4. CI/CD & Opnieuw publiceren op Azure

De GitHub Actions-workflow staat in `.github/workflows/ci-cd.yml` en bestaat uit drie opeenvolgende jobs:
1. **`verify`**: bouwt de .NET 10 backend, draait de xUnit-testen (`xUnit.ParallelizeTestCollections=false`) en controleert de React-productiebuild (`npm run build`). Bij een fout wordt de publicatie geblokkeerd.
2. **`publish`**: logt via **OIDC** (zonder opgeslagen wachtwoorden) in op Azure, bouwt de Docker-images (`portfolio-api` en `portfolio-web`) en pusht deze naar **Azure Container Registry (`acrportfoliochris01`)**.
3. **`deploy`**: voert de EF Core-migraties uit op **Azure Database for PostgreSQL (`pg-portfolio-chris01`)** en werkt beide **Azure Container Apps (`portfolio-api` en `portfolio-web`)** bij.

### Benodigde GitHub Secrets & Variables
In **Settings → Secrets and variables → Actions** zijn ingesteld:
* **Secret:** `DB_CONNECTION` (volledige PostgreSQL connectionstring met `SslMode=Require`).
* **Variables:** `AZURE_DEPLOY_ENABLED`, `AZURE_CLIENT_ID`, `AZURE_TENANT_ID`, `AZURE_SUBSCRIPTION_ID`, `AZURE_RESOURCE_GROUP`, `ACR_NAME`, `ACR_LOGIN_SERVER`, `API_APP_NAME`, `WEB_APP_NAME`.

### Opnieuw publiceren
1. Maak je wijziging in de code en test lokaal.
2. Commit en push naar `main` (of merge een Pull Request naar `main`):
   ```bash
   git add .
   git commit -m "Beschrijving van je wijziging"
   git push origin main
   ```
3. Volg de voortgang onder het tabblad **Actions** op GitHub. Zodra `verify`, `publish` en `deploy` groen zijn, staat de nieuwe versie direct live op Azure met behoud van bestaande databasegegevens.

---

## 5. Beveiliging in Productie
* **HTTPS & Reverse Proxy:** Azure Container Apps verzorgt HTTPS. De Nginx-container (`portfolio-web`) proxyt `/api/` en `POST`-aanvragen voor authenticatie via `API_URL` naar `portfolio-api`, zodat alle verzoeken *same-origin* blijven.
* **Cookies & CSRF:** Authenticatiecookies gebruiken `HttpOnly` en `Secure`. Schrijvende endpoints zijn beveiligd met `CsrfFilter` en rolcontrole (`Admin`/`Editor`).
* **Geheimen:** Geen wachtwoorden, tokens of connectionstrings in Git of frontend-code; configuratie verloopt via `.env` (lokaal), GitHub Secrets en Azure Container Apps secrets.