using System.ComponentModel.DataAnnotations.Schema;
namespace SapucApp.Entities.Models;
using SapucApp.Entities.Enums;

    public class Servicio
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public CategoriaServicio Categoria { get; set; }


        [Column(TypeName = "decimal(18,2)")] // data annotation que define el tipo de dado en SQL Server
        public decimal Precio { get; set; }

        public double Latitud { get; set; }
        public double Longitud { get; set; }
        public string Zona { get; set; } = string.Empty;

        public EstadoServicio EstadoModeracion { get; set; } = EstadoServicio.Pendiente;
        public EstadoPublicacion EstadoPublicacion { get; set; } = EstadoPublicacion.Activa;

        // FK hacia el prestador duenio del servicio
        public int PrestadorId { get; set; }
        public Usuario Prestador { get; set; } = null!;

        // relaciones
        public ICollection<Reserva> Reservas { get; set; } = new List<Reserva>();
        public ICollection<DisponibilidadServicio> Disponibilidades { get; set; } = new List<DisponibilidadServicio>();
        public ICollection<ServicioFoto> Fotos { get; set; } = new List<ServicioFoto>();

}

