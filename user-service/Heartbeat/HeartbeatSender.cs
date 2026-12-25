using UserService.Logging;

namespace UserService.Heartbeat;

public class HeartbeatSender(
    IHttpClientFactory httpClientFactory,
    HeartbeatOptions options,
    ILogger<HeartbeatSender> logger) : BackgroundService
{
    public const string ClientName = "heartbeat";

    private static readonly TimeSpan Interval = TimeSpan.FromSeconds(30);

    // Vsak monitor ima svojo zanko, da počasen monitor ne zadržuje ostalih.
    protected override Task ExecuteAsync(CancellationToken stoppingToken) =>
        Task.WhenAll(options.Urls.Select(url => RunAsync(url, stoppingToken)));

    private async Task RunAsync(string url, CancellationToken stoppingToken)
    {
        while (!stoppingToken.IsCancellationRequested)
        {
            await SendAsync(url, stoppingToken);
            await Task.Delay(Interval, stoppingToken);
        }
    }

    private async Task SendAsync(string url, CancellationToken stoppingToken)
    {
        try
        {
            using var client = httpClientFactory.CreateClient(ClientName);
            using var response = await client.PostAsJsonAsync(
                url, new { imeStoritve = LogEntry.ServiceName, status = "UP" }, stoppingToken);
            response.EnsureSuccessStatusCode();
        }
        catch (Exception ex) when (!stoppingToken.IsCancellationRequested)
        {
            logger.LogWarning("Heartbeat request to {Url} failed: {Message}", url, ex.Message);
        }
    }
}
