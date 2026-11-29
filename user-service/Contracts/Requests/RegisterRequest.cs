using System.ComponentModel.DataAnnotations;

namespace UserService.Contracts.Requests;

public record RegisterRequest(
    [Required, StringLength(100, MinimumLength = 1)] string Name,
    [Required, EmailAddress, StringLength(254)] string Email,
    [Required, StringLength(72, MinimumLength = 8)] string Password);
