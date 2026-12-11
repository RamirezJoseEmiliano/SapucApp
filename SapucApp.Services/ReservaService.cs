using System.Data;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using SapucApp.Data;
using SapucApp.Entities.Enums;
using SapucApp.Entities.Models;
using SapucApp.Services.DTOs;

namespace SapucApp.Services;

public class ReservaService
{
    private readonly AppDbContext _db;

    public ReservaService(AppDbContext db)
    {
        _db = db;
    }

    // ===== Crear (Turista). Queda Pendiente hasta que el prestador la confirme =====
    public async Task<(ReservaResponseDto? Data, ErrorResponseDto? Error)> CrearAsync(int turistaId, CrearReservaDto dto)
    {
        var hoy = DateOnly.FromDateTime(DateTime.Now);
        if (dto.Fecha < hoy)
        {
            return (null, Error(StatusCodes.Status400BadRequest, "No se puede reservar una fecha pasada."));
        }

        // Con EnableRetryOnFailure, las transacciones manuales tienen que ir dentro de la
        // "estrategia de ejecución": si la conexión falla, se reintenta TODO el bloque.
        var estrategia = _db.Database.CreateExecutionStrategy();
        var (reservaId, error) = await estrategia.ExecuteAsync(() => CrearEnTransaccionAsync(turistaId, dto));

        if (error is not null)
        {
            return (null, error);
        }

        var creada = await ConsultaBase().FirstAsync(r => r.Id == reservaId);
        return (Mapear(creada, paraPrestador: false), null);
    }

    private async Task<(int? ReservaId, ErrorResponseDto? Error)> CrearEnTransaccionAsync(int turistaId, CrearReservaDto dto)
    {
        // Si es un reintento, descartamos lo que haya quedado del intento anterior.
        _db.ChangeTracker.Clear();

        // Transacción "Serializable": mientras revisamos el cupo, nadie más puede meter
        // reservas para ese servicio y fecha. Así no se venden más lugares de los que hay.
        await using var transaccion = await _db.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var servicio = await _db.Servicios
            .Include(s => s.Prestador)
            .FirstOrDefaultAsync(s => s.Id == dto.ServicioId);

        bool esPublico = servicio is not null &&
            servicio.EstadoModeracion == EstadoServicio.Aprobado &&
            servicio.EstadoPublicacion == EstadoPublicacion.Activa &&
            servicio.Prestador.EstadoCuenta == EstadoCuenta.Activa;

        if (!esPublico)
        {
            return (null, Error(StatusCodes.Status404NotFound, "El servicio no existe o no está disponible."));
        }

        var disponibilidad = await _db.DisponibilidadesServicio
            .FirstOrDefaultAsync(d => d.ServicioId == dto.ServicioId && d.Fecha == dto.Fecha);

        if (disponibilidad is null)
        {
            return (null, Error(StatusCodes.Status400BadRequest, "El servicio no tiene disponibilidad para esa fecha."));
        }

        bool yaReservo = await _db.Reservas.AnyAsync(r =>
            r.TuristaId == turistaId &&
            r.ServicioId == dto.ServicioId &&
            r.Fecha == dto.Fecha &&
            r.Estado != EstadoReserva.Rechazada);

        if (yaReservo)
        {
            return (null, Error(StatusCodes.Status409Conflict, "Ya tenés una reserva para este servicio en esa fecha."));
        }

        int libres = await CuposLibresAsync(dto.ServicioId, dto.Fecha, disponibilidad.CupoTotal);
        if (dto.CantidadLugares > libres)
        {
            return (null, Error(StatusCodes.Status409Conflict, $"No hay cupo suficiente. Lugares libres: {libres}."));
        }

        var reserva = new Reserva
        {
            ServicioId = dto.ServicioId,
            TuristaId = turistaId,
            Fecha = dto.Fecha,
            CantidadLugares = dto.CantidadLugares,
            Estado = EstadoReserva.Pendiente,
            FechaSolicitud = DateTime.UtcNow
        };

        _db.Reservas.Add(reserva);
        await _db.SaveChangesAsync();
        await transaccion.CommitAsync();

        return (reserva.Id, null);
    }

    // ===== Mis reservas (Turista) =====
    public async Task<List<ReservaResponseDto>> ListarDeTuristaAsync(int turistaId)
    {
        var reservas = await ConsultaBase()
            .Where(r => r.TuristaId == turistaId)
            .OrderByDescending(r => r.FechaSolicitud)
            .ToListAsync();

        return reservas.Select(r => Mapear(r, paraPrestador: false)).ToList();
    }

    // ===== Reservas recibidas (Prestador): las de sus servicios, opcionalmente filtradas por estado =====
    public async Task<List<ReservaResponseDto>> ListarRecibidasAsync(int prestadorId, EstadoReserva? estado)
    {
        var query = ConsultaBase().Where(r => r.Servicio.PrestadorId == prestadorId);

        if (estado is not null)
        {
            query = query.Where(r => r.Estado == estado.Value);
        }

        var reservas = await query
            .OrderBy(r => r.Fecha)
            .ThenBy(r => r.FechaSolicitud)
            .ToListAsync();

        return reservas.Select(r => Mapear(r, paraPrestador: true)).ToList();
    }

