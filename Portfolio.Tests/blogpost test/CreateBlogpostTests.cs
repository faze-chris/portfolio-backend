using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Security.Claims;
using System.Text;
using System.Text.Encodings.Web;
using Microsoft.AspNetCore.Authentication;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Xunit;

public class CreateBlogpostTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly WebApplicationFactory<Program> _factory;
    private const string ApiRoute = "/api/blogposts";
    private const string AuthSchemeName = "MockAuth";
    private const string RoleName = "Admin";
    private const string MockUserName = "FakeAdmin";
    private const string GuestAuthSchemeName = "MockGuestAuth";
    private const string GuestRoleName = "Gast";
    private const string MockGuestUserName = "FakeGuest";

    public CreateBlogpostTests(WebApplicationFactory<Program> factory)
    {
        _factory = factory;
    }

    // Dit is een mock login handler voor het testen van de create API 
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
    // Test of een user zonder rol een blogpost kan aanmaken
    public async Task createBlogpost_WithoutAuth_ReturnsUnauthorized()
    {
        // Arrange: Zet een standaard user en testdata klaar
        var client = _factory.CreateClient();
        var newBlogpost = new { Title = "Random Blogpost" };
        string expectedErrorPrefix = "Expected 401 or 403, but got ";

        // Act
        var response = await client.PostAsJsonAsync(ApiRoute, newBlogpost);

        // Assert: check of error code krijgen
        Assert.True(
            response.StatusCode == HttpStatusCode.Unauthorized || response.StatusCode == HttpStatusCode.Forbidden,
            expectedErrorPrefix + response.StatusCode
        );
    }

    [Fact]
    // Test of een Admin wel een blogpost kan aanmaken
    public async Task createBlogpost_AsAdmin_ReturnsCreated()
    {
        // Arrange: maak een admin user aan met testdata
        var client = _factory.WithWebHostBuilder(b => b.ConfigureServices(s =>
            s.AddAuthentication(AuthSchemeName).AddScheme<AuthenticationSchemeOptions, MockAuthHandler>(AuthSchemeName, _ => { })
        )).CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(AuthSchemeName);

        // data voor nieuwe blogpost
        var newBlogpost = new
        {
            Title = "Valid Blogpost",
            Content = "Content",
            Date = DateTime.UtcNow,
            ImageUrl = "img",
            LinkedInUrl = "url"
        };

        // Act
        var response = await client.PostAsJsonAsync(ApiRoute, newBlogpost);

        // Assert: Controleer of de server de status 201 code stuurt
        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }

    [Fact]
    // Edge case: test of een ingelogde Gast geweigerd wordt met 403
    public async Task createBlogpost_AsGuest_ReturnsForbidden()
    {
        // Arrange: maak een gast user aan met de Gast mock en testdata
        var client = _factory.WithWebHostBuilder(b => b.ConfigureServices(s =>
            s.AddAuthentication(GuestAuthSchemeName).AddScheme<AuthenticationSchemeOptions, MockGuestAuthHandler>(GuestAuthSchemeName, _ => { })
        )).CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(GuestAuthSchemeName);

        // data voor blogpost 
        var newBlogpost = new
        {
            Title = "Guest Blogpost",
            Content = "Should not succeed",
            Date = DateTime.UtcNow,
            ImageUrl = "img",
            LinkedInUrl = "url"
        };
        string expectedErrorPrefix = "Expected 403 Forbidden, but got ";

        // Act
        var response = await client.PostAsJsonAsync(ApiRoute, newBlogpost);

        // Assert: check of server 403 Forbidden terugstuurt
        Assert.True(
            response.StatusCode == HttpStatusCode.Forbidden,
            expectedErrorPrefix + response.StatusCode
        );
    }

    [Fact]
    // Edge case: test of een Admin met ongeldige JSON een 400 BadRequest krijgt
    public async Task createBlogpost_AsAdmin_WithInvalidJson_ReturnsBadRequest()
    {
        // Arrange: maak een admin user aan en zet kapotte JSON klaar
        // hier rook ik ook factory aan zodat ik een nep server kan draaien 
        var client = _factory.WithWebHostBuilder(b => b.ConfigureServices(s =>
            s.AddAuthentication(AuthSchemeName).AddScheme<AuthenticationSchemeOptions, MockAuthHandler>(AuthSchemeName, _ => { })
        )).CreateClient(new WebApplicationFactoryClientOptions { AllowAutoRedirect = false });

        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(AuthSchemeName);

        // kapotte json body
        var invalidContent = new StringContent("{ invalid json }", Encoding.UTF8, "application/json");
        string expectedErrorPrefix = "Expected 400 BadRequest, but got ";

        // Act
        var response = await client.PostAsync(ApiRoute, invalidContent);

        // Assert: check of server 400 BadRequest terugstuurt
        Assert.True(
            response.StatusCode == HttpStatusCode.BadRequest,
            expectedErrorPrefix + response.StatusCode
        );
    }
}