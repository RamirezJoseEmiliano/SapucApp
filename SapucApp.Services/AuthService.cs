using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.WebUtilities;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using Microsoft.IdentityModel.Tokens;
using SapucApp.Entities.Enums;
using SapucApp.Entities.Models;
using SapucApp.Services.DTOs;

namespace SapucApp.Services;

public class AuthService
{
    // Cuánto sirve el link de "¿Olvidaste tu contraseña?". Program.cs se lo pasa a Identity
    // y el mail lo menciona. Si se cambia, cambiar también los textos del front que dicen "24 horas".
    public static readonly TimeSpan DuracionLinkContrasena = TimeSpan.FromHours(24);

    // El mismo mensaje exista o no la cuenta: así nadie puede usar este endpoint
    // para averiguar qué emails están registrados en SapucApp.
    private const string MensajeLinkEnviado =
        "Si el email es de una cuenta de SapucApp, te mandamos un link para crear una contraseña nueva.";

    // UserManager es la clase de Identity para crear, buscar y validar usuarios.
    private readonly UserManager<Usuario> _userManager;
    private readonly IConfiguration _config;
    private readonly ColaDeMails _colaDeMails;
    private readonly ILogger<AuthService> _logger;

    public AuthService(
        UserManager<Usuario> userManager,
        IConfiguration config,
        ColaDeMails colaDeMails,
        ILogger<AuthService> logger)
    {
        _userManager = userManager;
        _config = config;
        _colaDeMails = colaDeMails;
        _logger = logger;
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

    // "¿Olvidaste tu contraseña?": si el email es de una cuenta, le manda un link para crear una nueva.
    // Responde lo mismo exista o no la cuenta (ver MensajeLinkEnviado).
    public async Task<(MensajeResponseDto? Data, ErrorResponseDto? Error)> OlvideContrasenaAsync(
        OlvideContrasenaRequestDto dto)
    {
        // La dirección del front sale de la configuración, nunca del pedido: si saliera del pedido,
        // alguien podría hacer que el mail lleve a una página suya y quedarse con el token.
        // Se revisa antes de buscar el email, así este error tampoco dice nada sobre la cuenta.
        var urlFront = _config["Frontend:Url"]?.TrimEnd('/');
        if (!Uri.TryCreate(urlFront, UriKind.Absolute, out var uri)
            || (uri.Scheme != Uri.UriSchemeHttp && uri.Scheme != Uri.UriSchemeHttps))
        {
            _logger.LogError(
                "Falta configurar Frontend:Url (por ejemplo http://localhost:3000): no se puede armar el link para cambiar la contraseña.");
            return (null, Error(StatusCodes.Status500InternalServerError,
                "No se pudo enviar el link. Intentá de nuevo más tarde."));
        }

        var respuesta = new MensajeResponseDto { Mensaje = MensajeLinkEnviado };

        var usuario = await _userManager.FindByEmailAsync(NormalizarEmail(dto.Email));
        if (usuario?.Email is null)
        {
            return (respuesta, null); // no hay cuenta: respondemos lo mismo que si la hubiera
        }

        try
        {
            var token = await _userManager.GeneratePasswordResetTokenAsync(usuario);

            // El token trae caracteres como + / = que se rompen en una URL: lo pasamos a Base64Url.
            var tokenParaUrl = WebEncoders.Base64UrlEncode(Encoding.UTF8.GetBytes(token));
            var link = $"{urlFront}/restablecer-contrasena?email={Uri.EscapeDataString(usuario.Email)}&token={tokenParaUrl}";

            // El mail no se manda acá: queda en la cola y respondemos enseguida. Lo manda después
            // EnvioDeMailsEnSegundoPlano. Si esperáramos a Gmail (unos segundos), esa demora delataría
            // qué emails tienen cuenta, porque sin cuenta la respuesta sale al instante.
            _colaDeMails.Encolar(new MailPendiente(
                usuario.Email,
                "Creá tu contraseña nueva de SapucApp",
                ArmarMailContrasena(usuario.Nombre, link),
                ArmarMailContrasenaHtml(usuario.Nombre, link)));
        }
        catch (Exception ex)
        {
            // Si algo falla acá (por ejemplo, la cola está llena), queda en el log y respondemos 200 igual:
            // con un error distinto se sabría que el email tiene cuenta.
            // Los errores del envío por SMTP pasan después y los registra EnvioDeMailsEnSegundoPlano.
            _logger.LogError(ex, "No se pudo enviar el link para cambiar la contraseña.");
        }

        return (respuesta, null);
    }

    // Crea la contraseña nueva con el email y el token del link.
    // Si el link no sirve, responde 410 Gone ("esto ya no existe") sin decir por qué:
    // vencido, ya usado, cortado al copiarlo o de un email que no tiene cuenta.
    public async Task<(MensajeResponseDto? Data, ErrorResponseDto? Error)> RestablecerContrasenaAsync(
        RestablecerContrasenaRequestDto dto)
    {
        var linkNoSirve = Error(StatusCodes.Status410Gone,
            "El link para cambiar la contraseña ya no sirve. Pedí uno nuevo.");

        var usuario = await _userManager.FindByEmailAsync(NormalizarEmail(dto.Email));
        if (usuario is null)
        {
            return (null, linkNoSirve);
        }

        string token;
        try
        {
            token = Encoding.UTF8.GetString(WebEncoders.Base64UrlDecode(dto.Token));
        }
        catch (FormatException)
        {
            return (null, linkNoSirve); // no es Base64Url: el link se cortó o lo modificaron
        }

        // ResetPasswordAsync revisa el token, valida la contraseña nueva, la guarda hasheada y cambia
        // el "security stamp" del usuario: por eso el mismo link no sirve dos veces.
        var resultado = await _userManager.ResetPasswordAsync(usuario, token, dto.NuevaPassword);
        if (!resultado.Succeeded)
        {
            if (resultado.Errors.Any(e => e.Code == "InvalidToken"))
            {
                return (null, linkNoSirve);
            }

            return (null, new ErrorResponseDto
            {
                StatusCode = StatusCodes.Status400BadRequest,
                Mensaje = "La contraseña nueva no cumple los requisitos.",
                Errores = resultado.Errors.Select(e => e.Description).ToList()
            });
        }

        return (new MensajeResponseDto
        {
            Mensaje = "Listo: cambiaste tu contraseña. Ya podés ingresar con la nueva."
        }, null);
    }

    private static string ArmarMailContrasena(string nombre, string link) => $"""
        Hola, {nombre}:

        Pediste crear una contraseña nueva para tu cuenta de SapucApp.
        Para hacerlo, abrí este link (sirve por {DuracionLinkContrasena.TotalHours} horas y una sola vez):

        {link}

        Si no lo pediste vos, no hagas nada: tu contraseña sigue siendo la misma.
        """;

    // El mismo mail en HTML: un botón con el link y el aviso de cuánto dura.
    // Los estilos van dentro de cada etiqueta (style="...") porque muchos programas de mail ignoran
    // los demás. Los colores son los del front: violeta noche sobre crema.
    private static string ArmarMailContrasenaHtml(string nombre, string link)
    {
        // HtmlEncode hace que el nombre (lo escribe cada usuario) se vea tal cual y no pueda meter HTML
        // en el mail. El link también pasa por acá porque lleva "&" entre los datos.
        var nombreHtml = WebUtility.HtmlEncode(nombre);
        var linkHtml = WebUtility.HtmlEncode(link);

        return $"""
            <!DOCTYPE html>
            <html lang="es">
            <body style="margin:0; padding:24px; background-color:#fff8ef; color:#2a1033; font-family:Arial, Helvetica, sans-serif; font-size:16px; line-height:1.5;">
              <div style="max-width:480px; margin:0 auto; padding:24px; background-color:#ffffff; border-radius:12px;">
                <p style="margin:0 0 16px; font-size:22px; font-weight:bold;">SapucApp</p>
                <p>Hola, {nombreHtml}:</p>
                <p>Pediste crear una contraseña nueva para tu cuenta de SapucApp.</p>
                <p style="margin:24px 0;">
                  <a href="{linkHtml}" style="display:inline-block; padding:12px 20px; background-color:#2a1033; color:#fff8ef; text-decoration:none; font-weight:bold; border-radius:8px;">Crear contraseña nueva</a>
                </p>
                <p><strong>El link sirve por {DuracionLinkContrasena.TotalHours} horas y una sola vez.</strong></p>
                <p style="font-size:14px; color:#4e3a55;">Si el botón no funciona, copiá este link en el navegador:<br>
                  <a href="{linkHtml}" style="color:#2a1033; word-break:break-all;">{linkHtml}</a></p>
                <p style="font-size:14px; color:#4e3a55;">Si no lo pediste vos, no hagas nada: tu contraseña sigue siendo la misma.</p>
              </div>
            </body>
            </html>
            """;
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