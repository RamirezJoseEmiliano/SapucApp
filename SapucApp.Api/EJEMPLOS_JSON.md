# Ejemplos de Contratos JSON - SapucApp API

> Nota para el frontend: los endpoints de listado (`GET /api/servicios` y `GET /api/reservas/mis-reservas`) devuelven un **array JSON** (`[...]`) sin objeto contenedor de paginación.

## 1. Autenticación (`POST /api/auth/register` -> `201` | `POST /api/auth/login` -> `200`)
```json
{
  "id": 6,
  "nombre": "Turista Demo",
  "email": "turista@example.test",
  "rol": "Turista",
  "estadoCuenta": "Activa",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

## 2. Ejemplo de elemento en `GET /api/servicios` (`ServicioResponseDto[]`)
```json
{
  "id": 1,
  "titulo": "Cabaña frente a los Esteros del Iberá",
  "descripcion": "Cabaña equipada para 4 personas con desayuno regional incluido.",
  "categoria": "Alojamiento",
  "precio": 45000.00,
  "fotos": [
    "[https://placehold.co/800x500/2e7d32/ffffff/png?text=Cabana+Frente](https://placehold.co/800x500/2e7d32/ffffff/png?text=Cabana+Frente)",
    "[https://placehold.co/800x500/1565c0/ffffff/png?text=Cabana+Interior](https://placehold.co/800x500/1565c0/ffffff/png?text=Cabana+Interior)"
  ],
  "zona": "Colonia Carlos Pellegrini",
  "latitud": -28.5361,
  "longitud": -57.1725,
  "disponibilidades": [
    { "fecha": "2027-01-09", "cupoTotal": 4 },
    { "fecha": "2027-01-10", "cupoTotal": 4 }
  ],
  "fechaCupos": "2027-01-09",
  "cuposDisponibles": 2,
  "estadoModeracion": "Aprobado",
  "estadoPublicacion": "Activa",
  "nombrePrestador": "Carlos Gómez"
}
```

## 3. Ejemplo de elemento en `GET /api/reservas/mis-reservas` (`ReservaResponseDto[]`)
```json
{
  "id": 10,
  "servicioId": 1,
  "tituloServicio": "Cabaña frente a los Esteros del Iberá",
  "nombreTurista": "Laura Fernández",
  "nombrePrestador": "Carlos Gómez",
  "fecha": "2027-01-09",
  "cantidadLugares": 2,
  "estado": "Pendiente",
  "whatsappUrl": null
}
```

## 4. Ejemplo de Respuesta de Error (`400 / 401 / 403 / 404 / 409 / 500`)
```json
{
  "statusCode": 400,
  "mensaje": "No hay cupos suficientes disponibles para la fecha seleccionada.",
  "errores": null
}
```que mas