using Microsoft.AspNetCore.Identity;
using SapucApp.Entities.Models;
using SapucApp.Services.DTOs;

namespace SapucApp.Services;

public class UsuarioService
{
    private readonly UserManager<Usuario> _userManager;

    public UsuarioService(UserManager<Usuario> userManager)
    {
        _userManager = userManager;
    }

    // Busca al usuario por Id y arma el perfil. Devuelve null si no existe.
    public async Task<UsuarioPerfilDto?> ObtenerPerfilAsync(int usuarioId)
    {
        var usuario = await _userManager.FindByIdAsync(usuarioId.ToString());
        if (usuario is null)
        {
            return null;
        }

        var roles = await _userManager.GetRolesAsync(usuario);

        return new UsuarioPerfilDto
        {
            Id = usuario.Id,
            Nombre = usuario.Nombre,
            Email = usuario.Email ?? string.Empty,
            Rol = roles.FirstOrDefault() ?? string.Empty,
            EstadoCuenta = usuario.EstadoCuenta.ToString(),
            TelefonoWhatsapp = usuario.TelefonoWhatsapp,
            FechaCreacion = usuario.FechaCreacion
        };
    }
}