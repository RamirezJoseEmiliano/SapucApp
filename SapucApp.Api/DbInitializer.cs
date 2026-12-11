using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using SapucApp.Data;
using SapucApp.Entities.Enums;
using SapucApp.Entities.Models;
using SapucApp.Services;

namespace SapucApp.Api;

public static class DbInitializer
{
    // Contraseña de los usuarios de prueba. Son cuentas de demo, no reales.
    private const string PasswordDemo = "Demo1234";

    // Los mismos usuarios que usa docs/seed.sql (Ids 2 a 5). El Id 1 es el admin.
    private static readonly (int IdEsperado, string Nombre, string Email, string Telefono, RolUsuario Rol)[] UsuariosDemo =
    [
        (2, "Carlos Gómez", "carlos.prestador@sapucapp.com", "5493794112233", RolUsuario.Prestador),
        (3, "Ramón Benítez - Chamamé y Peñas", "ramon.prestador@sapucapp.com", "5493794445566", RolUsuario.Prestador),
        (4, "Laura Fernández", "laura.turista@gmail.com", "5491155667788", RolUsuario.Turista),
        (5, "Martín Sosa", "martin.turista@gmail.com", "5493512223344", RolUsuario.Turista),
    ];

    public static async Task SeedAsync(WebApplication app)
    {
        using var scope = app.Services.CreateScope();
        var config = scope.ServiceProvider.GetRequiredService<IConfiguration>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole<int>>>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<Usuario>>();
        var logger = scope.ServiceProvider
            .GetRequiredService<ILoggerFactory>()
            .CreateLogger("DbInitializer");

        // 0) Migraciones: crea o actualiza las tablas si faltan (por ejemplo, en la base de Azure).
        //    Si ya están todas aplicadas, no hace nada.
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.MigrateAsync();

        await CrearRolesAsync(roleManager);
        await CrearAdminAsync(userManager, config, logger);
        await CrearUsuariosDemoAsync(userManager, logger);
    }

    // 1) Roles: uno por cada valor del enum RolUsuario (Turista, Prestador, Administrador).
    private static async Task CrearRolesAsync(RoleManager<IdentityRole<int>> roleManager)
    {
        foreach (var nombreRol in Enum.GetNames<RolUsuario>())
        {
            if (await roleManager.RoleExistsAsync(nombreRol))
            {
                continue;
            }

            var resultado = await roleManager.CreateAsync(new IdentityRole<int>(nombreRol));
            if (!resultado.Succeeded)
            {
                throw new InvalidOperationException(
                    $"No se pudo crear el rol '{nombreRol}': " + Errores(resultado));
            }
        }
    }

    // 2) Admin: sale de AdminSeed (user-secrets). Tiene que crearse PRIMERO para quedar con Id 1.
    private static async Task CrearAdminAsync(UserManager<Usuario> userManager, IConfiguration config, ILogger logger)
    {
        var adminSection = config.GetSection("AdminSeed");
        var rawEmail = adminSection["Email"];
        var password = adminSection["Password"];
        var nombre = adminSection["Nombre"] ?? "Administrador SapucApp";

        if (string.IsNullOrWhiteSpace(rawEmail) || string.IsNullOrWhiteSpace(password))
        {
            logger.LogWarning("AdminSeed no está configurado: no se crea el admin y los Ids de los usuarios de prueba se van a correr.");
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

            // CreateAsync hashea la contraseña.
            var resultado = await userManager.CreateAsync(admin, password);
            if (!resultado.Succeeded)
            {
                throw new InvalidOperationException("No se pudo crear el administrador: " + Errores(resultado));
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

    // 3) Usuarios de prueba: 2 prestadores y 2 turistas, creados con UserManager
    //    (así la contraseña queda hasheada de verdad y tienen su rol de Identity).
    private static async Task CrearUsuariosDemoAsync(UserManager<Usuario> userManager, ILogger logger)
    {
        foreach (var demo in UsuariosDemo)
        {
            if (await userManager.FindByEmailAsync(demo.Email) is not null)
            {
                continue; // ya existe, no lo volvemos a crear
            }

            var usuario = new Usuario
            {
                UserName = demo.Email,
                Email = demo.Email,
                EmailConfirmed = true,
                Nombre = demo.Nombre,
                TelefonoWhatsapp = demo.Telefono,
                EstadoCuenta = EstadoCuenta.Activa
            };

            var resultado = await userManager.CreateAsync(usuario, PasswordDemo);
            if (!resultado.Succeeded)
            {
                throw new InvalidOperationException(
                    $"No se pudo crear el usuario de prueba '{demo.Email}': " + Errores(resultado));
            }

            await userManager.AddToRoleAsync(usuario, demo.Rol.ToString());

            // seed.sql usa estos Ids para servicios y reservas: avisamos si no coinciden.
            if (usuario.Id != demo.IdEsperado)
            {
                logger.LogWarning(
                    "El usuario de prueba '{Email}' quedó con Id {Id} y seed.sql espera {IdEsperado}. Borrá la base y volvé a crearla.",
                    demo.Email, usuario.Id, demo.IdEsperado);
            }
        }
    }

    private static string Errores(IdentityResult resultado) =>
        string.Join(", ", resultado.Errors.Select(e => e.Description));
}
