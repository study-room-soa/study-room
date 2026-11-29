namespace UserService.Errors;

public abstract class AppException(int statusCode, string code) : Exception(code)
{
    public int StatusCode { get; } = statusCode;
    public string Code { get; } = code;
}

public class BadRequestException(string code) : AppException(StatusCodes.Status400BadRequest, code);

public class UnauthorizedException(string code) : AppException(StatusCodes.Status401Unauthorized, code);

public class ForbiddenException(string code) : AppException(StatusCodes.Status403Forbidden, code);

public class NotFoundException(string code) : AppException(StatusCodes.Status404NotFound, code);

public class ConflictException(string code) : AppException(StatusCodes.Status409Conflict, code);

public class ServiceUnavailableException(string code) : AppException(StatusCodes.Status503ServiceUnavailable, code);
