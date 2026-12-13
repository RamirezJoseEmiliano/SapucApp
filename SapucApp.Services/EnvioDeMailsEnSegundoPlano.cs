using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;

namespace SapucApp.Services;

// Un "trabajador" que corre en segundo plano todo el tiempo que la API está prendida.
// Saca los mails de ColaDeMails de a uno y los manda con IEmailSender (SMTP o consola, según Program.cs).
// Así el pedido HTTP no espera a Gmail: responde enseguida y el mail sale unos segundos después.
// Si un mail falla, queda en el log y sigue con el próximo: un error no frena a los demás.
public class EnvioDeMailsEnSegundoPlano : BackgroundService
{
    private readonly ColaDeMails _cola;
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<EnvioDeMailsEnSegundoPlano> _logger;

    public EnvioDeMailsEnSegundoPlano(
        ColaDeMails cola,
        IServiceScopeFactory scopeFactory,
        ILogger<EnvioDeMailsEnSegundoPlano> logger)
    {
        _cola = cola;
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    // ASP.NET Core llama a este método cuando arranca la API. stoppingToken se activa cuando la API se apaga.
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        // Espera hasta que haya un mail en la cola, lo manda y vuelve a esperar.
        await foreach (var mail in _cola.LeerAsync(stoppingToken))
        {
            try
            {
                // IEmailSender está registrado como Scoped (uno por pedido HTTP) y acá no hay pedido:
                // abrimos un scope propio para cada mail y le pedimos el IEmailSender.
                await using var scope = _scopeFactory.CreateAsyncScope();
                var emailSender = scope.ServiceProvider.GetRequiredService<IEmailSender>();

                await emailSender.EnviarAsync(mail.Para, mail.Asunto, mail.Texto, mail.Html);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "No se pudo mandar el mail para {Para}. Asunto: {Asunto}", mail.Para, mail.Asunto);
            }
        }
    }
}
