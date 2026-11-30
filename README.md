# Rumbo

Buscador de vuelos y alquileres con un diseño inspirado en la señalética de los aeropuertos.
Proyecto de portafolio hecho con React y Vite. Todos los datos son de ejemplo.

## Qué incluye

- Buscador de vuelos (ida y vuelta, adultos y niños) y alquileres, con autocompletado por teclado
- Resultados con filtros, orden, rango de precio y calendario de precios por fecha
- Pesos o dólares (cotización fija de ejemplo) y modo claro y oscuro
- Favoritos y reservas simuladas, guardadas en el navegador
- Cuentas de demostración sin servidor (no uses una contraseña real)
- Búsqueda en la URL para compartir resultados
- Destinos filtrables por presupuesto, tablero de salidas en vivo y preguntas frecuentes
- Accesible: foco atrapado en los modales, navegación con teclado y respeto por `prefers-reduced-motion`

## Tecnologías

React, Vite y CSS puro (sin librerías de UI).

## Cómo correrlo

    npm install
    npm run dev

## Estructura

    src/
      components/   piezas de la interfaz
      context/      preferencias: moneda, tema, favoritos y reservas
      data/         datos y generadores de ejemplo
      hooks/        hooks reutilizables
      utils/        fechas, formato, URL y cuentas
      styles/       estilos globales y tema oscuro

## Autor

Danilo · www.linkedin.com/in/danilo-lobato-03a230339