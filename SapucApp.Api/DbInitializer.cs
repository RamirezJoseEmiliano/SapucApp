using Microsoft.AspNetCore.Identity;
using SapucApp.Entities.Enums;
using SapucApp.Entities.Models;
using SapucApp.Services;

namespace SapucApp.Api;

public static class DbInitializer
{
    public static async Task SeedAsync(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<int>>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<Usuario>>();
        var logger = scope.ServiceProvider
            .GetRequiredService<ILoggerFactory>()
            .CreateLogger("DbInitializer");

        // 1) Roles: uno por cada valor del enum RolUsuario (Turista, Prestador, Administrador).
        foreach (var nombreRol in Enum.GetNames<RolUsuario>())
        {
            if (!await roleManager.RoleExistsAsync(nombreRol))
            {
                var resultadoRol = await roleManager.CreateAsync(new IdentityRole<int>(nombreRol));
                if (!resultadoRol.Succeeded)
                {
                    throw new InvalidOperationException(
                        $"No se pudo crear el rol '{nombreRol}': " +
                        string.Join(", ", resultadoRol.Errors.Select(e => e.Description)));
                }
            }
        }

        // 2) Admin: sale de AdminSeed (user-secrets). Si no está configurado, no se crea.
        var adminSection = config.GetSection("AdminSeed");
        var rawEmail = adminSection["Email"];
        var password = adminSection["Password"];
        var nombre = adminSection["Nombre"] ?? "Administrador SapucApp";

        if (string.IsNullOrWhiteSpace(rawEmail) || string.IsNullOrWhiteSpace(password))
        {
            return;
        }

        var email = AuthService.NormalizarEmail(rawEmail);
        var rolAdmin = nameof(RolUsuario.Administrador);
        var admin = await userManager.FindByEmailAsync(email);

        if (admin is null)
        {
            admin = new Usuario
            {
                UserName = email,
                Email = email,
                Nombre = nombre.Trim(),
                EstadoCuenta = EstadoCuenta.Activa
            };

            // CreateAsync hashea la contraseña: ya no hace falta BCrypt.
            var resultado = await userManager.CreateAsync(admin, password);
            if (!resultado.Succeeded)
            {
                throw new InvalidOperationException(
                    "No se pudo crear el administrador: " +
                    string.Join(", ", resultado.Errors.Select(e => e.Description)));
            }

            await userManager.AddToRoleAsync(admin, rolAdmin);
            logger.LogInformation("Administrador '{Email}' creado.", email);
            return;
        }

        if (!await userManager.IsInRoleAsync(admin, rolAdmin))
        {
            throw new InvalidOperationException(
                $"El email '{email}' configurado para el administrador ya pertenece a una cuenta que no es Administrador.");
        }
    }
}