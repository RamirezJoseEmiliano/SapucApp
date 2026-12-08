using System.ComponentModel.DataAnnotations;

namespace SapucApp.Services.DTOs
{

    // datos que se ingresan cuando se elige una act y se hace click en reservar
    public class CrearReservaDto
    {
        public int ServicioId { get; set; }
        public DateOnly Fecha { get; set; }

        [Range(1, int.MaxValue, ErrorMessage = "La cantidad de lugares debe ser al menos 1.")]
        public required int CantidadLugares { get; set; }
    }

    // datos que salen para que el front dibuje
    public class ReservaResponseDto
    {
        public int Id { get; set; }
        public int ServicioId { get; set; }
        public string TituloServicio { get; set; } = string.Empty;
        public string NombreTurista { get; set; } = string.Empty;
        public string NombrePrestador { get; set; } = string.Empty;
        public DateOnly Fecha { get; set; }
        public int CantidadLugares { get; set; }
        public string Estado { get; set; } = string.Empty;
        public string? WhatsappUrl { get; set; }
    }

    public class CambiarEstadoReservaDto
    {
        public required bool Confirmar { get; set; }
    }
}
