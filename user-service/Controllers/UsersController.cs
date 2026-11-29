using Microsoft.AspNetCore.Mvc;
using UserService.Auth;
using UserService.Contracts.Requests;
using UserService.Contracts.Responses;
using UserService.Services;

namespace UserService.Controllers;

[ApiController]
[Route("users")]
[Produces("application/json")]
[ProducesResponseType<ErrorResponse>(StatusCodes.Status401Unauthorized)]
public class UsersController(IUsersService users) : ControllerBase
{
    /// <summary>Returns all users.</summary>
    [HttpGet]
    [ProducesResponseType<IReadOnlyList<UserResponse>>(StatusCodes.Status200OK)]
    public async Task<ActionResult<IReadOnlyList<UserResponse>>> GetAll(CancellationToken cancellationToken)
    {
        return Ok(await users.GetAllAsync(cancellationToken));
    }

    /// <summary>Returns one user by id.</summary>
    [HttpGet("{id:int}")]
    [ProducesResponseType<UserResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<UserResponse>> GetById(int id, CancellationToken cancellationToken)
    {
        return Ok(await users.GetByIdAsync(id, cancellationToken));
    }

    /// <summary>Updates the name and email of the logged-in user.</summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType<UserResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<UserResponse>> Update(int id, UpdateUserRequest request, CancellationToken cancellationToken)
    {
        return Ok(await users.UpdateAsync(User.GetUserId(), id, request, cancellationToken));
    }

    /// <summary>Changes the password of the logged-in user. Requires the current password.</summary>
    [HttpPut("{id:int}/password")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ChangePassword(int id, ChangePasswordRequest request, CancellationToken cancellationToken)
    {
        await users.ChangePasswordAsync(User.GetUserId(), id, request, cancellationToken);
        return NoContent();
    }

    /// <summary>Deletes the logged-in user by id.</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status403Forbidden)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await users.DeleteAsync(User.GetUserId(), id, Request.Headers.Authorization.ToString(), cancellationToken);
        return NoContent();
    }

    /// <summary>Deletes the logged-in user (id is taken from the token's sub claim).</summary>
    [HttpDelete("me")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status503ServiceUnavailable)]
    public async Task<IActionResult> DeleteMe(CancellationToken cancellationToken)
    {
        var currentUserId = User.GetUserId();
        await users.DeleteAsync(currentUserId, currentUserId, Request.Headers.Authorization.ToString(), cancellationToken);
        return NoContent();
    }
}
