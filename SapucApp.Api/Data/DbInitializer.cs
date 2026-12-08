using System.Text;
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

        if (Encoding.UTF8.GetByteCount(password) > 72)
        {
            throw new InvalidOperationException(
                "La contraseña configurada en AdminSeed:Password no puede superar los 72 bytes UTF-8.");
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

            bool hashValido = !string.IsNullOrWhiteSpace(existente.PasswordHash)
                && (existente.PasswordHash.StartsWith("$2a$")
                    || existente.PasswordHash.StartsWith("$2b$")
                    || existente.PasswordHash.StartsWith("$2y$"));

            if (!hashValido)
            {
                existente.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
                await db.SaveChangesAsync();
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