using Microsoft.EntityFrameworkCore;
using SapucApp.Api.Enums;
using SapucApp.Api.Models;
using SapucApp.Api.Services;

namespace SapucApp.Api.Data;

public static class DbInitializer
{
    public static async Task SeedAdminAsync(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

        var adminSection = config.GetSection("AdminSeed");
        var rawEmail = adminSection["Email"];
        var password = adminSection["Password"];
        var nombre = adminSection["Nombre"] ?? "Administrador SapucApp";

        if (string.IsNullOrWhiteSpace(rawEmail) || string.IsNullOrWhiteSpace(password))
        {
            return;
        }

        var email = AuthService.NormalizarEmail(rawEmail);
        var existente = await db.Usuarios.SingleOrDefaultAsync(u => u.Email == email);

        if (existente is not null)
        {
            if (existente.Rol != RolUsuario.Administrador)
            {
                throw new InvalidOperationException(
                    $"El email '{email}' configurado para el administrador ya pertenece a una cuenta con rol '{existente.Rol}'.");
            }

            return;
        }

        var admin = new Usuario
        {
            Nombre = nombre.Trim(),
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(password),
            Rol = RolUsuario.Administrador,
            EstadoCuenta = EstadoCuenta.Activa
        };

        db.Usuarios.Add(admin);
        await db.SaveChangesAsync();
    }
}