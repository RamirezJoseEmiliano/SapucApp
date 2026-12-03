using System.ComponentModel.DataAnnotations.Schema;
namespace SapucApp.Api.Models;
using SapucApp.Api.Enums;

    public class Servicio
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public CategoriaServicio Categoria { get; set; }


        [Column(TypeName = "decimnal(18,2)")] // data annotation que define el tipo de dado en SQL Server
        public decimal Precio { get; set; }

        public string ImagenUrl { get; set; } = string.Empty;
        public double Latitud { get; set; }
        public double Longitud { get; set; }
        public string Zona { get; set; } = string.Empty;
        public int CuposMaximos { get; set; }
        public EstadoServicio Estado { get; set; } = EstadoServicio.Pendiente;

        // FK hacia el prestador duenio del servicio
        public int PrestadorId { get; set; }
        public Usuario Prestador { get; set; } = null!;

        // relacion con las reservas
        public ICollection<Reserva> Reservas { get; set; } = new List<Reserva>();
    }

