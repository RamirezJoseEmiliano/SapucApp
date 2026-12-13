using System.Threading.Channels;

namespace SapucApp.Services;

// Un mail que espera su turno para salir.
public record MailPendiente(string Para, string Asunto, string Texto, string Html);

// La fila de mails por mandar. AuthService deja el mail acá y responde enseguida; después
// EnvioDeMailsEnSegundoPlano los va sacando de a uno y los manda.
// Hay una sola fila para toda la API (Program.cs la registra como Singleton) y vive en memoria:
// si la API se reinicia con mails esperando, esos se pierden (la persona puede pedir el link de nuevo).
public class ColaDeMails
{
    // Channel es la fila que trae .NET para esto: muchos dejan cosas y uno las va sacando.
    // Tiene lugar para 100 mails: si alguien pide el link miles de veces seguidas, no crece sin límite.
    private readonly Channel<MailPendiente> _fila = Channel.CreateBounded<MailPendiente>(100);

    // Deja el mail en la fila y vuelve enseguida, sin esperar a que se mande.
    // Si la fila está llena, tira una excepción: quien llama decide qué hacer.
    public void Encolar(MailPendiente mail)
    {
        if (!_fila.Writer.TryWrite(mail))
        {
            throw new InvalidOperationException("La cola de mails está llena: este mail no se va a mandar.");
        }
    }

    // Entrega los mails de a uno, a medida que llegan. Solo lo usa EnvioDeMailsEnSegundoPlano.
    public IAsyncEnumerable<MailPendiente> LeerAsync(CancellationToken cancellationToken) =>
        _fila.Reader.ReadAllAsync(cancellationToken);
}
