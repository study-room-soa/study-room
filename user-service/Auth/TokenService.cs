using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;
using UserService.Contracts.Responses;
using UserService.Domain;

namespace UserService.Auth;

public class TokenService(JwtOptions options)
{
    private readonly JsonWebTokenHandler _handler = new() { SetDefaultTimesOnTokenCreation = false };
    private readonly SigningCredentials _credentials = new(options.SigningKey, SecurityAlgorithms.HmacSha256);

    public TokenResponse CreateToken(User user)
    {
        var issuedAt = DateTime.UtcNow;
        var expiresAt = issuedAt.AddMinutes(options.ExpiresMinutes);

        var token = _handler.CreateToken(new SecurityTokenDescriptor
        {
            Claims = new Dictionary<string, object>
            {
                [JwtClaimNames.Sub] = user.Id.ToString(),
                [JwtClaimNames.Name] = user.Name
            },
            IssuedAt = issuedAt,
            Expires = expiresAt,
            SigningCredentials = _credentials
        });

        return new TokenResponse(token, expiresAt);
    }
}
