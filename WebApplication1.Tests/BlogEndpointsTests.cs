using System.Net;
using System.Net.Http.Json;
using WebApplication1.Models.Dtos;

namespace WebApplication1.Tests;

public class BlogEndpointsTests : IClassFixture<CustomWebApplicationFactory>
{
    private readonly CustomWebApplicationFactory _factory;

    public BlogEndpointsTests(CustomWebApplicationFactory factory)
    {
        _factory = factory;
    }

    private static UpsertBlogDto CreateValidBlogDto(string title = "Nieuwe Blogpost") =>
        new(
            Title: title,
            Inhoud: "Dit is een uitgebreide testinhoud voor een blogartikel.",
            PublicatieDatum: new DateTime(2026, 11, 22, 12, 0, 0, DateTimeKind.Utc)
        );

    [Fact]
    public async Task GetAllBlogs_Anonymous_ReturnsOkAndList()
    {
        // Arrange
        using var client = _factory.CreateClient();

        // Act
        var response = await client.GetAsync("/api/blogs");

        // Assert
        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        var blogs = await response.Content.ReadFromJsonAsync<List<BlogDto>>();
        Assert.NotNull(blogs);
    }

    [Fact]
    public async Task GetBlogById_UnknownId_ReturnsNotFound()
    {
        // Arrange
        using var client = _factory.CreateClient();

        // Act
        var response = await client.GetAsync("/api/blogs/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }

    [Fact]
    public async Task WriteEndpoints_Anonymous_ReturnsUnauthorized()
    {
        // Arrange
        using var client = _factory.CreateClient();
        var dto = CreateValidBlogDto();

        // Act
        var postResponse = await client.PostAsJsonAsync("/api/blogs", dto);
        var putResponse = await client.PutAsJsonAsync("/api/blogs/1", dto);
        var deleteResponse = await client.DeleteAsync("/api/blogs/1");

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
        var dto = CreateValidBlogDto();

        // Act
        var postResponse = await gastClient.PostAsJsonAsync("/api/blogs", dto);
        var putResponse = await gastClient.PutAsJsonAsync("/api/blogs/1", dto);
        var deleteResponse = await gastClient.DeleteAsync("/api/blogs/1");

        // Assert
        Assert.Equal(HttpStatusCode.Forbidden, postResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, putResponse.StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden, deleteResponse.StatusCode);
    }

    [Fact]
    public async Task CreateBlog_InvalidInput_ReturnsBadRequest()
    {
        // Arrange
        using var editorClient = await _factory.CreateAuthenticatedClientAsync("editor@test.nl", "Test1234!");
        var invalidDto = CreateValidBlogDto(title: "");

        // Act
        var response = await editorClient.PostAsJsonAsync("/api/blogs", invalidDto);

        // Assert
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
    }

    [Fact]
    public async Task CrudLifecycle_AsEditor_CreatesUpdatesAndDeletesBlog()
    {
        // Arrange
        using var editorClient = await _factory.CreateAuthenticatedClientAsync("editor@test.nl", "Test1234!");
        using var anonClient = _factory.CreateClient();
        var createDto = CreateValidBlogDto("Originele Blog");

        // Act & Assert 1: POST (Create)
        var createResponse = await editorClient.PostAsJsonAsync("/api/blogs", createDto);
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var createdBlog = await createResponse.Content.ReadFromJsonAsync<BlogDto>();
        Assert.NotNull(createdBlog);
        Assert.Equal("Originele Blog", createdBlog.Title);

        var getAfterCreate = await anonClient.GetAsync($"/api/blogs/{createdBlog.Id}");
        Assert.Equal(HttpStatusCode.OK, getAfterCreate.StatusCode);

        // Act & Assert 2: PUT (Update)
        var updateDto = CreateValidBlogDto("Bijgewerkte Blog");
        var updateResponse = await editorClient.PutAsJsonAsync($"/api/blogs/{createdBlog.Id}", updateDto);
        Assert.Equal(HttpStatusCode.NoContent, updateResponse.StatusCode);

        var updatedBlog = await anonClient.GetFromJsonAsync<BlogDto>($"/api/blogs/{createdBlog.Id}");
        Assert.NotNull(updatedBlog);
        Assert.Equal("Bijgewerkte Blog", updatedBlog.Title);

        // Act & Assert 3: DELETE
        var deleteResponse = await editorClient.DeleteAsync($"/api/blogs/{createdBlog.Id}");
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);

        var getAfterDelete = await anonClient.GetAsync($"/api/blogs/{createdBlog.Id}");
        Assert.Equal(HttpStatusCode.NotFound, getAfterDelete.StatusCode);
    }

    [Fact]
    public async Task CreateAndDeleteBlog_AsAdmin_Succeeds()
    {
        // Arrange
        using var adminClient = await _factory.CreateAuthenticatedClientAsync("admin@test.nl", "Test1234!");
        var dto = CreateValidBlogDto("Admin Blog");

        // Act
        var createResponse = await adminClient.PostAsJsonAsync("/api/blogs", dto);
        Assert.Equal(HttpStatusCode.Created, createResponse.StatusCode);

        var created = await createResponse.Content.ReadFromJsonAsync<BlogDto>();
        Assert.NotNull(created);

        var deleteResponse = await adminClient.DeleteAsync($"/api/blogs/{created.Id}");

        // Assert
        Assert.Equal(HttpStatusCode.NoContent, deleteResponse.StatusCode);
    }

    [Fact]
    public async Task UpdateAndDelete_UnknownId_AsEditor_ReturnsNotFound()
    {
        // Arrange
        using var editorClient = await _factory.CreateAuthenticatedClientAsync("editor@test.nl", "Test1234!");
        var dto = CreateValidBlogDto();

        // Act
        var putResponse = await editorClient.PutAsJsonAsync("/api/blogs/99999", dto);
        var deleteResponse = await editorClient.DeleteAsync("/api/blogs/99999");

        // Assert
        Assert.Equal(HttpStatusCode.NotFound, putResponse.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, deleteResponse.StatusCode);
    }
}