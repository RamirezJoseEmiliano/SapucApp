using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Logging;
using SapucApp.Entities.Enums;
using SapucApp.Entities.Models;
using SapucApp.Api.Services;

using SapucApp.Data;

namespace SapucApp.Api;

public static class DbInitializer
{
    private const string MarcadorHashSeedAdmin = "HASH_PRUEBA_ADMIN_123";

    public static async Task SeedAdminAsync(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        var logger = scope.ServiceProvider
            .GetRequiredService<ILoggerFactory>()
            .CreateLogger("DbInitializer");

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

            if (existente.PasswordHash == MarcadorHashSeedAdmin)
            {
                existente.PasswordHash = BCrypt.Net.BCrypt.HashPassword(password);
                await db.SaveChangesAsync();
                logger.LogInformation(
                    "Se reemplazó el marcador de prueba en PasswordHash para el administrador '{Email}'.",
                    email);
                return;
            }

            bool formatoBcryptValido = !string.IsNullOrWhiteSpace(existente.PasswordHash)
                && existente.PasswordHash.Length == 60
                && (existente.PasswordHash.StartsWith("$2a$")
                    || existente.PasswordHash.StartsWith("$2b$")
                    || existente.PasswordHash.StartsWith("$2y$"));

            if (!formatoBcryptValido)
            {
                logger.LogWarning(
                    "La cuenta administradora '{Email}' (Id={UsuarioId}) tiene un PasswordHash con formato inesperado y no fue modificada automáticamente. Revisar manualmente.",
                    email,
                    existente.Id);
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