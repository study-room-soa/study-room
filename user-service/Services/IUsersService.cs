using UserService.Contracts.Requests;
using UserService.Contracts.Responses;

namespace UserService.Services;

public interface IUsersService
{
    Task<IReadOnlyList<UserResponse>> GetAllAsync(CancellationToken cancellationToken);
    Task<UserResponse> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<UserResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken);
    Task<TokenResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken);
    Task<UserResponse> UpdateAsync(int currentUserId, int id, UpdateUserRequest request, CancellationToken cancellationToken);
    Task ChangePasswordAsync(int currentUserId, int id, ChangePasswordRequest request, CancellationToken cancellationToken);
    Task DeleteAsync(int currentUserId, int id, string authorization, CancellationToken cancellationToken);
}
