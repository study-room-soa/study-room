using UserService.Contracts.Requests;
using UserService.Contracts.Responses;

namespace UserService.Services;

public interface IUsersService
{
    Task<IReadOnlyList<UserResponse>> GetAllAsync(CancellationToken cancellationToken);
    Task<UserResponse> GetByIdAsync(int id, CancellationToken cancellationToken);
    Task<UserResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken);
    Task<UserResponse> UpdateAsync(int id, UpdateUserRequest request, CancellationToken cancellationToken);
    Task ChangePasswordAsync(int id, ChangePasswordRequest request, CancellationToken cancellationToken);
    Task DeleteAsync(int id, CancellationToken cancellationToken);
}
