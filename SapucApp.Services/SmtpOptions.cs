namespace SapucApp.Services;

// Los datos para mandar mails por SMTP. Program.cs llena esta clase con la sección "Smtp" de la configuración.
// Host, Port y FromName están en appsettings.json porque no son secretos.
// User y Password SÍ son secretos y NUNCA van en el repo: en local se cargan con user-secrets
// y en Azure con variables de entorno (Smtp__User y Smtp__Password).
public class SmtpOptions
{
    public string Host { get; set; } = string.Empty;     // smtp.gmail.com
    public int Port { get; set; }                         // 587
    public string User { get; set; } = string.Empty;     // la cuenta de Gmail que manda los mails
    public string Password { get; set; } = string.Empty; // la clave de aplicación de esa cuenta (no la clave normal)
    public string FromName { get; set; } = string.Empty; // el nombre que ve quien recibe el mail: SapucApp
}
