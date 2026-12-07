using Microsoft.EntityFrameworkCore;
using SapucApp.Api.Models;

namespace SapucApp.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Usuario> Usuarios { get; set; }
        public DbSet<Servicio> Servicios { get; set; }
        public DbSet<ServicioFoto> ServicioFotos { get; set; }
        public DbSet<DisponibilidadServicio> DisponibilidadesServicio { get; set; }
        public DbSet<Reserva> Reservas { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Usuario>()
                .HasIndex(u => u.Email)
                .IsUnique();

            // Impide cargar dos cupos distintos para el mismo servicio en la misma fecha
            modelBuilder.Entity<DisponibilidadServicio>()
                .HasIndex(d => new { d.ServicioId, d.Fecha })
                .IsUnique();

            modelBuilder.Entity<Servicio>()
                .Property(s => s.Precio)
                .HasPrecision(18, 2);

            modelBuilder.Entity<Servicio>()
                .HasOne(s => s.Prestador)
                .WithMany(u => u.ServiciosPublicados)
                .HasForeignKey(s => s.PrestadorId)
                .OnDelete(DeleteBehavior.Restrict);

            modelBuilder.Entity<Reserva>()
                .HasOne(r => r.Turista)
                .WithMany(u => u.ReservasRealizadas)
                .HasForeignKey(r => r.TuristaId)
                .OnDelete(DeleteBehavior.Restrict);
        }
    }
}