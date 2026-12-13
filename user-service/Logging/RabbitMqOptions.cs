namespace UserService.Logging;

public class RabbitMqOptions
{
    public required string Host { get; init; }
    public required int Port { get; init; }
    public required string User { get; init; }
    public required string Password { get; init; }
    public required string Exchange { get; init; }
    public required string Queue { get; init; }

    public static RabbitMqOptions FromConfiguration(IConfiguration configuration)
    {
        var port = Required(configuration, "RABBITMQ_PORT");

        return new RabbitMqOptions
        {
            Host = Required(configuration, "RABBITMQ_HOST"),
            Port = int.TryParse(port, out var value)
                ? value
                : throw new InvalidOperationException("RABBITMQ_PORT must be a number."),
            User = Required(configuration, "RABBITMQ_USER"),
            Password = Required(configuration, "RABBITMQ_PASSWORD"),
            Exchange = Required(configuration, "RABBITMQ_EXCHANGE"),
            Queue = Required(configuration, "RABBITMQ_QUEUE")
        };
    }

    private static string Required(IConfiguration configuration, string key) =>
        configuration[key] ?? throw new InvalidOperationException($"{key} is not set.");
}
