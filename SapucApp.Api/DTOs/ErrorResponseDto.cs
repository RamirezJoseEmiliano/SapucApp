namespace SapucApp.Api.DTOs
{
    public class ErrorResponseDto
    {
        public int StatusCode { get; set; }
        public string Mensaje { get; set; } = string.Empty;
        public List<string>? Errores { get; set; }
    }
}
