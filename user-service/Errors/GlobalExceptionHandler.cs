using Microsoft.AspNetCore.Diagnostics;
using UserService.Contracts.Responses;

namespace UserService.Errors;

public class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        var (statusCode, code) = exception switch
        {
            AppException app => (app.StatusCode, app.Code),
            _ => (StatusCodes.Status500InternalServerError, "internal_error")
        };

        if (statusCode == StatusCodes.Status500InternalServerError)
        {
            logger.LogError(exception, "Unhandled exception");
        }

        httpContext.Response.StatusCode = statusCode;
        if (statusCode == StatusCodes.Status401Unauthorized)
        {
            httpContext.Response.Headers.WWWAuthenticate = "Bearer";
        }

        await httpContext.Response.WriteAsJsonAsync(new ErrorResponse(code), cancellationToken);
        return true;
    }
}
