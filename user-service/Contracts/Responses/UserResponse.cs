using UserService.Domain;

namespace UserService.Contracts.Responses;

public record UserResponse(int Id, string Name, string Email, DateTime CreatedAt)
{
    public static UserResponse From(User user) =>
        new(user.Id, user.Name, user.Email, user.CreatedAt);
}
