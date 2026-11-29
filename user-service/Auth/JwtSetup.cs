using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using UserService.Contracts.Responses;

namespace UserService.Auth;

public static class JwtSetup
{
    public static IServiceCollection AddUserServiceJwt(this IServiceCollection services, IConfiguration configuration)
    {
        var options = JwtOptions.FromConfiguration(configuration);
        services.AddSingleton(options);
        services.AddSingleton<TokenService>();

        services
            .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
            .AddJwtBearer(jwt =>
            {
                jwt.MapInboundClaims = false;
                jwt.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = false,
                    ValidateAudience = false,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = options.SigningKey,
                    ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
                    RequireExpirationTime = true,
                    ValidateLifetime = true,
                    ClockSkew = TimeSpan.Zero,
                    NameClaimType = JwtClaimNames.Name
                };
                jwt.Events = new JwtBearerEvents
                {
                    OnTokenValidated = context =>
                    {
                        var missingClaim = JwtClaimNames.Required.Any(claim => context.Principal?.FindFirst(claim) is null);
                        if (missingClaim)
                        {
                            context.Fail("Token is missing a required claim.");
                        }

                        return Task.CompletedTask;
                    },
                    OnChallenge = async context =>
                    {
                        context.HandleResponse();

                        var error = context.AuthenticateFailure switch
                        {
                            SecurityTokenExpiredException => "token_expired",
                            not null => "invalid_token",
                            null => "missing_token"
                        };

                        context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                        context.Response.Headers.WWWAuthenticate = "Bearer";
                        await context.Response.WriteAsJsonAsync(new ErrorResponse(error));
                    }
                };
            });

        services.AddAuthorizationBuilder()
            .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireAuthenticatedUser().Build());

        return services;
    }

    public static WebApplication UseUserServiceJwt(this WebApplication app)
    {
        app.UseAuthentication();
        app.UseAuthorization();
        return app;
    }
}
