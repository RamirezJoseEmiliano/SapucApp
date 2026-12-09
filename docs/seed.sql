SET NOCOUNT ON;
SET XACT_ABORT ON;

IF DB_NAME() <> N'SapucAppDb'
BEGIN
    THROW 50001, 'Ejecute este script conectado a la base SapucAppDb.', 1;
END;

-- Los 4 usuarios de prueba (clave: Demo1234) los crea DbInitializer al arrancar la API.
DECLARE @CarlosId INT = (SELECT [Id] FROM [Usuario] WHERE [NormalizedEmail] = N'CARLOS.PRESTADOR@SAPUCAPP.COM');
DECLARE @RamonId  INT = (SELECT [Id] FROM [Usuario] WHERE [NormalizedEmail] = N'RAMON.PRESTADOR@SAPUCAPP.COM');
DECLARE @LauraId  INT = (SELECT [Id] FROM [Usuario] WHERE [NormalizedEmail] = N'LAURA.TURISTA@GMAIL.COM');
DECLARE @MartinId INT = (SELECT [Id] FROM [Usuario] WHERE [NormalizedEmail] = N'MARTIN.TURISTA@GMAIL.COM');

IF @CarlosId IS NULL OR @RamonId IS NULL OR @LauraId IS NULL OR @MartinId IS NULL
BEGIN
    THROW 50002, 'Faltan los usuarios de prueba en [Usuario]. Arranque la API al menos una vez (dotnet run) antes de ejecutar seed.sql.', 1;
END;

