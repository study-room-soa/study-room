namespace UserService.Logging;

public static class LoggingSetup
{
    public static IServiceCollection AddUserServiceLogging(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddSingleton(RabbitMqOptions.FromConfiguration(configuration));
        services.AddSingleton<ILogPublisher, RabbitMqLogPublisher>();
        services.AddHttpContextAccessor();

        return services;
    }

    public static WebApplication UseUserServiceLogging(this WebApplication app)
    {
        app.UseMiddleware<CorrelationIdMiddleware>();
        return app;
    }
}
