using Microsoft.AspNetCore.Identity;
using System.Security.Claims;

namespace WebApplication1.Features.Authenticatie;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth").WithTags("Authentication");

        // Register role "Gast" automatisch bij registratie
        group.MapPost("/register", async (
            RegisterDto dto,
            UserManager<IdentityUser> userManager,
            RoleManager<IdentityRole> roleManager) =>
        {
            if (string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Password))
            {
                return Results.BadRequest(new { message = "Email and password are required." });
            }

            var user = new IdentityUser
            {
                UserName = dto.Email,
                Email = dto.Email
            };

            var createResult = await userManager.CreateAsync(user, dto.Password);
            if (!createResult.Succeeded)
            {
                return Results.ValidationProblem(
                    createResult.Errors.ToDictionary(
                        e => e.Code,
                        e => new[] { e.Description }));
            }

            if (!await roleManager.RoleExistsAsync("Gast"))
            {
                await roleManager.CreateAsync(new IdentityRole("Gast"));
            }

            var roleResult = await userManager.AddToRoleAsync(user, "Gast");
            if (!roleResult.Succeeded)
            {
                return Results.BadRequest(roleResult.Errors);
            }

            return Results.Ok(new { message = "Registration successful." });
        }).WithOrder(-1).ExcludeFromDescription();

        group.MapIdentityApi<IdentityUser>();

       // Current authenticated user info + roles
        group.MapGet("/me", (ClaimsPrincipal user) =>
        {
            var id = user.FindFirstValue(ClaimTypes.NameIdentifier) ?? string.Empty;
            var email = user.FindFirstValue(ClaimTypes.Email) ?? user.Identity?.Name ?? string.Empty;
            var roles = user.FindAll(ClaimTypes.Role).Select(c => c.Value).ToList();
            return Results.Ok(new UserInfoDto(id, email, roles));
        }).RequireAuthorization();

        // Logout endpoint
        group.MapPost("/logout", async (SignInManager<IdentityUser> signInManager) =>
        {
            await signInManager.SignOutAsync();
            return Results.Ok(new { message = "Logout successful." });
        }).RequireAuthorization();

        // Endpoint to assign Editor role to a user, only accessible by Admins
        group.MapPost("/assign-editor", async (PromoteGastDto dto, UserManager<IdentityUser> userManager, RoleManager<IdentityRole> roleManager) =>
        {
            if (string.IsNullOrWhiteSpace(dto.Email))
            {
                return Results.BadRequest(new { message = "Email is required." });
            }

            var user = await userManager.FindByEmailAsync(dto.Email);
            if (user == null)
            {
                return Results.NotFound(new { message = "User not found." });
            }

            if (!await roleManager.RoleExistsAsync("Editor"))
            {
                await roleManager.CreateAsync(new IdentityRole("Editor"));
            }

            if (!await userManager.IsInRoleAsync(user, "Editor"))
            {
                var result = await userManager.AddToRoleAsync(user, "Editor");
                if (!result.Succeeded)
                {
                    return Results.BadRequest(result.Errors);
                }
            }

            return Results.Ok(new { message = "User assigned to Editor role successfully." });
        }).RequireAuthorization("RequireAdmin");

        // Roles endpoint
        group.MapGet("/roles", (ClaimsPrincipal user) =>
        {
            var roles = user.FindAll(ClaimTypes.Role).Select(c => c.Value);
            return Results.Ok(roles);
        }).RequireAuthorization();
    }
}