    // ===== Confirmar o rechazar (solo el prestador dueño del servicio) =====
    public async Task<(ReservaResponseDto? Data, ErrorResponseDto? Error)> CambiarEstadoAsync(
        int prestadorId, int reservaId, bool confirmar)
    {
        var estrategia = _db.Database.CreateExecutionStrategy();
        var error = await estrategia.ExecuteAsync(
            () => CambiarEstadoEnTransaccionAsync(prestadorId, reservaId, confirmar));

        if (error is not null)
        {
            return (null, error);
        }

        var actualizada = await ConsultaBase().FirstAsync(r => r.Id == reservaId);
        return (Mapear(actualizada, paraPrestador: true), null);
    }

    private async Task<ErrorResponseDto?> CambiarEstadoEnTransaccionAsync(int prestadorId, int reservaId, bool confirmar)
    {
        _db.ChangeTracker.Clear();

        await using var transaccion = await _db.Database.BeginTransactionAsync(IsolationLevel.Serializable);

        var reserva = await _db.Reservas
            .Include(r => r.Servicio)
            .FirstOrDefaultAsync(r => r.Id == reservaId);

        // Si la reserva no es de un servicio suyo, para él "no existe".
        if (reserva is null || reserva.Servicio.PrestadorId != prestadorId)
        {
            return Error(StatusCodes.Status404NotFound, "La reserva no existe.");
        }

        if (reserva.Estado != EstadoReserva.Pendiente)
        {
            return Error(StatusCodes.Status409Conflict,
                $"La reserva ya fue {reserva.Estado.ToString().ToLower()}.");
        }

        if (confirmar)
        {
            var disponibilidad = await _db.DisponibilidadesServicio
                .FirstOrDefaultAsync(d => d.ServicioId == reserva.ServicioId && d.Fecha == reserva.Fecha);

            int libres = disponibilidad is null
                ? 0
                : await CuposLibresAsync(reserva.ServicioId, reserva.Fecha, disponibilidad.CupoTotal);

            if (reserva.CantidadLugares > libres)
            {
                return Error(StatusCodes.Status409Conflict,
                    $"No hay cupo suficiente para confirmar. Lugares libres: {libres}.");
            }

            reserva.Estado = EstadoReserva.Confirmada;
        }
        else
        {
            reserva.Estado = EstadoReserva.Rechazada;
        }

        await _db.SaveChangesAsync();
        await transaccion.CommitAsync();

        return null;
    }

    // ---------- helpers ----------

    // Cupos libres = CupoTotal - lugares de reservas CONFIRMADAS (las pendientes no ocupan).
    private async Task<int> CuposLibresAsync(int servicioId, DateOnly fecha, int cupoTotal)
    {
        int ocupados = await _db.Reservas
            .Where(r => r.ServicioId == servicioId &&
                        r.Fecha == fecha &&
                        r.Estado == EstadoReserva.Confirmada)
            .SumAsync(r => (int?)r.CantidadLugares) ?? 0;

        return Math.Max(0, cupoTotal - ocupados);
    }

    private IQueryable<Reserva> ConsultaBase() =>
        _db.Reservas
            .AsNoTracking()
            .Include(r => r.Turista)
            .Include(r => r.Servicio)
                .ThenInclude(s => s.Prestador);

    // El link de WhatsApp apunta a la otra persona y solo aparece cuando la reserva está CONFIRMADA:
    // - el prestador ve el WhatsApp del turista;
    // - el turista ve el del prestador.
    // Mientras está Pendiente o Rechazada, ninguno de los dos ve el contacto.
    private static ReservaResponseDto Mapear(Reserva r, bool paraPrestador)
    {
        string? whatsappUrl = null;

        if (r.Estado == EstadoReserva.Confirmada)
        {
            whatsappUrl = paraPrestador
                ? ArmarLinkWhatsapp(r.Turista.TelefonoWhatsapp,
                    $"Hola {r.Turista.Nombre}, te escribo por tu reserva de \"{r.Servicio.Titulo}\" " +
                    $"para el {r.Fecha:dd/MM/yyyy} ({r.CantidadLugares} lugar/es) en SapucApp.")
                : ArmarLinkWhatsapp(r.Servicio.Prestador.TelefonoWhatsapp,
                    $"Hola, soy {r.Turista.Nombre}. Tengo una reserva confirmada de \"{r.Servicio.Titulo}\" " +
                    $"para el {r.Fecha:dd/MM/yyyy} en SapucApp.");
        }

        return new ReservaResponseDto
        {
            Id = r.Id,
            ServicioId = r.ServicioId,
            TituloServicio = r.Servicio.Titulo,
            NombreTurista = r.Turista.Nombre,
            NombrePrestador = r.Servicio.Prestador.Nombre,
            Fecha = r.Fecha,
            CantidadLugares = r.CantidadLugares,
            Estado = r.Estado.ToString(),
            WhatsappUrl = whatsappUrl
        };
    }

    // https://wa.me/<numero solo con dígitos>?text=<mensaje>
    private static string? ArmarLinkWhatsapp(string? telefono, string mensaje)
    {
        if (string.IsNullOrWhiteSpace(telefono))
        {
            return null;
        }

        var soloDigitos = new string(telefono.Where(char.IsDigit).ToArray());
        if (soloDigitos.Length == 0)
        {
            return null;
        }

        return $"https://wa.me/{soloDigitos}?text={Uri.EscapeDataString(mensaje)}";
    }

    private static ErrorResponseDto Error(int statusCode, string mensaje) =>
        new() { StatusCode = statusCode, Mensaje = mensaje };
}
