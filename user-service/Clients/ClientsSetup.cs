namespace UserService.Clients;

public static class ClientsSetup
{
    public static IServiceCollection AddUserServiceClients(this IServiceCollection services, IConfiguration configuration)
    {
        var bookingUrl = configuration["BOOKING_SERVICE_URL"]
            ?? throw new InvalidOperationException("BOOKING_SERVICE_URL is not set.");

        services.AddTransient<CorrelationIdHandler>();

        services.AddHttpClient<IBookingClient, BookingClient>(client =>
            {
                client.BaseAddress = new Uri(bookingUrl.TrimEnd('/') + "/");
                client.Timeout = TimeSpan.FromSeconds(5);
            })
            .AddHttpMessageHandler<CorrelationIdHandler>();

        return services;
    }
}
