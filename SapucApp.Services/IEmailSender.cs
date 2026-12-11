namespace SapucApp.Services;

// Manda mails. El resto del código usa solo esta interfaz y no sabe cómo se mandan.
// Hoy la implementa ConsoleEmailSender, que escribe el mail en la consola de la API.
// Para mandar mails de verdad (SMTP, SendGrid, etc.) se hace otra clase que implemente
// IEmailSender y se cambia la línea que la registra en Program.cs. Nada más.
public interface IEmailSender
{
    Task EnviarAsync(string para, string asunto, string mensaje);
}
