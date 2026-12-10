using Microsoft.AspNetCore.Mvc;
using SapucApp.Services.DTOs;
using SapucApp.Services;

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

    // Manda el link para crear una contraseña nueva. Responde 200 exista o no la cuenta,
    // para no revelar qué emails están registrados.
    [HttpPost("olvide-contrasena")]
    public async Task<IActionResult> OlvideContrasena([FromBody] OlvideContrasenaRequestDto dto)
    {
        var (data, error) = await _authService.OlvideContrasenaAsync(dto);
        if (error is not null)
        {
            return StatusCode(error.StatusCode, error);
        }

        return Ok(data);
    }

    // Guarda la contraseña nueva con el email y el token del link. 410 si el link ya no sirve.
    [HttpPost("restablecer-contrasena")]
    public async Task<IActionResult> RestablecerContrasena([FromBody] RestablecerContrasenaRequestDto dto)
    {
        var (data, error) = await _authService.RestablecerContrasenaAsync(dto);
        if (error is not null)
        {
            return StatusCode(error.StatusCode, error);
        }

        return Ok(data);
    }
}