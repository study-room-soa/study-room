using System.Security.Claims;
using UserService.Errors;

namespace UserService.Auth;

public static class ClaimsPrincipalExtensions
{
    public static int GetUserId(this ClaimsPrincipal principal)
    {
        var sub = principal.FindFirstValue(JwtClaimNames.Sub);

        return int.TryParse(sub, out var id) && id > 0
            ? id
            : throw new UnauthorizedException("invalid_token");
    }
}
