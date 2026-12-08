using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using SapucApp.Data;
using SapucApp.Services.DTOs;
using SapucApp.Entities.Enums;
using SapucApp.Entities.Models;
namespace SapucApp.Services;

public class AuthService
{
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;
    private readonly ILogger<AuthService> _logger;

    public AuthService(AppDbContext db, IConfiguration config, ILogger<AuthService> logger)
    {
        _db = db;
        _config = config;
        _logger = logger;
    }

    public static string NormalizarEmail(string email) =>
        email.Trim().ToLowerInvariant();

    public async Task<(AuthResponseDto? Data, ErrorResponseDto? Error)> RegisterAsync(RegisterRequestDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Nombre))
        {
            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status400BadRequest,
                Mensaje = "El nombre no puede estar vacío."
            });
        }

        bool rolPublico = dto.Rol is RolUsuario.Turista or RolUsuario.Prestador;
        if (!rolPublico)
        {
            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status400BadRequest,
                Mensaje = "El rol seleccionado no está permitido para el registro público."
            });
        }

        if (Encoding.UTF8.GetByteCount(dto.Password) > 72)
        {
            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status400BadRequest,
                Mensaje = "La contraseña no puede superar los 72 bytes."
            });
        }

        var email = NormalizarEmail(dto.Email);

        if (await _db.Usuarios.AnyAsync(u => u.Email == email))
        {
            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status409Conflict,
                Mensaje = "El email ya está registrado."
            });
        }

        var usuario = new Usuario
        {
            Nombre = dto.Nombre.Trim(),
            Email = email,
            PasswordHash = BCrypt.Net.BCrypt.HashPassword(dto.Password),
            Rol = dto.Rol,
            TelefonoWhatsapp = string.IsNullOrWhiteSpace(dto.TelefonoWhatsapp)
                ? null
                : dto.TelefonoWhatsapp.Trim()
        };

        _db.Usuarios.Add(usuario);

        try
        {
            await _db.SaveChangesAsync();
        }
        catch (DbUpdateException ex) when (ex.InnerException is SqlException sqlEx && sqlEx.Number is 2601 or 2627)
        {
            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status409Conflict,
                Mensaje = "El email ya está registrado."
            });
        }

        return (ArmarRespuesta(usuario), null);
    }

    public async Task<(AuthResponseDto? Data, ErrorResponseDto? Error)> LoginAsync(LoginRequestDto dto)
    {
        var email = NormalizarEmail(dto.Email);

        var usuario = await _db.Usuarios
            .AsNoTracking()
            .SingleOrDefaultAsync(u => u.Email == email);

        if (usuario is null || Encoding.UTF8.GetByteCount(dto.Password) > 72)
        {
            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status401Unauthorized,
                Mensaje = "Email o contraseña incorrectos."
            });
        }

        bool claveValida;
        try
        {
            claveValida = BCrypt.Net.BCrypt.Verify(dto.Password, usuario.PasswordHash);
        }
        catch (Exception ex) when (ex is BCrypt.Net.SaltParseException or ArgumentException)
        {
            _logger.LogError(
                ex,
                "Hash de contraseña inválido almacenado para UsuarioId={UsuarioId} ({Email}).",
                usuario.Id,
                usuario.Email);

            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status500InternalServerError,
                Mensaje = "No se pudo verificar la cuenta por un error de configuración interna."
            });
        }

        if (!claveValida)
        {
            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status401Unauthorized,
                Mensaje = "Email o contraseña incorrectos."
            });
        }

        if (usuario.EstadoCuenta == EstadoCuenta.Suspendida)
        {
            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status403Forbidden,
                Mensaje = "La cuenta se encuentra suspendida."
            });
        }

        return (ArmarRespuesta(usuario), null);
    }

    private AuthResponseDto ArmarRespuesta(Usuario usuario)
    {
        return new AuthResponseDto
        {
            Id = usuario.Id,
            Nombre = usuario.Nombre,
            Email = usuario.Email,
            Rol = usuario.Rol.ToString(),
            EstadoCuenta = usuario.EstadoCuenta.ToString(),
            Token = GenerarToken(usuario)
        };
    }

    private string GenerarToken(Usuario usuario)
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

        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, usuario.Id.ToString()),
            new Claim("role", usuario.Rol.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, usuario.Email)
        };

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
}