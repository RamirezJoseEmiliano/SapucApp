using Microsoft.AspNetCore.Routing.Constraints;
using SapucApp.Api.Enums;

namespace SapucApp.Api.DTOs
{

    // formulario de ingreso
    public class CrearServicioDto
    {
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public CategoriaServicio Categoria { get; set; }
        public decimal Precio { get; set; }
        public string ImagenUrl { get; set; } = string.Empty;
        public string Zona { get; set; } = string.Empty;
        public double Latitud { get; set; }
        public double Longitud { get; set; }
        public int CuposMaximos { get; set; }

    }


    // envio hacia el front
    public class ServicioResponseDto
    {
        public int Id { get; set; }
        public string Titulo { get; set; } = string.Empty;
        public string Descripcion { get; set; } = string.Empty;
        public string Categoria { get; set; } = string.Empty;
        public decimal Precio { get; set; }
        public string ImagenUrl { get; set; } = string.Empty;
        public string Zona { get; set; } = string.Empty;
        public double Latitud { get; set; }
        public double Longitud { get; set; }
        public int CuposMaximos { get; set; }
        public int CuposDisponibles { get; set; }
        public string Estado { get; set; } = string.Empty;
        public string NombrePrestador { get; set; } = string.Empty;

    }

    // envia el Administrador
    public class ModerarServicioDto
    {
        public bool Aprobar { get; set; }
    }
}
