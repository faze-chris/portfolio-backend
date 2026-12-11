Portfolio Backend API
Dit is de backend voor mijn portfolio. Het is gebouwd met ASP.NET Core Minimal API en Identity Framework. Voor de data base opslag wordt een PostgreSQL database gebruikt.

Stappenplan: Project opstarten
Volg de stappen om het project voor de eerste keer localhost te laten runnen:

Open de terminal in het project.

Typ het commando "dotnet build PortfolioSolution.slnx" in om te controleren of er geen typefouten in je code zitten.

Typ het commando "dotnet ef database update --project portfolio-backend.csproj" in. Dit zorgt ervoor dat de lege database wordt gevuld met de juiste tabellen (zoals users, projecten en blogposts). (Werkt "dotnet ef" niet? Installeer de tool eerst eenmalig met "dotnet tool install --global dotnet-ef".)

Typ het commando "dotnet run" in om de lokale server op te starten.

Open je browser en ga naar de lokale link die in de terminal verschijnt voeg /swagger toe aan de URL als dat nodig is. Hier kun je alle endpoints zien en testen.

Data toevoegen aan de database
Er zijn twee manieren waarop er data in de database komt:

Automatisch bij het opstarten (DbInitializer)
Zodra je de server start met "dotnet run", draait er een stukje code op de achtergrond. Deze code checkt of de database helemaal leeg is. Is dat zo? Dan maakt hij direct de rollen Admin en Gast aan, en voegt hij meteen een test-admin toe. Zo kun je altijd inloggen.

Handmatig via Swagger (POST requests)
Om zelf nieuwe projecten of blogposts toe te voegen, doe je het volgende in de browser via Swagger:

Ga naar de tab /auth/login endpoint en log in met de test-admin gegevens.

Na het inloggen herkent de server jou als Admin.

Ga naar de POST endpoint van bijvoorbeeld /api/projects.

Vul de JSON velden in (zoals Title, Description en ImageUrl).

Klik op Execute. De API pakt jouw data op en slaat deze veilig op in de PostgreSQL database.

Veelgebruikte Commando's
Hier is een lijst met commando's die veel worden gebruikt tijdens het programmeren:

"dotnet run": Start je lokale ASP.NET Core server op. Hiermee komt je backend online en kun je via de browser naar je Swagger UI navigeren om je endpoints te testen.

"dotnet build PortfolioSolution.slnx": Controleert de hele solution (backend en testen) op syntaxfouten zonder de server op te starten. Handig om na een aanpassing snel te checken of je ergens een puntkomma bent vergeten.

"dotnet ef migrations add  --project portfolio-backend.csproj": Maakt een nieuw migratiebestand aan. Dit commando gebruik je direct nadat je een veld in je datamodel hebt toegevoegd, gewijzigd of verwijderd (bijvoorbeeld "dotnet ef migrations add AddImageUrl --project portfolio-backend.csproj"). Zorg dat de server gestopt is voordat je dit typt.

"dotnet ef database update --project portfolio-backend.csproj": Pusht de wijzigingen uit je migratie daadwerkelijk naar de PostgreSQL database. Dit zorgt ervoor dat de nieuwe tabellen of kolommen fysiek worden aangemaakt.

Testen Uitvoeren (xUnit)
Het project bevat integratietesten voor de CRUD-operaties (Create, Read, Update, Delete) voor zowel Projects als Blogposts. Naast de standaard testen worden ook edge cases en de beveiliging getest (zoals 401 Unauthorized, 403 Forbidden, 400 BadRequest en 404 NotFound).

Hoe de testen werken:

"WebApplicationFactory" (Factory): Start een nep-server in het geheugen op met de hele API (Program.cs, inclusief endpoints, beveiliging en database-koppeling), zodat de testen kunnen draaien zonder "dotnet run" of localhost.

"IClassFixture": Zorgt ervoor dat xUnit de WebApplicationFactory maar een keer opstart voor een hele testklasse en hergebruikt tussen de testen, zodat alles snel blijft draaien.

"HttpClient" (Client): Werkt als een nep-browser (net als Swagger) die echte HTTP-verzoeken (GET, POST, PUT, DELETE) naar de nep-server stuurt en het antwoord opvangt om te controleren met Assert.

Mock authenticatie ("MockAuthHandler" en "MockGuestAuthHandler"): Via WithWebHostBuilder wordt tijdens een test een nep-gebruiker met de rol Admin of Gast meegegeven. Zo wordt getest of een Admin toegang krijgt (201/204) en een ingelogde Gast wordt geweigerd (403 Forbidden).

Typ: "dotnet test PortfolioSolution.slnx"