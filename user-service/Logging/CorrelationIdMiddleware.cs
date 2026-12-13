namespace UserService.Logging;

public class CorrelationIdMiddleware(RequestDelegate next, ILogPublisher publisher)
{
    public const string HeaderName = "X-Correlation-ID";
    public const string ItemKey = "CorrelationId";

    public async Task InvokeAsync(HttpContext context)
    {
        var correlationId = context.Request.Headers[HeaderName].FirstOrDefault();
        if (string.IsNullOrWhiteSpace(correlationId))
        {
            correlationId = Guid.NewGuid().ToString();
        }

        context.Items[ItemKey] = correlationId;
        context.Response.OnStarting(() =>
        {
            context.Response.Headers[HeaderName] = correlationId;
            return Task.CompletedTask;
        });

        var method = context.Request.Method;
        var url = context.Request.Path.Value ?? "/";

        try
        {
            await next(context);
        }
        catch
        {
            await publisher.PublishAsync(
                LogEntry.Create("ERROR", url, correlationId, $"{method} - Internal server error"));
            throw;
        }

        var statusCode = context.Response.StatusCode;
        var level = statusCode switch
        {
            >= 500 => "ERROR",
            >= 400 => "WARN",
            _ => "INFO"
        };

        await publisher.PublishAsync(
            LogEntry.Create(level, url, correlationId, $"{method} - HTTP {statusCode}"));
    }
}

public static class CorrelationIdHttpContextExtensions
{
    public static string? GetCorrelationId(this HttpContext context) =>
        context.Items[CorrelationIdMiddleware.ItemKey] as string;
}
