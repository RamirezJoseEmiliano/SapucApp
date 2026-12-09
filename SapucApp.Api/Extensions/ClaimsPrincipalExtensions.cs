using System.Security.Claims;

namespace SapucApp.Api.Extensions;

public static class ClaimsPrincipalExtensions
{
    // Lee el Id del usuario del claim "sub" del token. Devuelve null si no hay token o es inválido.
    public static int? ObtenerUsuarioId(this ClaimsPrincipal user)
    {
        var sub = user.FindFirst("sub")?.Value;
        return int.TryParse(sub, out var id) ? id : null;
    }
}
