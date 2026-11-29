using System.Text;
using Microsoft.IdentityModel.Tokens;

namespace UserService.Auth;

public class JwtOptions
{
    public const int MinSecretBytes = 32;

    public required string Secret { get; init; }
    public required int ExpiresMinutes { get; init; }

    public SymmetricSecurityKey SigningKey => new(Encoding.UTF8.GetBytes(Secret));

    public static JwtOptions FromConfiguration(IConfiguration configuration)
    {
        var secret = configuration["JWT_SECRET"]
            ?? throw new InvalidOperationException("JWT_SECRET is not set.");

        if (Encoding.UTF8.GetByteCount(secret) < MinSecretBytes)
        {
            throw new InvalidOperationException($"JWT_SECRET must be at least {MinSecretBytes} bytes long.");
        }

        var expiresMinutes = int.TryParse(configuration["JWT_EXPIRES_MIN"], out var minutes) && minutes > 0
            ? minutes
            : 60;

        return new JwtOptions { Secret = secret, ExpiresMinutes = expiresMinutes };
    }
}
