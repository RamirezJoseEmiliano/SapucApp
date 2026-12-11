namespace SapucApp.Services;

// Manda mails. El resto del código usa solo esta interfaz y no sabe cómo se mandan.
// Hay dos implementaciones y Program.cs elige cuál usar:
// - SmtpEmailSender: manda el mail de verdad por SMTP (Gmail). Se usa si está configurado Smtp:User.
// - ConsoleEmailSender: escribe el mail en la consola de la API. Se usa si no hay SMTP configurado.
// Si el mail no se pudo mandar, EnviarAsync tira una excepción: quien llama decide qué hacer.
// Los pedidos HTTP no la llaman directo: dejan el mail en ColaDeMails y lo manda EnvioDeMailsEnSegundoPlano.
public interface IEmailSender
{
    // El mail va en dos versiones con el mismo contenido: texto común y HTML.
    Task EnviarAsync(string para, string asunto, string texto, string html);
}