BEGIN TRY
    BEGIN TRANSACTION;

    -- ========================================================================
    -- 1. SERVICIOS DEL CATÁLOGO
    -- Categoria: 1 = Alojamiento, 2 = Peña, 3 = Traslado, 4 = Guía
    -- EstadoModeracion: 1 = Pendiente, 2 = Aprobado, 3 = Rechazado
    -- EstadoPublicacion: 1 = Activa, 2 = Pausada, 3 = Suspendida
    -- ========================================================================
    INSERT INTO [Servicio] ([Titulo], [Descripcion], [Categoria], [Precio], [Latitud], [Longitud], [Zona], [EstadoModeracion], [EstadoPublicacion], [PrestadorId])
    SELECT v.[Titulo], v.[Descripcion], v.[Categoria], v.[Precio], v.[Latitud], v.[Longitud], v.[Zona], v.[EstadoModeracion], v.[EstadoPublicacion], v.[PrestadorId]
    FROM (VALUES
        (N'Cabaña frente a los Esteros del Iberá',                 N'Cabaña equipada para 4 personas con desayuno regional incluido.',                                                                     1, 45000.00, -28.536100, -57.172500, N'Colonia Carlos Pellegrini',       2, 1, @CarlosId),
        (N'Peña Chamamecera La Bailanta',                          N'Noche de música litoraleña en vivo, sapucay, baile tradicional y comidas típicas correntinas (mbaypú y chipá mbocá).', 2, 15000.00, -27.469213, -58.830635, N'Corrientes Capital - Costanera',  2, 1, @RamonId),
        (N'Excursión Guiada en Lancha - Portal Laguna Iberá',      N'Recorrido de 3 horas con guía baqueano habilitado para avistaje de yacarés, carpinchos y ciervos de los pantanos.',      4, 32000.00, -28.545800, -57.194200, N'Colonia Carlos Pellegrini - Iberá', 2, 1, @CarlosId),
        (N'Traslado Privado Aeropuerto Piragine Niveyro - Centro', N'Servicio puerta a puerta en vehículo climatizado desde el aeropuerto de Corrientes hacia hoteles céntricos.',          3, 12000.00, -27.445500, -58.761900, N'Corrientes Capital - Aeropuerto', 2, 1, @RamonId),
        (N'City Tour Histórico Casco Céntrico y Museos',           N'Caminata guiada de 2 horas por Plaza 25 de Mayo, Iglesia de la Cruz de los Milagros y Museo de Artesanías.',              4,  8500.00, -27.467500, -58.834700, N'Corrientes Capital - Centro',     1, 1, @RamonId),
        (N'Paseo en Catamarán Atardecer en el Puente Belgrano',    N'Navegación recreativa por el río Paraná al atardecer con degustación de bebidas regionales.',                             3, 22000.00, -27.475100, -58.846200, N'Corrientes Capital - Puerto',     2, 2, @CarlosId)
    ) AS v([Titulo], [Descripcion], [Categoria], [Precio], [Latitud], [Longitud], [Zona], [EstadoModeracion], [EstadoPublicacion], [PrestadorId])
    WHERE NOT EXISTS (
        SELECT 1 FROM [Servicio] s WHERE s.[PrestadorId] = v.[PrestadorId] AND s.[Titulo] = v.[Titulo]
    );

    DECLARE @SrvCabanaId    INT = (SELECT [Id] FROM [Servicio] WHERE [PrestadorId] = @CarlosId AND [Titulo] = N'Cabaña frente a los Esteros del Iberá');
    DECLARE @SrvPenaId      INT = (SELECT [Id] FROM [Servicio] WHERE [PrestadorId] = @RamonId  AND [Titulo] = N'Peña Chamamecera La Bailanta');
    DECLARE @SrvLanchaId    INT = (SELECT [Id] FROM [Servicio] WHERE [PrestadorId] = @CarlosId AND [Titulo] = N'Excursión Guiada en Lancha - Portal Laguna Iberá');
    DECLARE @SrvTrasladoId  INT = (SELECT [Id] FROM [Servicio] WHERE [PrestadorId] = @RamonId  AND [Titulo] = N'Traslado Privado Aeropuerto Piragine Niveyro - Centro');
    DECLARE @SrvCityTourId  INT = (SELECT [Id] FROM [Servicio] WHERE [PrestadorId] = @RamonId  AND [Titulo] = N'City Tour Histórico Casco Céntrico y Museos');
    DECLARE @SrvCatamaranId INT = (SELECT [Id] FROM [Servicio] WHERE [PrestadorId] = @CarlosId AND [Titulo] = N'Paseo en Catamarán Atardecer en el Puente Belgrano');

    -- ========================================================================
    -- 2. FOTOS DE LOS SERVICIOS (Orden comienza en 1)
    -- ========================================================================
    INSERT INTO [ServicioFoto] ([Url], [Orden], [ServicioId])
    SELECT v.[Url], v.[Orden], v.[ServicioId]
    FROM (VALUES
        (N'https://placehold.co/800x500/2e7d32/ffffff/png?text=Cabana+Frente',        1, @SrvCabanaId),
        (N'https://placehold.co/800x500/1565c0/ffffff/png?text=Cabana+Interior',      2, @SrvCabanaId),
        (N'https://placehold.co/800x500/6a1b9a/ffffff/png?text=Pena+Chamamecera',     1, @SrvPenaId),
        (N'https://placehold.co/800x500/00695c/ffffff/png?text=Lancha+Esteros+Ibera', 1, @SrvLanchaId),
        (N'https://placehold.co/800x500/37474f/ffffff/png?text=Traslado+Aeropuerto',  1, @SrvTrasladoId),
        (N'https://placehold.co/800x500/ef6c00/ffffff/png?text=City+Tour+Corrientes', 1, @SrvCityTourId),
        (N'https://placehold.co/800x500/0277bd/ffffff/png?text=Catamaran+Parana',     1, @SrvCatamaranId)
    ) AS v([Url], [Orden], [ServicioId])
    WHERE NOT EXISTS (
        SELECT 1 FROM [ServicioFoto] f WHERE f.[ServicioId] = v.[ServicioId] AND f.[Orden] = v.[Orden]
    );

    -- ========================================================================
    -- 3. DISPONIBILIDADES POR FECHA
    -- ========================================================================
    INSERT INTO [DisponibilidadServicio] ([ServicioId], [Fecha], [CupoTotal])
    SELECT v.[ServicioId], v.[Fecha], v.[CupoTotal]
    FROM (VALUES
        (@SrvCabanaId,   '2027-01-09', 4),
        (@SrvCabanaId,   '2027-01-10', 4),
        (@SrvPenaId,     '2027-01-15', 40),
        (@SrvPenaId,     '2027-01-16', 40),
        (@SrvLanchaId,   '2027-01-09', 12),
        (@SrvLanchaId,   '2027-01-10', 12),
        (@SrvTrasladoId, '2027-01-09', 8)
    ) AS v([ServicioId], [Fecha], [CupoTotal])
    WHERE NOT EXISTS (
        SELECT 1 FROM [DisponibilidadServicio] d WHERE d.[ServicioId] = v.[ServicioId] AND d.[Fecha] = v.[Fecha]
    );

    -- ========================================================================
    -- 4. RESERVAS DE PRUEBA
    -- CantidadLugares >= 1 | Estado: 1 = Pendiente, 2 = Confirmada, 3 = Rechazada
    -- ========================================================================
    INSERT INTO [Reserva] ([Fecha], [CantidadLugares], [Estado], [FechaSolicitud], [ServicioId], [TuristaId])
    SELECT v.[Fecha], v.[CantidadLugares], v.[Estado], SYSUTCDATETIME(), v.[ServicioId], v.[TuristaId]
    FROM (VALUES
        ('2027-01-09', 2, 2, @SrvCabanaId, @LauraId),
        ('2027-01-15', 4, 1, @SrvPenaId,   @MartinId),
        ('2027-01-10', 1, 3, @SrvLanchaId, @LauraId)
    ) AS v([Fecha], [CantidadLugares], [Estado], [ServicioId], [TuristaId])
    WHERE NOT EXISTS (
        SELECT 1 FROM [Reserva] r
        WHERE r.[ServicioId] = v.[ServicioId] AND r.[TuristaId] = v.[TuristaId] AND r.[Fecha] = v.[Fecha]
    );

    COMMIT TRANSACTION;
END TRY
BEGIN CATCH
    IF @@TRANCOUNT > 0
        ROLLBACK TRANSACTION;
    THROW;
END CATCH;