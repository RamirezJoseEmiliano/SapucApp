using Microsoft.EntityFrameworkCore.Metadata;

namespace SapucApp.Api.Models
{
    public class ServicioFoto
    {
        public int Id { get; set; }
        public string Url { get; set; } = string.Empty;
        public int Orden { get; set; }

        public int ServicioId { get; set; }
        public Servicio Servicio { get; set; } = null!;

    }
}
