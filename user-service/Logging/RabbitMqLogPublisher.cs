using System.Text.Encodings.Web;
using System.Text.Json;
using RabbitMQ.Client;

namespace UserService.Logging;

public sealed class RabbitMqLogPublisher(RabbitMqOptions options, ILogger<RabbitMqLogPublisher> logger)
    : ILogPublisher, IAsyncDisposable
{
    private static readonly JsonSerializerOptions JsonOptions = new(JsonSerializerDefaults.Web)
    {
        Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping
    };

    private static readonly BasicProperties MessageProperties = new()
    {
        ContentType = "application/json",
        DeliveryMode = DeliveryModes.Persistent
    };

    private readonly SemaphoreSlim _lock = new(1, 1);
    private IConnection? _connection;
    private IChannel? _channel;

    public async Task PublishAsync(LogEntry entry)
    {
        var body = JsonSerializer.SerializeToUtf8Bytes(entry, JsonOptions);

        await _lock.WaitAsync();
        try
        {
            var channel = await GetChannelAsync();
            await channel.BasicPublishAsync(
                exchange: options.Exchange,
                routingKey: string.Empty,
                mandatory: false,
                basicProperties: MessageProperties,
                body: body);
        }
        catch (Exception ex)
        {
            logger.LogWarning(ex, "Failed to publish log to RabbitMQ");
            await CloseAsync();
        }
        finally
        {
            _lock.Release();
        }
    }

    private async Task<IChannel> GetChannelAsync()
    {
        if (_channel is { IsOpen: true })
        {
            return _channel;
        }

        await CloseAsync();

        var factory = new ConnectionFactory
        {
            HostName = options.Host,
            Port = options.Port,
            UserName = options.User,
            Password = options.Password,
            ClientProvidedName = LogEntry.ServiceName,
            RequestedConnectionTimeout = TimeSpan.FromSeconds(3)
        };

        _connection = await factory.CreateConnectionAsync();
        _channel = await _connection.CreateChannelAsync();

        await _channel.ExchangeDeclareAsync(options.Exchange, ExchangeType.Fanout, durable: true, autoDelete: false);
        await _channel.QueueDeclareAsync(options.Queue, durable: true, exclusive: false, autoDelete: false);
        await _channel.QueueBindAsync(options.Queue, options.Exchange, routingKey: string.Empty);

        return _channel;
    }

    private async Task CloseAsync()
    {
        try
        {
            if (_channel is not null)
            {
                await _channel.DisposeAsync();
            }

            if (_connection is not null)
            {
                await _connection.DisposeAsync();
            }
        }
        catch (Exception ex)
        {
            logger.LogDebug(ex, "Error while closing RabbitMQ connection");
        }
        finally
        {
            _channel = null;
            _connection = null;
        }
    }

    public async ValueTask DisposeAsync()
    {
        await CloseAsync();
        _lock.Dispose();
    }
}
