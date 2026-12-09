using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SapucApp.Api.Extensions;
using SapucApp.Entities.Enums;
using SapucApp.Services;
using SapucApp.Services.DTOs;

namespace SapucApp.Api.Controllers;

[ApiController]
[Route("api/servicios")]
public class ServiciosController : ControllerBase
{
    private const string RolPrestador = nameof(RolUsuario.Prestador);
    private const string RolAdmin = nameof(RolUsuario.Administrador);

    private readonly ServicioService _servicioService;

    public ServiciosController(ServicioService servicioService)
    {
        _servicioService = servicioService;
    }

    // GET /api/servicios?categoria=Pena&zona=Iberá&fecha=2027-01-09 -> catálogo público
    [HttpGet]
    [AllowAnonymous]
    public async Task<IActionResult> Catalogo(
        [FromQuery] CategoriaServicio? categoria,
        [FromQuery] string? zona,
        [FromQuery] DateOnly? fecha)
    {
        return Ok(await _servicioService.ListarCatalogoAsync(categoria, zona, fecha));
    }

    // GET /api/servicios/5 -> detalle (público si está aprobado; si no, solo dueño o admin)
    [HttpGet("{id:int}")]
    [AllowAnonymous]
    public async Task<IActionResult> Detalle(int id)
    {
        var servicio = await _servicioService.ObtenerDetalleAsync(
            id, User.ObtenerUsuarioId(), User.IsInRole(RolAdmin));

        if (servicio is null)
        {
            return NotFound(new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status404NotFound,
                Mensaje = "El servicio no existe."
            });
        }

        return Ok(servicio);
    }

    // GET /api/servicios/mios -> servicios del prestador logueado
    [HttpGet("mios")]
    [Authorize(Roles = RolPrestador)]
    public async Task<IActionResult> MisServicios()
    {
        var prestadorId = User.ObtenerUsuarioId();
        if (prestadorId is null)
        {
            return Unauthorized();
        }

        return Ok(await _servicioService.ListarDePrestadorAsync(prestadorId.Value));
    }

    // POST /api/servicios -> el prestador publica un servicio (queda Pendiente)
    [HttpPost]
    [Authorize(Roles = RolPrestador)]
    public async Task<IActionResult> Crear([FromBody] CrearServicioDto dto)
    {
        var prestadorId = User.ObtenerUsuarioId();
        if (prestadorId is null)
        {
            return Unauthorized();
        }

        var (data, error) = await _servicioService.CrearAsync(prestadorId.Value, dto);
        if (error is not null)
        {
            return StatusCode(error.StatusCode, error);
        }

        return CreatedAtAction(nameof(Detalle), new { id = data!.Id }, data);
    }

    // GET /api/servicios/pendientes -> lo que falta moderar (admin)
    [HttpGet("pendientes")]
    [Authorize(Roles = RolAdmin)]
    public async Task<IActionResult> Pendientes()
    {
        return Ok(await _servicioService.ListarPendientesAsync());
    }

    // PATCH /api/servicios/5/moderacion  { "aprobar": true } -> aprobar o rechazar (admin)
    [HttpPatch("{id:int}/moderacion")]
    [Authorize(Roles = RolAdmin)]
    public async Task<IActionResult> Moderar(int id, [FromBody] ModerarServicioDto dto)
    {
        var (data, error) = await _servicioService.ModerarAsync(id, dto.Aprobar);
        if (error is not null)
        {
            return StatusCode(error.StatusCode, error);
        }

        return Ok(data);
    }
}
