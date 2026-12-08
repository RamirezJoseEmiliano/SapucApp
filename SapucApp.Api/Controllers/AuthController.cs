using Microsoft.AspNetCore.Mvc;
using SapucApp.Api.DTOs;
using SapucApp.Api.Services;

namespace SapucApp.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly AuthService _authService;

    public AuthController(AuthService authService)
    {
        _authService = authService;
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequestDto dto)
    {
        var (data, error) = await _authService.RegisterAsync(dto);
        if (error is not null)
        {
            return StatusCode(error.StatusCode, error);
        }

        return StatusCode(StatusCodes.Status201Created, data);
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequestDto dto)
    {
        var (data, error) = await _authService.LoginAsync(dto);
        if (error is not null)
        {
            return StatusCode(error.StatusCode, error);
        }

        return Ok(data);
    }
}