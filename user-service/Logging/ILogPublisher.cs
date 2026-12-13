namespace UserService.Logging;

public interface ILogPublisher
{
    Task PublishAsync(LogEntry entry);
}
