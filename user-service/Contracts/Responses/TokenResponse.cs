namespace UserService.Contracts.Responses;

public record TokenResponse(string Token, DateTime ExpiresAt);
