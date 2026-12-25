namespace UserService.Heartbeat;

public static class HeartbeatSetup
{
    private const string UrlPrefix = "HEARTBEAT_URL_";

    public static IServiceCollection AddUserServiceHeartbeat(this IServiceCollection services, IConfiguration configuration)
    {
        var urls = configuration.AsEnumerable()
            .Where(entry => entry.Key.StartsWith(UrlPrefix, StringComparison.Ordinal)
                && !string.IsNullOrWhiteSpace(entry.Value))
            .Select(entry => entry.Value!.TrimEnd('/') + "/heartbeats")
            .ToArray();

        services.AddSingleton(new HeartbeatOptions(urls));
        services.AddHttpClient(HeartbeatSender.ClientName, client => client.Timeout = TimeSpan.FromSeconds(90))
            .RemoveAllLoggers();
        services.AddHostedService<HeartbeatSender>();

        return services;
    }
}
