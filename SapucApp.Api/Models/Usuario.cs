using SapucApp.Api.Enums;

namespace SapucApp.Api.Models
{
    public class Usuario
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty; // evita que arranque en null
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = string.Empty;
        public string? TelefonoWhatsapp { get; set; } // propiedad anulable
        public RolUsuario Rol { get; set; }
        public EstadoCuenta EstadoCuenta { get; set; } = EstadoCuenta.Activa;
        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;


        // relaciones prestador -> servicios    turista -> reserva
        public ICollection<Servicio> ServiciosPublicados { get; set; } = new List<Servicio>();
        public ICollection<Reserva> ReservasRealizadas { get; set; } = new List<Reserva>();
        public ICollection<Reserva> Reservas { get; set; } = new List<Reserva>();
    }
}
