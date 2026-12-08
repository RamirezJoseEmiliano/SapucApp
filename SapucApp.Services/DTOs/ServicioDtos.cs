using Microsoft.AspNetCore.Routing.Constraints;
using SapucApp.Entities.Enums;
using System.ComponentModel.DataAnnotations;

namespace SapucApp.Services.DTOs
{

    public class DisponibilidadServicioDto
    {
        public DateOnly Fecha { get; set; }

        [Range(0, int.MaxValue, ErrorMessage = "El cupo total no puede ser negativo.")]
        public required int CupoTotal { get; set; }
    }

    // formulario de ingreso
    public class CrearServicioDto
    {
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public CategoriaServicio Categoria { get; set; }
        public decimal Precio { get; set; }
        public List<string> Fotos { get; set; } = new();
        public string Zona { get; set; } = string.Empty;
        public double Latitud { get; set; }
        public double Longitud { get; set; }
        public List<DisponibilidadServicioDto> Disponibilidades { get; set; } = new();

    }


    // envio hacia el front
    public class ServicioResponseDto
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Categoria { get; set; } = string.Empty;
        public decimal Precio { get; set; }
        public List<string> Fotos { get; set; } = new();
        public string Zona { get; set; } = string.Empty;
        public double Latitud { get; set; }
        public double Longitud { get; set; }
        public List<DisponibilidadServicioDto> Disponibilidades { get; set; } = new();
        public DateOnly? FechaCupos { get; set; }
        public int? CuposDisponibles { get; set; }
        public string EstadoModeracion { get; set; } = string.Empty;
        public string EstadoPublicacion { get; set; } = string.Empty;
        public string NombrePrestador { get; set; } = string.Empty;

    }

    // envia el Administrador
    public class ModerarServicioDto
    {
        public required bool Aprobar { get; set; }
    }
}
