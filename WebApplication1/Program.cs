using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using WebApplication1.Data;
using WebApplication1.Features.Authenticatie;
using WebApplication1.Features.Blogs;
using WebApplication1.Features.Projects;
using WebApplication1.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddValidation();

// 1. Datalaag (SQL Server via ConnectionString uit configuratie / environment variables)
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

// 2. ASP.NET Core Identity + Identity API Endpoints (with Roles)
builder.Services.AddIdentityApiEndpoints<IdentityUser>()
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<ApplicationDbContext>();

// 3. Veilige Cookie-instellingen (HttpOnly, SameSite, Secure in productie, 401/403 statuscodes)
builder.Services.ConfigureApplicationCookie(options =>
{
    options.Cookie.HttpOnly = true;
    options.Cookie.SameSite = SameSiteMode.Lax;
    options.Cookie.SecurePolicy = builder.Environment.IsDevelopment()
        ? CookieSecurePolicy.SameAsRequest
        : CookieSecurePolicy.Always;

    options.Events.OnRedirectToLogin = context =>
    {
        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
        return Task.CompletedTask;
    };
    options.Events.OnRedirectToAccessDenied = context =>
    {
        context.Response.StatusCode = StatusCodes.Status403Forbidden;
        return Task.CompletedTask;
    };
});

// 4. Forwarded Headers voor Nginx (Docker) en Azure Container Apps reverse proxy
builder.Services.Configure<ForwardedHeadersOptions>(options =>
{
    options.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    options.KnownNetworks.Clear();
    options.KnownProxies.Clear();
});

// 5. RBAC Policies
builder.Services.AddAuthorizationBuilder()
    .AddPolicy("RequireEditorOrAdminRole", policy => policy.RequireRole("Editor", "Admin"))
    .AddPolicy("RequireAdmin", policy => policy.RequireRole("Admin"));

// 6. Services registreren
builder.Services.AddScoped<IProjectService, ProjectService>();
builder.Services.AddScoped<IBlogService, BlogService>();

var app = builder.Build();

// 7. Database migraties uitvoeren en standaard rollen aanmaken bij opstarten
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    var db = services.GetRequiredService<ApplicationDbContext>();
    if (db.Database.IsRelational()) {
        await db.Database.MigrateAsync();
    }
    else {
        await db.Database.EnsureCreatedAsync();
    }

    var roleManager = services.GetRequiredService<RoleManager<IdentityRole>>();
    string[] roles = ["Gast", "Editor", "Admin"];
    foreach (var role in roles)
    {
        if (!await roleManager.RoleExistsAsync(role))
        {
            await roleManager.CreateAsync(new IdentityRole(role));
        }
    }
}

app.UseForwardedHeaders();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}
else
{
    app.UseHttpsRedirection();
}

app.UseAuthentication();
app.UseAuthorization();

// 8. CSRF-bescherming voor schrijvende API-requests (POST, PUT, PATCH, DELETE)
app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/api") &&
        !HttpMethods.IsGet(context.Request.Method) &&
        !HttpMethods.IsHead(context.Request.Method) &&
        !HttpMethods.IsOptions(context.Request.Method))
    {
        if (!context.Request.Headers.ContainsKey("X-Requested-With"))
        {
            context.Response.StatusCode = StatusCodes.Status403Forbidden;
            await context.Response.WriteAsJsonAsync(new
            {
                message = "CSRF protection: missing X-Requested-With header."
            });
            return;
        }
    }

    await next();
});

// 9. Minimal API endpoints
app.MapAuthEndpoints();
app.MapProjectEndpoints();
app.MapBlogEndpoints();

app.Run();