# 🌿 SapucApp

**Turismo cultural en Corrientes · Hackathon Devlights**

SapucApp conecta a quienes visitan Corrientes con prestadores locales. Desde una misma plataforma, un turista podrá encontrar una peña, buscar alojamiento, coordinar un traslado o contratar un guía, consultar los cupos para su fecha y solicitar una reserva.

> **Estado del proyecto:** en desarrollo. Este README describe el alcance previsto para la primera demo.

## 🧉 Una noche de peña con SapucApp

Una pareja visita Corrientes y quiere ir a una peña el sábado. Filtra los servicios por categoría, fecha y zona, ubica una propuesta en el mapa y solicita dos lugares. El prestador recibe el pedido y confirma la reserva. En ese momento se habilita el botón de WhatsApp para que puedan coordinar los detalles.

## 👥 ¿Quién usa la plataforma?

| Perfil | ¿Qué puede hacer en la demo? |
| --- | --- |
| **Turista** | Explorar servicios aprobados, ubicarlos en el mapa, solicitar lugares y consultar sus solicitudes en **Mis reservas**. |
| **Prestador** | Publicar servicios con fotos, precio, ubicación y cupos. Editar, pausar o eliminar sus publicaciones y responder las solicitudes recibidas. |
| **Administrador** | Aprobar o rechazar publicaciones y activar o suspender usuarios y servicios desde una cuenta preconfigurada. |

## 📍 Servicios que se pueden explorar

| Categoría | Ejemplo |
| --- | --- |
| 🏡 **Alojamiento** | Buscar una estadía en la zona que el turista quiere visitar. |
| 🪗 **Peñas** | Encontrar una peña de chamamé con lugares para la fecha elegida. |
| 🚐 **Traslados** | Consultar un traslado disponible para llegar a una actividad. |
| 🧭 **Guías** | Solicitar lugares en un recorrido acompañado por un guía local. |

## 🗓️ ¿Cómo funciona una reserva?

1. El turista elige un servicio aprobado, selecciona una fecha e indica cuántos lugares necesita.
2. Si hay cupos disponibles, envía la solicitud. La reserva aparece como **Pendiente** en su panel.
3. El prestador revisa el pedido y decide si lo confirma o lo rechaza.
4. El turista ve el resultado en **Mis reservas**. Si está **Confirmada**, puede contactar al prestador por WhatsApp.

| Estado | Qué ve el turista | Contacto por WhatsApp |
| --- | --- | :---: |
| 🟡 **Pendiente** | El prestador todavía tiene que responder. | — |
| 🟢 **Confirmada** | El prestador aceptó la solicitud. | Habilitado |
| 🔴 **Rechazada** | El prestador rechazó la solicitud. | — |

## 🛠️ ¿Cómo se organiza el proyecto?

| Componente | Responsabilidad |
| --- | --- |
| **Frontend** | Mostrar el catálogo, el mapa, los formularios y los paneles de cada perfil. |
| **Backend / API** | Validar quién puede realizar cada acción, consultar disponibilidad y gestionar publicaciones y reservas. |
| **Base de datos** | Guardar usuarios, servicios, cupos por fecha y reservas con sus estados. |

## 🤝 Trabajo en equipo

Para cada tarea, proponemos crear una rama con un nombre descriptivo, como `feature/catalogo-servicios` o `feature/solicitud-reserva`. Cuando el cambio esté listo, se abre un **pull request** que explique qué se agregó y cómo probarlo antes de integrarlo a `main`.
