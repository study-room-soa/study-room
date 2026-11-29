using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using UserService.Contracts.Responses;

namespace UserService.Errors;

public static class ErrorHandlingSetup
{
    public static IServiceCollection AddUserServiceErrors(this IServiceCollection services)
    {
        services.AddProblemDetails();
        services.AddExceptionHandler<GlobalExceptionHandler>();

        services.Configure<ApiBehaviorOptions>(options =>
        {
            options.InvalidModelStateResponseFactory = context =>
            {
                var fields = context.ModelState
                    .Where(entry => entry.Value?.Errors.Count > 0)
                    .ToDictionary(
                        entry => JsonNamingPolicy.CamelCase.ConvertName(entry.Key),
                        entry => entry.Value!.Errors.Select(error => error.ErrorMessage).ToArray());

                return new BadRequestObjectResult(new ErrorResponse("validation_failed", fields));
            };
        });

        return services;
    }

    public static WebApplication UseUserServiceErrors(this WebApplication app)
    {
        app.UseExceptionHandler();
        return app;
    }
}
