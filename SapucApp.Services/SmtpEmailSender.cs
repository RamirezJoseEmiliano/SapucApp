using MailKit;
using MailKit.Net.Smtp;
using MailKit.Security;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using MimeKit;

namespace SapucApp.Services;

// Manda los mails de verdad por SMTP (por ejemplo, desde una cuenta de Gmail) con la librería MailKit.
// Program.cs la usa solo si está configurado Smtp:User; si no, sigue usando ConsoleEmailSender.
// Si el mail no sale, tira la excepción y no la esconde: decide quien llama. Hoy la llama
// EnvioDeMailsEnSegundoPlano, que la registra en el log y sigue con el próximo mail.
public class SmtpEmailSender : IEmailSender
{
    private readonly SmtpOptions _smtp;
    private readonly ILogger<SmtpEmailSender> _logger;

    public SmtpEmailSender(IOptions<SmtpOptions> smtp, ILogger<SmtpEmailSender> logger)
    {
        _smtp = smtp.Value;
        _logger = logger;
    }

    public async Task EnviarAsync(string para, string asunto, string texto, string html)
    {
        // Program.cs ya revisó que haya User. Sin Password, Gmail rechazaría el ingreso con un error
        // menos claro, así que avisamos antes qué falta.
        if (string.IsNullOrWhiteSpace(_smtp.Password))
        {
            throw new InvalidOperationException(
                "Falta configurar Smtp:Password (la clave de aplicación de la cuenta de Gmail).");
        }

        var mail = new MimeMessage();
        // Gmail solo deja mandar desde la misma cuenta con la que se inicia sesión: por eso el remitente es User.
        mail.From.Add(new MailboxAddress(_smtp.FromName, _smtp.User));
        mail.To.Add(MailboxAddress.Parse(para));
        mail.Subject = asunto;

        // El mail lleva las dos versiones: los programas que muestran HTML usan esa y el resto, el texto.
        mail.Body = new BodyBuilder { TextBody = texto, HtmlBody = html }.ToMessageBody();

        using var cliente = new SmtpClient();

        // Si el servidor no contesta, cortamos a los 15 segundos (MailKit espera 2 minutos).
        cliente.Timeout = 15_000;

        // StartTls: la conexión se cifra antes de mandar la contraseña (así trabaja Gmail en el puerto 587).
        // Si el servidor no puede cifrar, falla: nunca manda la contraseña sin cifrar.
        await cliente.ConnectAsync(_smtp.Host, _smtp.Port, SecureSocketOptions.StartTls);
        await cliente.AuthenticateAsync(_smtp.User, _smtp.Password);
        await cliente.SendAsync(mail);
        await cliente.DisconnectAsync(true);

        _logger.LogInformation("Mail enviado por SMTP a {Para}. Asunto: {Asunto}", para, asunto);
    }
}
