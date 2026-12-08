namespace SapucApp.Entities.Models;
using SapucApp.Entities.Enums;

public class Reserva
    {
        public int Id { get; set; }
        public DateOnly Fecha { get; set; }
        public int CantidadLugares { get; set; }
        public EstadoReserva Estado { get; set; } = EstadoReserva.Pendiente;
        public DateTime FechaSolicitud { get; set; } = DateTime.UtcNow;
        

        // FK hacia el servicio reservado
        public int ServicioId { get; set; }
        public Servicio Servicio { get; set; } = null!;

        // FK hacia turista que pidio la reserva
        public int TuristaId { get; set; }
        public Usuario Turista { get; set; } = null!;
    }

