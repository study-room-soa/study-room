using System.ComponentModel.DataAnnotations;

namespace UserService.Contracts.Requests;

public record UpdateUserRequest(
    [Required, StringLength(100, MinimumLength = 1)] string Name,
    [Required, EmailAddress, StringLength(254)] string Email);
