namespace SapucApp.Services;

// El servidor (Azure) trabaja en hora UTC: después de las 21 h de Argentina ya es "mañana" en UTC.
// Para validar fechas usamos siempre el día de Argentina.
public static class FechaArgentina
{
    private static readonly TimeZoneInfo Zona = BuscarZona();

    // Fecha de hoy en Argentina.
    public static DateOnly Hoy =>
        DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, Zona));

    private static TimeZoneInfo BuscarZona()
    {
        try
        {
            return TimeZoneInfo.FindSystemTimeZoneById("America/Argentina/Buenos_Aires");
        }
        catch (Exception ex) when (ex is TimeZoneNotFoundException or InvalidTimeZoneException)
        {
            // Si el servidor no tiene esa zona instalada, usamos UTC-3 fijo
            // (Argentina no tiene horario de verano desde 2009).
            return TimeZoneInfo.CreateCustomTimeZone(
                "Argentina UTC-3", TimeSpan.FromHours(-3), "Argentina (UTC-3)", "Argentina (UTC-3)");
        }
    }
}
