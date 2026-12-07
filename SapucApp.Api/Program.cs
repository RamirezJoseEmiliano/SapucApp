using Microsoft.EntityFrameworkCore;
using SapucApp.Api.Data;

namespace SapucApp.Api
{
    public class Program
    {
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args); // crea mesa de trabajo inicial y lee automaticamente el archivo appsettings.json

            builder.Services.AddControllers(); // avisa a .NET que va a usar controladores
            builder.Services.AddOpenApi(); // prepara mapa automatico para endpoints (swagger?)

            // Conexión a SQL Server
            builder.Services.AddDbContext<AppDbContext>(options =>
                options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

            var app = builder.Build(); // crea la aplicacion lista para funcionar

            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
            }

            app.UseHttpsRedirection(); // filtro de seguridad
            app.UseAuthorization(); // revisa si el usuario tiene un permiso o rol valido
            app.MapControllers(); // conecta las direcciones

            app.Run(); // enciende el motor
        }
    }
}