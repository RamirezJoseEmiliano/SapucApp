using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using SapucApp.Entities.Enums;
using SapucApp.Entities.Models;
using SapucApp.Services.DTOs;

namespace SapucApp.Services;

public class AuthService
{
    // UserManager es la clase de Identity para crear, buscar y validar usuarios.
    private readonly UserManager<Usuario> _userManager;
    private readonly IConfiguration _config;

    public AuthService(UserManager<Usuario> userManager, IConfiguration config)
    {
        _userManager = userManager;
        _config = config;
    }

    public static string NormalizarEmail(string email) =>
        email.Trim().ToLowerInvariant();

    public async Task<(AuthResponseDto? Data, ErrorResponseDto? Error)> RegisterAsync(RegisterRequestDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Nombre))
        {
            return (null, Error(StatusCodes.Status400BadRequest, "El nombre no puede estar vacío."));
        }

        // En el registro público solo se puede elegir Turista o Prestador (nunca Administrador).
        bool rolPublico = dto.Rol is RolUsuario.Turista or RolUsuario.Prestador;
        if (!rolPublico)
        {
            return (null, Error(StatusCodes.Status400BadRequest,
                "El rol seleccionado no está permitido para el registro público."));
        }

        var email = NormalizarEmail(dto.Email);

        if (await _userManager.FindByEmailAsync(email) is not null)
        {
            return (null, Error(StatusCodes.Status409Conflict, "El email ya está registrado."));
        }

        var usuario = new Usuario
        {
            UserName = email, // Identity necesita un UserName: usamos el email.
            Email = email,
            Nombre = dto.Nombre.Trim(),
            TelefonoWhatsapp = string.IsNullOrWhiteSpace(dto.TelefonoWhatsapp)
                ? null
                : dto.TelefonoWhatsapp.Trim()
        };

        // CreateAsync valida, hashea la contraseña y guarda el usuario. Ya no usamos BCrypt.
        var resultado = await _userManager.CreateAsync(usuario, dto.Password);
        if (!resultado.Succeeded)
        {
            bool duplicado = resultado.Errors.Any(e =>
                e.Code is "DuplicateEmail" or "DuplicateUserName");

            return (null, new ErrorResponseDto
            {
                StatusCode = duplicado ? StatusCodes.Status409Conflict : StatusCodes.Status400BadRequest,
                Mensaje = duplicado ? "El email ya está registrado." : "No se pudo registrar el usuario.",
                Errores = resultado.Errors.Select(e => e.Description).ToList()
            });
        }

        // El rol ahora es un rol de Identity (tablas AspNetRoles / AspNetUserRoles).
        var resultadoRol = await _userManager.AddToRoleAsync(usuario, dto.Rol.ToString());
        if (!resultadoRol.Succeeded)
        {
            await _userManager.DeleteAsync(usuario); // no dejamos un usuario sin rol
            return (null, Error(StatusCodes.Status500InternalServerError,
                "No se pudo asignar el rol al usuario."));
        }

        return (await ArmarRespuestaAsync(usuario), null);
    }

    public async Task<(AuthResponseDto? Data, ErrorResponseDto? Error)> LoginAsync(LoginRequestDto dto)
    {
        var email = NormalizarEmail(dto.Email);
        var usuario = await _userManager.FindByEmailAsync(email);

        // CheckPasswordAsync compara la contraseña con el hash que guardó Identity.
        if (usuario is null || !await _userManager.CheckPasswordAsync(usuario, dto.Password))
        {
            return (null, Error(StatusCodes.Status401Unauthorized, "Email o contraseña incorrectos."));
        }

        if (usuario.EstadoCuenta == EstadoCuenta.Suspendida)
        {
            return (null, Error(StatusCodes.Status403Forbidden, "La cuenta se encuentra suspendida."));
        }

        return (await ArmarRespuestaAsync(usuario), null);
    }

    private async Task<AuthResponseDto> ArmarRespuestaAsync(Usuario usuario)
    {
        var roles = await _userManager.GetRolesAsync(usuario);

        return new AuthResponseDto
        {
            Id = usuario.Id,
            Nombre = usuario.Nombre,
            Email = usuario.Email ?? string.Empty,
            Rol = roles.FirstOrDefault() ?? string.Empty,
            EstadoCuenta = usuario.EstadoCuenta.ToString(),
            Token = GenerarToken(usuario, roles)
        };
    }

    // Tu generación de JWT, igual que antes: solo cambia que los roles vienen de Identity.
    private string GenerarToken(Usuario usuario, IEnumerable<string> roles)
    {
        var jwtSection = _config.GetSection("Jwt");
        var key = jwtSection["Key"]
            ?? throw new InvalidOperationException("Falta configurar Jwt:Key.");
        if (Encoding.UTF8.GetByteCount(key) < 32)
        {
            throw new InvalidOperationException(
                "Jwt:Key debe tener al menos 32 bytes UTF-8 para firmar tokens con HS256.");
        }

        var issuer = jwtSection["Issuer"] ?? "SapucApp.Api";
        var audience = jwtSection["Audience"] ?? "SapucApp.Frontend";
        var expirationMinutes = int.TryParse(jwtSection["ExpirationMinutes"], out var mins) ? mins : 120;

        var claims = new List<Claim>
        {
            new Claim(JwtRegisteredClaimNames.Sub, usuario.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, usuario.Email ?? string.Empty)
        };

        // Un claim "role" por cada rol: [Authorize(Roles = "Prestador")] lee este claim.
        claims.AddRange(roles.Select(rol => new Claim("role", rol)));

        var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(expirationMinutes),
            signingCredentials: credentials
        );

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    private static ErrorResponseDto Error(int statusCode, string mensaje) =>
        new() { StatusCode = statusCode, Mensaje = mensaje };
}