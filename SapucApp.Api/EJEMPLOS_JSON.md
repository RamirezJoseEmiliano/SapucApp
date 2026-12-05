# Ejemplos de Contratos JSON - SapucApp API

## 1. Ejemplo de Servicio (`GET /api/servicios`)
```json
{
  "id": 1,
  "titulo": "Cabaña frente a los Esteros del Iberá",
  "descripcion": "Cabaña equipada para 4 personas con desayuno regional incluido.",
  "categoria": "Alojamiento",
  "precio": 45000.00,
  "imagenUrl": "[https://ejemplo.com/cabana-ibera.jpg](https://ejemplo.com/cabana-ibera.jpg)",
  "zona": "Colonia Carlos Pellegrini",
  "latitud": -28.5361,
  "longitud": -57.1725,
  "cuposMaximos": 4,
  "cuposDisponibles": 2,
  "estado": "Aprobado",
  "nombrePrestador": "Carlos Gómez"
}
```

## 2. Ejemplo de Reserva Pendiente (`GET /api/reservas/mis-reservas`)
```json
{
  "id": 10,
  "servicioId": 1,
  "tituloServicio": "Cabaña frente a los Esteros del Iberá",
  "nombreTurista": "Laura Fernández",
  "nombrePrestador": "Carlos Gómez",
  "fecha": "2026-12-20",
  "cantidadLugares": 2,
  "estado": "Pendiente",
  "whatsappUrl": null
}
```

## 3. Ejemplo de Respuesta de Error (`400 / 401 / 403 / 404`)
```json
{
  "statusCode": 400,
  "mensaje": "No hay cupos suficientes disponibles para la fecha seleccionada.",
  "errores": null
}
```