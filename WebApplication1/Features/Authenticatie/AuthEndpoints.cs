using Microsoft.AspNetCore.Identity;
using System.Security.Claims;

namespace WebApplication1.Features.Authenticatie;

public static class AuthEndpoints
{
    public static void MapAuthEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/auth").WithTags("Authentication");
        group.MapIdentityApi<IdentityUser>();

        //logout endpoint
        group.MapPost("/logout", async (SignInManager<IdentityUser> signInManager) =>
        {
            await signInManager.SignOutAsync();
            return Results.Ok(new { message = "Logout successful." });
        }).RequireAuthorization();

        //endpoint to assign editor role to a user, only accessible by Admins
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

        //roles endpoints
        group.MapGet("/roles", (ClaimsPrincipal user) => 
        {
            var roles = user.FindAll(ClaimTypes.Role).Select(c => c.Value);
            return Results.Ok(roles);
        }).RequireAuthorization();

    }
}