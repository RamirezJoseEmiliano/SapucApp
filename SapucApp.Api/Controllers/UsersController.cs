using System.IdentityModel.Tokens.Jwt;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SapucApp.Services;
using SapucApp.Services.DTOs;

namespace SapucApp.Api.Controllers;

[ApiController]
[Route("api/users")]
[Authorize] // todo este controller exige un token JWT válido
public class UsersController : ControllerBase
{
    private readonly UsuarioService _usuarioService;

    public UsersController(UsuarioService usuarioService)
    {
        _usuarioService = usuarioService;
    }

    // GET /api/users/me -> datos del usuario dueño del token
    [HttpGet("me")]
    public async Task<IActionResult> Me()
    {
        // El Id del usuario viaja en el claim "sub" del token (lo pusimos en GenerarToken).
        var sub = User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value;
        if (!int.TryParse(sub, out var usuarioId))
        {
            return Unauthorized(new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status401Unauthorized,
                Mensaje = "Token inválido."
            });
        }

        var perfil = await _usuarioService.ObtenerPerfilAsync(usuarioId);
        if (perfil is null)
        {
            return NotFound(new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status404NotFound,
                Mensaje = "El usuario ya no existe."
            });
        }

        return Ok(perfil);
    }
}