namespace UserService.Clients;

public interface IBookingClient
{
    Task DeleteUserBookingsAsync(int userId, string authorization, CancellationToken cancellationToken);
}
