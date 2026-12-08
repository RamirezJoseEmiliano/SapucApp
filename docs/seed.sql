USE SapucAppDb;
GO

-- ============================================================================
-- 1. USUARIOS (1 Admin, 2 Prestadores, 2 Turistas)
-- Rol: 1 = Turista, 2 = Prestador, 3 = Administrador
-- EstadoCuenta: 1 = Activa, 2 = Pausada, 3 = Suspendida
-- ============================================================================
SET IDENTITY_INSERT [Usuario] ON;

INSERT INTO [Usuario] ([Id], [Nombre], [Email], [PasswordHash], [TelefonoWhatsapp], [Rol], [EstadoCuenta], [FechaCreacion])
VALUES
    (1, N'Administrador SapucApp', N'admin@sapucapp.com', N'HASH_PRUEBA_ADMIN_123', N'5493794000001', 3, 1, '2026-12-01 10:00:00'),
    (2, N'Carlos Gómez', N'carlos.prestador@sapucapp.com', N'HASH_PRUEBA_PREST_123', N'5493794112233', 2, 1, '2026-12-02 11:30:00'),
    (3, N'Ramón Benítez - Chamamé y Peñas', N'ramon.prestador@sapucapp.com', N'HASH_PRUEBA_PREST_456', N'5493794445566', 2, 1, '2026-12-02 14:15:00'),
    (4, N'Laura Fernández', N'laura.turista@gmail.com', N'HASH_PRUEBA_TUR_123', N'5491155667788', 1, 1, '2026-12-03 18:00:00'),
    (5, N'Martín Sosa', N'martin.turista@gmail.com', N'HASH_PRUEBA_TUR_456', N'5493512223344', 1, 1, '2026-12-04 09:45:00');

SET IDENTITY_INSERT [Usuario] OFF;
GO

-- ============================================================================
-- 2. SERVICIOS DEL CATÁLOGO
-- Categoria: 1 = Alojamiento, 2 = Peña, 3 = Traslado, 4 = Guía
-- EstadoModeracion: 1 = Pendiente, 2 = Aprobado, 3 = Rechazado
-- EstadoPublicacion: 1 = Activa, 2 = Pausada, 3 = Suspendida
-- ============================================================================
SET IDENTITY_INSERT [Servicio] ON;

INSERT INTO [Servicio] ([Id], [Titulo], [Descripcion], [Categoria], [Precio], [Latitud], [Longitud], [Zona], [EstadoModeracion], [EstadoPublicacion], [PrestadorId])
VALUES
    (1, N'Cabaña frente a los Esteros del Iberá', N'Cabaña equipada para 4 personas con desayuno regional incluido.', 1, 45000.00, -28.536100, -57.172500, N'Colonia Carlos Pellegrini', 2, 1, 2),
    (2, N'Peña Chamamecera La Bailanta', N'Noche de música litoraleña en vivo, sapucay, baile tradicional y comidas típicas correntinas (mbaypú y chipá mbocá).', 2, 15000.00, -27.469213, -58.830635, N'Corrientes Capital - Costanera', 2, 1, 3),
    (3, N'Excursión Guiada en Lancha - Portal Laguna Iberá', N'Recorrido de 3 horas con guía baqueano habilitado para avistaje de yacarés, carpinchos y ciervos de los pantanos.', 4, 32000.00, -28.545800, -57.194200, N'Colonia Carlos Pellegrini - Iberá', 2, 1, 2),
    (4, N'Traslado Privado Aeropuerto Piragine Niveyro - Centro', N'Servicio puerta a puerta en vehículo climatizado desde el aeropuerto de Corrientes hacia hoteles céntricos.', 3, 12000.00, -27.445500, -58.761900, N'Corrientes Capital - Aeropuerto', 2, 1, 3),
    (5, N'City Tour Histórico Casco Céntrico y Museos', N'Caminata guiada de 2 horas por Plaza 25 de Mayo, Iglesia de la Cruz de los Milagros y Museo de Artesanías.', 4, 8500.00, -27.467500, -58.834700, N'Corrientes Capital - Centro', 1, 1, 3),
    (6, N'Paseo en Catamarán Atardecer en el Puente Belgrano', N'Navegación recreativa por el río Paraná al atardecer con degustación de bebidas regionales.', 3, 22000.00, -27.475100, -58.846200, N'Corrientes Capital - Puerto', 2, 2, 2);

SET IDENTITY_INSERT [Servicio] OFF;
GO

-- ============================================================================
-- 3. FOTOS DE LOS SERVICIOS
-- ============================================================================
SET IDENTITY_INSERT [ServicioFoto] ON;

INSERT INTO [ServicioFoto] ([Id], [Url], [Orden], [ServicioId])
VALUES
    (1, N'https://placehold.co/800x500/2e7d32/ffffff/png?text=Cabana+Frente', 1, 1),
    (2, N'https://placehold.co/800x500/1565c0/ffffff/png?text=Cabana+Interior', 2, 1),
    (3, N'https://placehold.co/800x500/6a1b9a/ffffff/png?text=Pena+Chamamecera', 1, 2),
    (4, N'https://placehold.co/800x500/00695c/ffffff/png?text=Lancha+Esteros+Ibera', 1, 3),
    (5, N'https://placehold.co/800x500/37474f/ffffff/png?text=Traslado+Aeropuerto', 1, 4),
    (6, N'https://placehold.co/800x500/ef6c00/ffffff/png?text=City+Tour+Corrientes', 1, 5),
    (7, N'https://placehold.co/800x500/0277bd/ffffff/png?text=Catamaran+Parana', 1, 6);

SET IDENTITY_INSERT [ServicioFoto] OFF;
GO

-- ============================================================================
-- 4. DISPONIBILIDADES POR FECHA (CupoTotal >= 0, índice único ServicioId + Fecha)
-- ============================================================================
SET IDENTITY_INSERT [DisponibilidadServicio] ON;

INSERT INTO [DisponibilidadServicio] ([Id], [ServicioId], [Fecha], [CupoTotal])
VALUES
    (1, 1, '2027-01-09', 4),
    (2, 1, '2027-01-10', 4),
    (3, 2, '2027-01-15', 40),
    (4, 2, '2027-01-16', 40),
    (5, 3, '2027-01-09', 12),
    (6, 3, '2027-01-10', 12),
    (7, 4, '2027-01-09', 8);

SET IDENTITY_INSERT [DisponibilidadServicio] OFF;
GO

-- ============================================================================
-- 5. RESERVAS DE PRUEBA
-- CantidadLugares >= 1 | Estado: 1 = Pendiente, 2 = Confirmada, 3 = Rechazada
-- ============================================================================
SET IDENTITY_INSERT [Reserva] ON;

INSERT INTO [Reserva] ([Id], [Fecha], [CantidadLugares], [Estado], [FechaSolicitud], [ServicioId], [TuristaId])
VALUES
    (1, '2027-01-09', 2, 2, '2026-12-05 15:20:00', 1, 4),
    (2, '2027-01-15', 4, 1, '2026-12-06 11:10:00', 2, 5),
    (3, '2027-01-10', 1, 3, '2026-12-06 19:05:00', 3, 4);

SET IDENTITY_INSERT [Reserva] OFF;
GO