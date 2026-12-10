using Microsoft.Extensions.Logging;

namespace SapucApp.Services;

// "Manda" los mails escribiéndolos en la consola de la API, mientras no tengamos un servicio de mail.
// Para probar "¿Olvidaste tu contraseña?": copiá el link que aparece en la consola y abrilo en el navegador.
// OJO: es solo para desarrollo. Ese link permite cambiar la contraseña de la cuenta, así que no puede
// quedar en los logs de un servidor de verdad: antes de usarlo con personas reales hay que cambiarlo
// por un envío real.
public class ConsoleEmailSender : IEmailSender
{
    private readonly ILogger<ConsoleEmailSender> _logger;

    public ConsoleEmailSender(ILogger<ConsoleEmailSender> logger)
    {
        _logger = logger;
    }

    public Task EnviarAsync(string para, string asunto, string mensaje)
    {
        // El texto del mail va en renglones aparte. ReplaceLineEndings usa los saltos de línea
        // del sistema, que son los que la consola sabe alinear.
        var cuerpo = Environment.NewLine + Environment.NewLine + mensaje.ReplaceLineEndings();

        _logger.LogInformation(
            "Mail simulado (no se envió de verdad) para {Para}. Asunto: {Asunto}{Cuerpo}",
            para, asunto, cuerpo);

        return Task.CompletedTask;
    }
}
