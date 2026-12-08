using Microsoft.AspNetCore.Identity;
using SapucApp.Entities.Enums;

namespace SapucApp.Entities.Models
{
    // Hereda de IdentityUser<int>: Identity ya trae Id, Email, UserName, PasswordHash, PhoneNumber, etc.
    // Usamos <int> para que el Id siga siendo numérico y no se rompan las FK de Servicio y Reserva.
    public class Usuario : IdentityUser<int>
    {
        public string Nombre { get; set; } = string.Empty;
        public string? TelefonoWhatsapp { get; set; }
        public RolUsuario Rol { get; set; } // TEMPORAL: se reemplaza por roles de Identity en el paso 7
        public EstadoCuenta EstadoCuenta { get; set; } = EstadoCuenta.Activa;
        public DateTime FechaCreacion { get; set; } = DateTime.UtcNow;

        // relaciones prestador -> servicios    turista -> reserva
        public ICollection<Servicio> ServiciosPublicados { get; set; } = new List<Servicio>();
        public ICollection<Reserva> ReservasRealizadas { get; set; } = new List<Reserva>();
    }
}