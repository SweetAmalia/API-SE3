using System.Net;
using System.Net.Http.Json;
using WebApplication1.Models.Dtos;

namespace WebApplication1.Tests;

public class ProjectEndpointsTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public ProjectEndpointsTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    private static UpsertProjectDto CreateValidProjectDto(string naam = "Portfolio API") =>
        new(
            Naam: naam,
            Omschrijving: "Een volledige integratietest voor projecten.",
            Duration: "3 weken",
            Status: "Afgerond",
            Categorie: "Backend",
            Jaar: 2026,
            Link: "https://github.com/voorbeeld/project"
        );

    [Fact]
    public async Task GetAllProjects_Anonymous_ReturnsOkAndList()
    {
        // Arrange
        using var client = _factory.CreateClient();

        // Act
        var response = await client.GetAsync("/api/projects");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var projects = await response.Content.ReadFromJsonAsync<List<ProjectDto>>();
        Assert.NotNull(projects);
    }

    [Fact]
    public async Task GetProjectById_UnknownId_ReturnsNotFound()
    {
        // Arrange
        using var client = _factory.CreateClient();

        // Act
        var response = await client.GetAsync("/api/projects/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task WriteEndpoints_Anonymous_ReturnsUnauthorized()
    {
        // Arrange
        using var client = _factory.CreateClient();
        var dto = CreateValidProjectDto();

        // Act
        var postResponse = await client.PostAsJsonAsync("/api/projects", dto);
        var putResponse = await client.PutAsJsonAsync("/api/projects/1", dto);
        var deleteResponse = await client.DeleteAsync("/api/projects/1");

        // Assert
        Assert.Equal(HttpStatusCode.Unauthorized, postResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, putResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, deleteResponse.StatusCode);
    }

    [Fact]
    public async Task WriteEndpoints_AsGast_ReturnsForbidden()
    {
        // Arrange
        using var gastClient = await _factory.CreateAuthenticatedClientAsync("gast@test.nl", "Test1234!");
        var dto = CreateValidProjectDto();

        // Act
        var postResponse = await gastClient.PostAsJsonAsync("/api/projects", dto);
        var putResponse = await gastClient.PutAsJsonAsync("/api/projects/1", dto);
        var deleteResponse = await gastClient.DeleteAsync("/api/projects/1");

        // Assert
        Assert.Equal(HttpStatusCode.Forbidden, postResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, putResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, deleteResponse.StatusCode);
    }

    [Fact]
    public async Task CreateProject_InvalidInput_ReturnsBadRequest()
    {
        // Arrange
        using var editorClient = await _factory.CreateAuthenticatedClientAsync("editor@test.nl", "Test1234!");
        var invalidDto = CreateValidProjectDto(naam: "");

        // Act
        var response = await editorClient.PostAsJsonAsync("/api/projects", invalidDto);

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task CrudLifecycle_AsEditor_CreatesUpdatesAndDeletesProject()
    {
        // Arrange
        using var editorClient = await _factory.CreateAuthenticatedClientAsync("editor@test.nl", "Test1234!");
        using var anonClient = _factory.CreateClient();
        var createDto = CreateValidProjectDto("Origineel Project");

        // Act & Assert 1: POST (Create)
        var createResponse = await editorClient.PostAsJsonAsync("/api/projects", createDto);
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var createdProject = await createResponse.Content.ReadFromJsonAsync<ProjectDto>();
        Assert.NotNull(createdProject);
        Assert.Equal("Origineel Project", createdProject.Naam);

        var getAfterCreate = await anonClient.GetAsync($"/api/projects/{createdProject.Id}");
        Assert.Equal(HttpStatusCode.OK, getAfterCreate.StatusCode);

        // Act & Assert 2: PUT (Update)
        var updateDto = CreateValidProjectDto("Bijgewerkt Project");
        var updateResponse = await editorClient.PutAsJsonAsync($"/api/projects/{createdProject.Id}", updateDto);
        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);

        var updatedProject = await anonClient.GetFromJsonAsync<ProjectDto>($"/api/projects/{createdProject.Id}");
        Assert.NotNull(updatedProject);
        Assert.Equal("Bijgewerkt Project", updatedProject.Naam);

        // Act & Assert 3: DELETE
        var deleteResponse = await editorClient.DeleteAsync($"/api/projects/{createdProject.Id}");
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);

        var getAfterDelete = await anonClient.GetAsync($"/api/projects/{createdProject.Id}");
        Assert.Equal(HttpStatusCode.NotFound, getAfterDelete.StatusCode);
    }

    [Fact]
    public async Task CreateAndDeleteProject_AsAdmin_Succeeds()
    {
        // Arrange
        using var adminClient = await _factory.CreateAuthenticatedClientAsync("admin@test.nl", "Test1234!");
        var dto = CreateValidProjectDto("Admin Project");

        // Act
        var createResponse = await adminClient.PostAsJsonAsync("/api/projects", dto);
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var created = await createResponse.Content.ReadFromJsonAsync<ProjectDto>();
        Assert.NotNull(created);

        var deleteResponse = await adminClient.DeleteAsync($"/api/projects/{created.Id}");

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);
    }

    [Fact]
    public async Task UpdateAndDelete_UnknownId_AsEditor_ReturnsNotFound()
    {
        // Arrange
        using var editorClient = await _factory.CreateAuthenticatedClientAsync("editor@test.nl", "Test1234!");
        var dto = CreateValidProjectDto();

        // Act
        var putResponse = await editorClient.PutAsJsonAsync("/api/projects/99999", dto);
        var deleteResponse = await editorClient.DeleteAsync("/api/projects/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, putResponse.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, deleteResponse.StatusCode);
    }
}