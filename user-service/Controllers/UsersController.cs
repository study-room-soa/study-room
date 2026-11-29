using Microsoft.AspNetCore.Mvc;
using UserService.Contracts.Requests;
using UserService.Contracts.Responses;
using UserService.Services;

namespace UserService.Controllers;

[ApiController]
[Route("users")]
[Produces("application/json")]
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

    /// <summary>Updates the name and email of a user.</summary>
    [HttpPut("{id:int}")]
    [ProducesResponseType<UserResponse>(StatusCodes.Status200OK)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status404NotFound)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<UserResponse>> Update(int id, UpdateUserRequest request, CancellationToken cancellationToken)
    {
        return Ok(await users.UpdateAsync(id, request, cancellationToken));
    }

    /// <summary>Changes the password of a user. Requires the current password.</summary>
    [HttpPut("{id:int}/password")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status400BadRequest)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> ChangePassword(int id, ChangePasswordRequest request, CancellationToken cancellationToken)
    {
        await users.ChangePasswordAsync(id, request, cancellationToken);
        return NoContent();
    }

    /// <summary>Deletes a user.</summary>
    [HttpDelete("{id:int}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType<ErrorResponse>(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        await users.DeleteAsync(id, cancellationToken);
        return NoContent();
    }
}
