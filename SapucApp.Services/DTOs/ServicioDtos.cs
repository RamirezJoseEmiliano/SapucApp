using System.ComponentModel.DataAnnotations;
using SapucApp.Entities.Enums;

namespace SapucApp.Services.DTOs
{
    public class DisponibilidadServicioDto
    {
        public DateOnly Fecha { get; set; }

        [Range(0, int.MaxValue, ErrorMessage = "El cupo total no puede ser negativo.")]
        public required int CupoTotal { get; set; }
    }

    // disponibilidad que se manda al front, con los lugares que quedan libres
    public class DisponibilidadResponseDto
    {
        public DateOnly Fecha { get; set; }
        public int CupoTotal { get; set; }
        public int CuposDisponibles { get; set; }
    }

    // formulario de ingreso (lo manda el Prestador)
    public class CrearServicioDto
    {
        [Required(ErrorMessage = "El título es obligatorio.")]
        [MaxLength(150, ErrorMessage = "El título no puede superar los 150 caracteres.")]
        public string Titulo { get; set; } = string.Empty;

        [Required(ErrorMessage = "La descripción es obligatoria.")]
        [MaxLength(2000, ErrorMessage = "La descripción no puede superar los 2000 caracteres.")]
        public string Descripcion { get; set; } = string.Empty;

        [EnumDataType(typeof(CategoriaServicio), ErrorMessage = "La categoría no es válida.")]
        public CategoriaServicio Categoria { get; set; }

        // Los límites van en cultura invariante: en Windows en español "0.01" no se puede leer como decimal
        // y la validación tiraba un error 500.
        [Range(typeof(decimal), "0.01", "99999999",
            ParseLimitsInInvariantCulture = true,
            ConvertValueInInvariantCulture = true,
            ErrorMessage = "El precio debe ser mayor a 0.")]
        public decimal Precio { get; set; }

        [MaxLength(10, ErrorMessage = "Se pueden cargar hasta 10 fotos.")]
        public List<string> Fotos { get; set; } = new();

        [Required(ErrorMessage = "La zona es obligatoria.")]
        [MaxLength(100, ErrorMessage = "La zona no puede superar los 100 caracteres.")]
        public string Zona { get; set; } = string.Empty;

        [Range(-90, 90, ErrorMessage = "La latitud debe estar entre -90 y 90.")]
        public double Latitud { get; set; }

        [Range(-180, 180, ErrorMessage = "La longitud debe estar entre -180 y 180.")]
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
        public List<DisponibilidadResponseDto> Disponibilidades { get; set; } = new();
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
