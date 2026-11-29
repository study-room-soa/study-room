using System.ComponentModel.DataAnnotations;

namespace UserService.Contracts.Requests;

public record ChangePasswordRequest(
    [Required] string CurrentPassword,
    [Required, StringLength(72, MinimumLength = 8)] string NewPassword);
