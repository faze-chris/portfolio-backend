using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Xunit;

public class UpdateProjectTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;
    private const string ApiRoute = "/api/projects";
    private const string AuthSchemeName = "MockAuth";
    private const string RoleName = "Admin";
    private const string MockUserName = "FakeAdmin";
    private const string GuestAuthSchemeName = "MockGuestAuth";
    private const string GuestRoleName = "Gast";
    private const string MockGuestUserName = "FakeGuest";

    public UpdateProjectTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    // Dit is een mock login handler voor het testen van de update API
    private class MockAuthHandler : AuthenticationHandler<AuthenticationSchemeOptions>
    {
        public MockAuthHandler(IOptionsMonitor<AuthenticationSchemeOptions> options, ILoggerFactory logger, UrlEncoder encoder)
            : base(options, logger, encoder) { }

        protected override Task<AuthenticateResult> HandleAuthenticateAsync()
        {
            // fake user met de rol admin
            var claims = new[] { new Claim(ClaimTypes.Name, MockUserName), new Claim(ClaimTypes.Role, RoleName) };
            var ticket = new AuthenticationTicket(new ClaimsPrincipal(new ClaimsIdentity(claims, AuthSchemeName)), AuthSchemeName);

            return Task.FromResult(AuthenticateResult.Success(ticket));
        }
    }

    // Extra mock voor de edge case met de rol Gast
    private class MockGuestAuthHandler : AuthenticationHandler<AuthenticationSchemeOptions>
    {
        public MockGuestAuthHandler(IOptionsMonitor<AuthenticationSchemeOptions> options, ILoggerFactory logger, UrlEncoder encoder)
            : base(options, logger, encoder) { }

        protected override Task<AuthenticateResult> HandleAuthenticateAsync()
        {
            // fake user met de rol gast
            var claims = new[] { new Claim(ClaimTypes.Name, MockGuestUserName), new Claim(ClaimTypes.Role, GuestRoleName) };
            var ticket = new AuthenticationTicket(new ClaimsPrincipal(new ClaimsIdentity(claims, GuestAuthSchemeName)), GuestAuthSchemeName);

            return Task.FromResult(AuthenticateResult.Success(ticket));
        }
    }

    [Fact]
    // Test of een user zonder rol een project kan updaten
    public async Task updateProject_WithoutAuth_ReturnsUnauthorized()
    {
        // Arrange: Zet een standaard user en testdata klaar
        var client = _factory.CreateClient();
        var updateData = new { Title = "Random Update" };
        string expectedErrorPrefix = "Expected 401 or 403, but got ";

        // Act
        var response = await client.PutAsJsonAsync(ApiRoute + "/1", updateData);

        // Assert: check of error code krijgen
        Assert.True(
            response.StatusCode == HttpStatusCode.Unauthorized || response.StatusCode == HttpStatusCode.Forbidden,
            expectedErrorPrefix + response.StatusCode
        );
    }

    [Fact]
    // Test of een Admin wel een bestaand project kan updaten
    public async Task updateProject_AsAdmin_ReturnsNoContent()
    {
        // Arrange: maak een admin user aan via onze mock
        var client = _factory.WithWebHostBuilder(b => b.ConfigureServices(s =>
            s.AddAuthentication(AuthSchemeName).AddScheme<AuthenticationSchemeOptions, MockAuthHandler>(AuthSchemeName, _ => { })
        )).CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(AuthSchemeName);

        // data voor nieuwe project om eerst aan te maken
        var initialProject = new
        {
            Title = "Old Project",
            Description = "Old Description",
            Category = "Web",
            GitHubUrl = "url",
            Date = DateTime.UtcNow,
            ImageUrl = "img"
        };

        // Maak het project aan create (POST) en haal de URL op
        var postResponse = await client.PostAsJsonAsync(ApiRoute, initialProject);
        var location = postResponse.Headers.Location?.ToString();

        // data voor update PUT
        var updatedProject = new
        {
            Title = "Updated Project",
            Description = "Updated Description",
            Category = "Web",
            GitHubUrl = "url",
            Date = DateTime.UtcNow,
            ImageUrl = "img"
        };

        // Act
        var response = await client.PutAsJsonAsync(location, updatedProject);

        // Assert: Controleer of de server de status 204 
        Assert.Equal(HttpStatusCode.NoContent, response.StatusCode);
    }

    [Fact]
    // Edge case: test of een ingelogde Gast geweigerd wordt met 403
    public async Task updateProject_AsGuest_ReturnsForbidden()
    {
        // Arrange: maak een gast user aan met de Gast mock en testdata
        var client = _factory.WithWebHostBuilder(b => b.ConfigureServices(s =>
            s.AddAuthentication(GuestAuthSchemeName).AddScheme<AuthenticationSchemeOptions, MockGuestAuthHandler>(GuestAuthSchemeName, _ => { })
        )).CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(GuestAuthSchemeName);

        var updatedProject = new
        {
            Title = "Guest Update",
            Description = "Should not succeed",
            Category = "Web",
            GitHubUrl = "url",
            Date = DateTime.UtcNow,
            ImageUrl = "img"
        };
        string expectedErrorPrefix = "Expected 403 Forbidden, but got ";

        // Act
        var response = await client.PutAsJsonAsync(ApiRoute + "/1", updatedProject);

        // Assert: check of server 403 Forbidden terugstuurt
        Assert.True(
            response.StatusCode == HttpStatusCode.Forbidden,
            expectedErrorPrefix + response.StatusCode
        );
    }

    [Fact]
    // Edge case: test of een Admin een 404 NotFound krijgt bij een niet-bestaand ID
    public async Task updateProject_AsAdmin_WithNonExistentId_ReturnsNotFound()
    {
        // Arrange: maak een admin user aan via mock en zet update data klaar
        var client = _factory.WithWebHostBuilder(b => b.ConfigureServices(s =>
            s.AddAuthentication(AuthSchemeName).AddScheme<AuthenticationSchemeOptions, MockAuthHandler>(AuthSchemeName, _ => { })
        )).CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(AuthSchemeName);

        var updatedProject = new
        {
            Title = "Non Existent Project",
            Description = "Description",
            Category = "Web",
            GitHubUrl = "url",
            Date = DateTime.UtcNow,
            ImageUrl = "img"
        };
        string expectedErrorPrefix = "Expected 404 NotFound, but got ";

        // Act
        var response = await client.PutAsJsonAsync(ApiRoute + "/999999", updatedProject);

        // Assert: check of server 404 NotFound terugstuurt
        Assert.True(
            response.StatusCode == HttpStatusCode.NotFound,
            expectedErrorPrefix + response.StatusCode
        );
    }
}