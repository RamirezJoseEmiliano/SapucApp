using Microsoft.Extensions.Logging;

namespace SapucApp.Services;

// "Manda" los mails escribiéndolos en la consola de la API. Program.cs la usa cuando no hay SMTP
// configurado (falta Smtp:User), así se puede probar sin una cuenta de mail.
// Para probar "¿Olvidaste tu contraseña?": copiá el link que aparece en la consola y abrilo en el navegador.
// OJO: es solo para desarrollo. Ese link permite cambiar la contraseña de la cuenta, así que no puede
// quedar en los logs de un servidor de verdad: en el deploy hay que configurar el SMTP (SmtpEmailSender).
public class ConsoleEmailSender : IEmailSender
{
    private readonly ILogger<ConsoleEmailSender> _logger;

    public ConsoleEmailSender(ILogger<ConsoleEmailSender> logger)
    {
        _logger = logger;
    }

    public Task EnviarAsync(string para, string asunto, string texto, string html)
    {
        // Solo se escribe la versión de texto: dice lo mismo que el HTML y en la consola se lee mejor.
        // El texto del mail va en renglones aparte. ReplaceLineEndings usa los saltos de línea
        // del sistema, que son los que la consola sabe alinear.
        var cuerpo = Environment.NewLine + Environment.NewLine + texto.ReplaceLineEndings();

        _logger.LogInformation(
            "Mail simulado (no se envió de verdad) para {Para}. Asunto: {Asunto}{Cuerpo}",
            para, asunto, cuerpo);

        return Task.CompletedTask;
    }
}
