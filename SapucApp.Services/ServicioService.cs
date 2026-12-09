using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using SapucApp.Data;
using SapucApp.Entities.Enums;
using SapucApp.Entities.Models;
using SapucApp.Services.DTOs;

namespace SapucApp.Services;

public class ServicioService
{
    private readonly AppDbContext _db;

    public ServicioService(AppDbContext db)
    {
        _db = db;
    }

    // ===== Catálogo público: solo aprobados, activos y de prestadores con cuenta activa =====
    public async Task<List<ServicioResponseDto>> ListarCatalogoAsync(
        CategoriaServicio? categoria, string? zona, DateOnly? fecha)
    {
        var query = ConsultaBase().Where(s =>
            s.EstadoModeracion == EstadoServicio.Aprobado &&
            s.EstadoPublicacion == EstadoPublicacion.Activa &&
            s.Prestador.EstadoCuenta == EstadoCuenta.Activa);

        if (categoria is not null)
        {
            query = query.Where(s => s.Categoria == categoria.Value);
        }

        if (!string.IsNullOrWhiteSpace(zona))
        {
            var zonaBuscada = zona.Trim();
            query = query.Where(s => s.Zona.Contains(zonaBuscada));
        }

        // Si mandan fecha, solo los que tienen disponibilidad cargada ese día.
        if (fecha is not null)
        {
            query = query.Where(s => s.Disponibilidades.Any(d => d.Fecha == fecha.Value));
        }

        var servicios = await query.OrderBy(s => s.Titulo).ToListAsync();
        return await MapearAsync(servicios, fecha);
    }

    // ===== Detalle =====
    // Un servicio no aprobado o pausado solo lo ve su dueño o un administrador.
    public async Task<ServicioResponseDto?> ObtenerDetalleAsync(int id, int? usuarioId, bool esAdmin)
    {
        var servicio = await ConsultaBase().FirstOrDefaultAsync(s => s.Id == id);
        if (servicio is null)
        {
            return null;
        }

        bool esPublico =
            servicio.EstadoModeracion == EstadoServicio.Aprobado &&
            servicio.EstadoPublicacion == EstadoPublicacion.Activa &&
            servicio.Prestador.EstadoCuenta == EstadoCuenta.Activa;

        if (!esPublico && !esAdmin && servicio.PrestadorId != usuarioId)
        {
            return null; // para el resto es como si no existiera
        }

        var lista = await MapearAsync([servicio], null);
        return lista[0];
    }

