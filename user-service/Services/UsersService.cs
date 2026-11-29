using Microsoft.EntityFrameworkCore;
using Npgsql;
using UserService.Auth;
using UserService.Clients;
using UserService.Contracts.Requests;
using UserService.Contracts.Responses;
using UserService.Data;
using UserService.Domain;
using UserService.Errors;

namespace UserService.Services;

public class UsersService(UserDbContext db, TokenService tokens, IBookingClient booking) : IUsersService
{
    public async Task<IReadOnlyList<UserResponse>> GetAllAsync(CancellationToken cancellationToken)
    {
        return await db.Users
            .AsNoTracking()
            .OrderBy(u => u.Id)
            .Select(u => new UserResponse(u.Id, u.Name, u.Email, u.CreatedAt))
            .ToListAsync(cancellationToken);
    }

    public async Task<UserResponse> GetByIdAsync(int id, CancellationToken cancellationToken)
    {
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, cancellationToken)
            ?? throw new NotFoundException("user_not_found");

        return UserResponse.From(user);
    }

    public async Task<UserResponse> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken)
    {
        var email = NormalizeEmail(request.Email);
        await EnsureEmailIsFreeAsync(email, null, cancellationToken);

        var user = new User
        {
            Name = request.Name.Trim(),
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password)
        };

        db.Users.Add(user);
        await SaveAsync(cancellationToken);

        return UserResponse.From(user);
    }

    public async Task<TokenResponse> LoginAsync(LoginRequest request, CancellationToken cancellationToken)
    {
        var email = NormalizeEmail(request.Email);
        var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Email == email, cancellationToken);

        if (user is null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
        {
            throw new UnauthorizedException("invalid_credentials");
        }

        return tokens.CreateToken(user);
    }

    public async Task<UserResponse> UpdateAsync(int currentUserId, int id, UpdateUserRequest request, CancellationToken cancellationToken)
    {
        EnsureSelf(currentUserId, id);
        var user = await FindAsync(id, cancellationToken);
        var email = NormalizeEmail(request.Email);
        await EnsureEmailIsFreeAsync(email, id, cancellationToken);

        user.Name = request.Name.Trim();
        user.Email = email;
        await SaveAsync(cancellationToken);

        return UserResponse.From(user);
    }

    public async Task ChangePasswordAsync(int currentUserId, int id, ChangePasswordRequest request, CancellationToken cancellationToken)
    {
        EnsureSelf(currentUserId, id);
        var user = await FindAsync(id, cancellationToken);

        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
        {
            throw new BadRequestException("invalid_current_password");
        }

        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        await SaveAsync(cancellationToken);
    }

    public async Task DeleteAsync(int currentUserId, int id, string authorization, CancellationToken cancellationToken)
    {
        EnsureSelf(currentUserId, id);
        var user = await FindAsync(id, cancellationToken);

        await booking.DeleteUserBookingsAsync(id, authorization, cancellationToken);

        db.Users.Remove(user);
        await SaveAsync(cancellationToken);
    }

    private static void EnsureSelf(int currentUserId, int id)
    {
        if (currentUserId != id)
        {
            throw new ForbiddenException("forbidden");
        }
    }

    private async Task<User> FindAsync(int id, CancellationToken cancellationToken)
    {
        return await db.Users.FindAsync([id], cancellationToken)
            ?? throw new NotFoundException("user_not_found");
    }

    private async Task EnsureEmailIsFreeAsync(string email, int? excludeId, CancellationToken cancellationToken)
    {
        var taken = await db.Users.AnyAsync(
            u => u.Email == email && (excludeId == null || u.Id != excludeId),
            cancellationToken);

        if (taken)
        {
            throw new ConflictException("email_taken");
        }
    }

    private async Task SaveAsync(CancellationToken cancellationToken)
    {
        try
        {
            await db.SaveChangesAsync(cancellationToken);
        }
        catch (DbUpdateException ex) when (ex.InnerException is PostgresException { SqlState: PostgresErrorCodes.UniqueViolation })
        {
            throw new ConflictException("email_taken");
        }
    }

    private static string NormalizeEmail(string email) => email.Trim().ToLowerInvariant();
}
