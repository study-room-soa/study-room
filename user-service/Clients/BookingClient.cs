using System.Net.Http.Headers;
using UserService.Errors;

namespace UserService.Clients;

public class BookingClient(HttpClient http, ILogger<BookingClient> logger) : IBookingClient
{
    public async Task DeleteUserBookingsAsync(int userId, string authorization, CancellationToken cancellationToken)
    {
        using var request = new HttpRequestMessage(HttpMethod.Delete, $"bookings/user/{userId}");
        request.Headers.Authorization = AuthenticationHeaderValue.Parse(authorization);

        try
        {
            using var response = await http.SendAsync(request, cancellationToken);

            if (!response.IsSuccessStatusCode)
            {
                logger.LogWarning("Booking Service returned {StatusCode} when deleting bookings of user {UserId}",
                    (int)response.StatusCode, userId);
                throw new ServiceUnavailableException("booking_service_unavailable");
            }
        }
        catch (Exception ex) when (ex is HttpRequestException or TaskCanceledException && !cancellationToken.IsCancellationRequested)
        {
            logger.LogWarning(ex, "Booking Service request failed");
            throw new ServiceUnavailableException("booking_service_unavailable");
        }
    }
}
