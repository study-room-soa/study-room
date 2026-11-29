using Microsoft.EntityFrameworkCore;

namespace UserService.Data;

public static class DatabaseSetup
{
    public static IServiceCollection AddUserDatabase(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration["DATABASE_URL"]
            ?? throw new InvalidOperationException("DATABASE_URL is not set.");

        services.AddDbContextPool<UserDbContext>(options => options.UseNpgsql(connectionString));

        return services;
    }

    public static WebApplication EnsureUserDatabaseCreated(this WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<UserDbContext>();
        db.Database.EnsureCreated();

        return app;
    }
}
