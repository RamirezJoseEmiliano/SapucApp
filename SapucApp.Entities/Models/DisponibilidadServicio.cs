namespace SapucApp.Entities.Models
{
    public class DisponibilidadServicio
    {
        public int Id { get; set; }
        public int ServicioId { get; set; }
        public DateOnly Fecha { get; set; }
        public int CupoTotal { get; set; }
        public Servicio Servicio { get; set; } = null!;
    }
}
