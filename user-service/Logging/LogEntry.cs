using System.Globalization;

namespace UserService.Logging;

public record LogEntry(
    string Timestamp,
    string Level,
    string Url,
    string CorrelationId,
    string Service,
    string Message)
{
    public const string ServiceName = "user-service";

    public static LogEntry Create(string level, string url, string correlationId, string message) =>
        new(DateTimeOffset.UtcNow.ToString("yyyy-MM-dd'T'HH:mm:ss.ffffffzzz", CultureInfo.InvariantCulture),
            level, url, correlationId, ServiceName, message);
}
