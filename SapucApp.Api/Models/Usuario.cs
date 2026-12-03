using SapucApp.Api.Enums;
using System.Data;

namespace SapucApp.Api.Models
{
    public class Usuario
    {
        public int Id { get; set; }
        public string Nombre { get; set; } = string.Empty; // evita que arranque en null
        public string Email { get; set; } = string.Empty;
        public string PasswordHas { get; set; } = string.Empty;
        public string? TelefonoWhatsapp { get; set; } // propiedad anulable
        public RolUsuario Rol { get; set; }
        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;


        // relaciones prestador -> servicios    turista -> reserva
        public ICollection<Servicio> ServiciosPublicados { get; set; } = new List<Servicio>();
        public ICollection<Reserva> ReservasRealizadas { get; set; } = new List<Reserva>();

    }
}
