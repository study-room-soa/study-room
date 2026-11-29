using System.Reflection;
using Microsoft.OpenApi;

namespace UserService.OpenApi;

public static class SwaggerSetup
{
    public static IServiceCollection AddUserServiceOpenApi(this IServiceCollection services)
    {
        services.AddEndpointsApiExplorer();
        services.AddSwaggerGen(options =>
        {
            options.SwaggerDoc("v1", new OpenApiInfo
            {
                Title = "User Service",
                Description = "Microservice for user registration, login (JWT) and user management.",
                Version = "1.0.0"
            });

            options.AddSecurityDefinition(BearerSecurityFilter.SchemeName, new OpenApiSecurityScheme
            {
                Type = SecuritySchemeType.Http,
                Scheme = "bearer",
                BearerFormat = "JWT",
                Description = "JWT from POST /users/login."
            });
            options.OperationFilter<BearerSecurityFilter>();

            var xmlFile = $"{Assembly.GetExecutingAssembly().GetName().Name}.xml";
            options.IncludeXmlComments(Path.Combine(AppContext.BaseDirectory, xmlFile));
        });

        return services;
    }

    public static WebApplication UseUserServiceOpenApi(this WebApplication app)
    {
        app.UseSwagger(options => options.RouteTemplate = "openapi/{documentName}.json");
        app.UseSwaggerUI(options =>
        {
            options.SwaggerEndpoint("/openapi/v1.json", "User Service v1");
            options.RoutePrefix = "swagger";
        });

        return app;
    }
}
