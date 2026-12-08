using Microsoft.IdentityModel.Tokens;
using SapucApp.Api.Models;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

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