    // ===== Crear (Prestador). Queda Pendiente hasta que lo apruebe un admin =====
    public async Task<(ServicioResponseDto? Data, ErrorResponseDto? Error)> CrearAsync(int prestadorId, CrearServicioDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Titulo) ||
            string.IsNullOrWhiteSpace(dto.Descripcion) ||
            string.IsNullOrWhiteSpace(dto.Zona))
        {
            return (null, Error(StatusCodes.Status400BadRequest,
                "El título, la descripción y la zona no pueden estar vacíos."));
        }

        var hoy = DateOnly.FromDateTime(DateTime.Now);
        if (dto.Disponibilidades.Any(d => d.Fecha < hoy))
        {
            return (null, Error(StatusCodes.Status400BadRequest,
                "No se pueden cargar disponibilidades en fechas pasadas."));
        }

        bool fechasRepetidas = dto.Disponibilidades
            .GroupBy(d => d.Fecha)
            .Any(g => g.Count() > 1);
        if (fechasRepetidas)
        {
            return (null, Error(StatusCodes.Status400BadRequest,
                "Hay fechas repetidas en las disponibilidades."));
        }

        var fotos = dto.Fotos
            .Where(url => !string.IsNullOrWhiteSpace(url))
            .Select(url => url.Trim())
            .ToList();

        bool fotoInvalida = fotos.Any(url =>
            url.Length > 500 ||
            !Uri.TryCreate(url, UriKind.Absolute, out var uri) ||
            (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps));
        if (fotoInvalida)
        {
            return (null, Error(StatusCodes.Status400BadRequest,
                "Cada foto tiene que ser una URL http(s) de hasta 500 caracteres."));
        }

        var servicio = new Servicio
        {
            Titulo = dto.Titulo.Trim(),
            Descripcion = dto.Descripcion.Trim(),
            Categoria = dto.Categoria,
            Precio = dto.Precio,
            Zona = dto.Zona.Trim(),
            Latitud = dto.Latitud,
            Longitud = dto.Longitud,
            PrestadorId = prestadorId,
            EstadoModeracion = EstadoServicio.Pendiente,
            EstadoPublicacion = EstadoPublicacion.Activa,
            Fotos = fotos
                .Select((url, i) => new ServicioFoto { Url = url, Orden = i + 1 })
                .ToList(),
            Disponibilidades = dto.Disponibilidades
                .Select(d => new DisponibilidadServicio { Fecha = d.Fecha, CupoTotal = d.CupoTotal })
                .ToList()
        };

        _db.Servicios.Add(servicio);
        await _db.SaveChangesAsync();

        var creado = await ObtenerDetalleAsync(servicio.Id, prestadorId, esAdmin: false);
        return (creado, null);
    }

    // ===== Mis servicios (Prestador): todos los suyos, en cualquier estado =====
    public async Task<List<ServicioResponseDto>> ListarDePrestadorAsync(int prestadorId)
    {
        var servicios = await ConsultaBase()
            .Where(s => s.PrestadorId == prestadorId)
            .OrderByDescending(s => s.Id)
            .ToListAsync();

        return await MapearAsync(servicios, null);
    }

    // ===== Pendientes de moderación (Administrador) =====
    public async Task<List<ServicioResponseDto>> ListarPendientesAsync()
    {
        var servicios = await ConsultaBase()
            .Where(s => s.EstadoModeracion == EstadoServicio.Pendiente)
            .OrderBy(s => s.Id)
            .ToListAsync();

        return await MapearAsync(servicios, null);
    }

    // ===== Moderar (Administrador): aprobar o rechazar =====
    public async Task<(ServicioResponseDto? Data, ErrorResponseDto? Error)> ModerarAsync(int id, bool aprobar)
    {
        var servicio = await _db.Servicios.FirstOrDefaultAsync(s => s.Id == id);
        if (servicio is null)
        {
            return (null, Error(StatusCodes.Status404NotFound, "El servicio no existe."));
        }

        servicio.EstadoModeracion = aprobar ? EstadoServicio.Aprobado : EstadoServicio.Rechazado;
        await _db.SaveChangesAsync();

        return (await ObtenerDetalleAsync(id, null, esAdmin: true), null);
    }

    // ---------- helpers ----------

    // Consulta con todo lo que necesitamos para armar la respuesta.
    private IQueryable<Servicio> ConsultaBase() =>
        _db.Servicios
            .AsNoTracking()
            .Include(s => s.Prestador)
            .Include(s => s.Fotos)
            .Include(s => s.Disponibilidades)
            .AsSplitQuery();

    // Pasa las entidades a DTO y calcula los cupos libres por fecha.
    // Cupos libres = CupoTotal - lugares de reservas CONFIRMADAS (las pendientes no ocupan).
    private async Task<List<ServicioResponseDto>> MapearAsync(List<Servicio> servicios, DateOnly? fecha)
    {
        var ids = servicios.Select(s => s.Id).ToList();

        var ocupados = await _db.Reservas
            .AsNoTracking()
            .Where(r => ids.Contains(r.ServicioId) && r.Estado == EstadoReserva.Confirmada)
            .GroupBy(r => new { r.ServicioId, r.Fecha })
            .Select(g => new { g.Key.ServicioId, g.Key.Fecha, Lugares = g.Sum(r => r.CantidadLugares) })
            .ToListAsync();

        var lugaresOcupados = ocupados.ToDictionary(o => (o.ServicioId, o.Fecha), o => o.Lugares);

        int Libres(int servicioId, DateOnly dia, int cupoTotal) =>
            Math.Max(0, cupoTotal - lugaresOcupados.GetValueOrDefault((servicioId, dia)));

        return servicios.Select(s =>
        {
            var dispFecha = fecha is null ? null : s.Disponibilidades.FirstOrDefault(d => d.Fecha == fecha.Value);

            return new ServicioResponseDto
            {
                Id = s.Id,
                Titulo = s.Titulo,
                Descripcion = s.Descripcion,
                Categoria = s.Categoria.ToString(),
                Precio = s.Precio,
                Fotos = s.Fotos.OrderBy(f => f.Orden).Select(f => f.Url).ToList(),
                Zona = s.Zona,
                Latitud = s.Latitud,
                Longitud = s.Longitud,
                Disponibilidades = s.Disponibilidades
                    .OrderBy(d => d.Fecha)
                    .Select(d => new DisponibilidadResponseDto
                    {
                        Fecha = d.Fecha,
                        CupoTotal = d.CupoTotal,
                        CuposDisponibles = Libres(s.Id, d.Fecha, d.CupoTotal)
                    })
                    .ToList(),
                FechaCupos = dispFecha?.Fecha,
                CuposDisponibles = dispFecha is null ? null : Libres(s.Id, dispFecha.Fecha, dispFecha.CupoTotal),
                EstadoModeracion = s.EstadoModeracion.ToString(),
                EstadoPublicacion = s.EstadoPublicacion.ToString(),
                NombrePrestador = s.Prestador.Nombre
            };
        }).ToList();
    }

    private static ErrorResponseDto Error(int statusCode, string mensaje) =>
        new() { StatusCode = statusCode, Mensaje = mensaje };
}
