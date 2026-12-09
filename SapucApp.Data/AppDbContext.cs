using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SapucApp.Entities.Models;

namespace SapucApp.Data
{
    // Antes heredaba de DbContext. Ahora hereda de IdentityDbContext, que es un DbContext
    // que además trae las tablas de Identity (roles, usuario-rol, claims, logins, tokens).
    // <Usuario, IdentityRole<int>, int> = nuestro usuario, roles con Id int, claves int.
    public class AppDbContext : IdentityDbContext<Usuario, IdentityRole<int>, int>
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
            // Importante: primero Identity configura sus tablas, después nosotros las nuestras.
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Usuario>(entity =>
            {
                entity.ToTable("Usuario");

                entity.Property(u => u.Nombre)
                    .HasMaxLength(100);

                entity.Property(u => u.TelefonoWhatsapp)
                    .HasMaxLength(30);

                entity.HasIndex(u => u.Email)
                    .IsUnique();
            });

            modelBuilder.Entity<DisponibilidadServicio>(entity =>
            {
                entity.ToTable("DisponibilidadServicio", t =>
                    t.HasCheckConstraint("CK_DisponibilidadServicio_CupoTotal", "[CupoTotal] >= 0"));

                entity.HasIndex(d => new { d.ServicioId, d.Fecha })
                    .IsUnique();
            });

            modelBuilder.Entity<Servicio>(entity =>
            {
                entity.ToTable("Servicio");

                entity.Property(s => s.Titulo)
                    .HasMaxLength(150);

                entity.Property(s => s.Zona)
                    .HasMaxLength(100);

                entity.Property(s => s.Precio)
                    .HasPrecision(18, 2);

                entity.HasOne(s => s.Prestador)
                    .WithMany(u => u.ServiciosPublicados)
                    .HasForeignKey(s => s.PrestadorId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<ServicioFoto>(entity =>
            {
                entity.ToTable("ServicioFoto");

                entity.Property(f => f.Url)
                    .HasMaxLength(500);
            });

            modelBuilder.Entity<Reserva>(entity =>
            {
                entity.ToTable("Reserva", t =>
                    t.HasCheckConstraint("CK_Reserva_CantidadLugares", "[CantidadLugares] >= 1"));

                entity.HasOne(r => r.Servicio)
                    .WithMany(s => s.Reservas)
                    .HasForeignKey(r => r.ServicioId)
                    .OnDelete(DeleteBehavior.Restrict);

                entity.HasOne(r => r.Turista)
                    .WithMany(u => u.ReservasRealizadas)
                    .HasForeignKey(r => r.TuristaId)
                    .OnDelete(DeleteBehavior.Restrict);
            });
        }
    }
}