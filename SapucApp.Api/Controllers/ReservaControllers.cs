using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SapucApp.Api.Extensions;
using SapucApp.Entities.Enums;
using SapucApp.Services;
using SapucApp.Services.DTOs;

namespace SapucApp.Api.Controllers;

[ApiController]
[Route("api/reservas")]
[Authorize] // todas las rutas de reservas necesitan estar logueado
public class ReservasController : ControllerBase
{
    private const string RolTurista = nameof(RolUsuario.Turista);
    private const string RolPrestador = nameof(RolUsuario.Prestador);

    private readonly ReservaService _reservaService;

    public ReservasController(ReservaService reservaService)
    {
        _reservaService = reservaService;
    }

    // POST /api/reservas  { "servicioId": 1, "fecha": "2027-01-20", "cantidadLugares": 2 }
    [HttpPost]
    [Authorize(Roles = RolTurista)]
    public async Task<IActionResult> Crear([FromBody] CrearReservaDto dto)
    {
        var turistaId = User.ObtenerUsuarioId();
        if (turistaId is null)
        {
            return Unauthorized();
        }

        var (data, error) = await _reservaService.CrearAsync(turistaId.Value, dto);
        if (error is not null)
        {
            return StatusCode(error.StatusCode, error);
        }

        return StatusCode(StatusCodes.Status201Created, data);
    }

    // GET /api/reservas/mias -> reservas del turista logueado
    [HttpGet("mias")]
    [Authorize(Roles = RolTurista)]
    public async Task<IActionResult> MisReservas()
    {
        var turistaId = User.ObtenerUsuarioId();
        if (turistaId is null)
        {
            return Unauthorized();
        }

        return Ok(await _reservaService.ListarDeTuristaAsync(turistaId.Value));
    }

    // GET /api/reservas/recibidas?estado=Pendiente -> reservas de los servicios del prestador
    [HttpGet("recibidas")]
    [Authorize(Roles = RolPrestador)]
    public async Task<IActionResult> Recibidas([FromQuery] EstadoReserva? estado)
    {
        var prestadorId = User.ObtenerUsuarioId();
        if (prestadorId is null)
        {
            return Unauthorized();
        }

        return Ok(await _reservaService.ListarRecibidasAsync(prestadorId.Value, estado));
    }

    // PATCH /api/reservas/5/estado  { "confirmar": true } -> confirmar o rechazar
    [HttpPatch("{id:int}/estado")]
    [Authorize(Roles = RolPrestador)]
    public async Task<IActionResult> CambiarEstado(int id, [FromBody] CambiarEstadoReservaDto dto)
    {
        var prestadorId = User.ObtenerUsuarioId();
        if (prestadorId is null)
        {
            return Unauthorized();
        }

        var (data, error) = await _reservaService.CambiarEstadoAsync(prestadorId.Value, id, dto.Confirmar);
        if (error is not null)
        {
            return StatusCode(error.StatusCode, error);
        }

        return Ok(data);
    }
}
