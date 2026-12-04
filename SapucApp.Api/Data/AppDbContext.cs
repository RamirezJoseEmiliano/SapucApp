using Microsoft.EntityFrameworkCore;
using SapucApp.Api.Models;

namespace SapucApp.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
            /* DbContextOptions -> clase propia de Entity Framework que guarda los datos
                de conexion
                
                <AppDbContext> -> indica que esa configuracion pertenece especificamente a tu contexto (paquete)

                base(options) -> ejecuta constructor de la clase padre y entrega variable options
             */
        }


        // las tablas de la bd
        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Servicio> Servicios { get; set; }
        public DbSet<Reserva> Reservas { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Usuario>()
                .HasIndex(u => u.Email)
                .IsUnique(); // ordena a SQL que la columna Email sea unica

            modelBuilder.Entity<Servicio>()
                .Property(s => s.Precio)
                .HasPrecision(18, 2); // indica que Precio soporta 18 digitos y 2 decimales

            modelBuilder.Entity<Servicio>()
                .HasOne(s => s.Prestador) // un servicio tiene un solo prestador
                .WithMany(u => u.ServiciosPublicados) // prestador tiene muchos Servicios
                .HasForeignKey(s => s.PrestadorId) // se une con PrestadorId
                .OnDelete(DeleteBehavior.Restrict); // prohibe borrar usuario para no dejar datos huerfanos

            modelBuilder.Entity<Reserva>()
                .HasOne(r => r.Turista) // una reserva tiene un solo turista
                .WithMany(u => u.ReservasRealizadas) // turista tiene muchas reservas
                .HasForeignKey(r => r.TuristaId) // se une con TuristaId
                .OnDelete(DeleteBehavior.Restrict); // prohibe borrar usuario para no dejar datos huerfanos



        }
    }
}
