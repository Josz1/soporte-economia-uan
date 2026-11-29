# Soporte Técnico UAN — Unidad Académica de Economía

Aplicación Web Progresiva (PWA) para la gestión, reporte y seguimiento en tiempo real de incidencias técnicas en los 24 espacios oficiales de la **Unidad Académica de Economía** de la **Universidad Autónoma de Nayarit (UAN)**.

- **Aplicación en producción (Firebase Hosting):** https://soporte-economia-uan.web.app
- **Autor:** Josseph Ernesto Paredes Rivera (Matrícula `22013190`)
- **Carrera:** Licenciatura en Sistemas Computacionales · 9.º semestre (*Proyecto Profesionalizante Avanzado*)
- **Director de tesis:** Mtro. Ángel Armando Benítez Carrazco

## Tecnologías utilizadas

- **Interfaz cliente (PWA):** HTML5, CSS3, JavaScript (ES Modules), Service Worker (`sw.js`), Web App Manifest (`manifest.webmanifest`) y SheetJS (importación masiva de Excel/CSV).
- **Alojamiento web:** Firebase Hosting (HTTPS con control de caché).
- **Base de datos en tiempo real:** Firebase Cloud Firestore (colecciones `tickets`, `usuarios` y `aulas`, plan Spark).

## Funcionalidades principales

- **Acceso institucional y seguridad:** Inicio de sesión por correo `@uan.edu.mx` o matrícula con autocompletado, bloqueo a cuentas no registradas, PIN privado con recuperación en dos pasos para administradores, privacidad entre usuarios y suspensión temporal de cuentas.
- **Reporte estructurado en ~40 segundos:** Buscador predictivo de los 24 espacios oficiales, campos dinámicos obligatorios de cubículo o etiqueta de computadora (`PC-XX`), botones rápidos de equipo, fotografía opcional y bloqueo automático de reportes duplicados en vivo.
- **Panel de Soporte Técnico (`Tickets Detallados`):** Indicadores KPI y gráficas en vivo, filtros por periodo, asignación automática de técnico responsable, borrado lógico con vista de auditoría y restauración, exportación en un clic a **CSV (Excel)** y **Resumen PDF** institucional.
- **Directorio de Aulas y Códigos QR:** Agrupación por edificios (`Edificio Administrativo`, `Edificio 1 Eco 1–5`, `Edificio 2 Eco 6–15`, `Laboratorio 1`, `Laboratorio 2`, `Taller` y `Posgrado`) con generación de carteles QR imprimibles para reporte directo.
- **Notificaciones en tiempo real:** Alertas del navegador y vibración en dispositivos móviles al registrarse nuevos reportes o cambios de estatus.

## Estructura del proyecto

```text
web-soporte-uan/
├── index.html            # Estructura principal de la aplicación y modales
├── styles.css            # Diseño responsivo y estilos institucionales UAN
├── app.js                # Lógica de negocio, reglas anti-duplicados y conexión Firestore
├── sw.js                 # Service Worker para instalación PWA y actualizaciones
├── manifest.webmanifest  # Manifiesto PWA e íconos instalables
├── firebase.json         # Configuración de Firebase Hosting y encabezados de caché
├── .firebaserc           # Proyecto de Firebase asociado
└── assets/               # Escudos oficiales e íconos PWA (512x512 maskable/any)
```
