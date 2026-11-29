using System.ComponentModel.DataAnnotations;

namespace UserService.Contracts.Requests;

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);
