# Mis Gastos v2.0 Beta (App Móvil PWA Compartible)

Aplicación móvil instalable (PWA) para control de gastos, semáforo de pagos y plan de liberación de deudas, diseñada para compartir con familia y amigos sin exponer datos privados.

## Novedades de la v2.0 Beta
- **Privacidad garantizada:** Cero datos personales precargados en el código. Cada persona guarda su información localmente en su propio teléfono.
- **Pantalla de Bienvenida (Onboarding):** Permite elegir nombre y arrancar con *Datos de Ejemplo (Demo)*, *Desde Cero* o *Restaurar Respaldo JSON*.
- **Interfaz Móvil Fintech:** Tarjeta principal con balance y tasa de ahorro, captura rápida con botones de monto (+50, +100, +500), categorías táctiles y edición directa en celular sin tablas anchas.
- **Botón "Opinar" integrado:** Tus familiares y amigos pueden calificarte la app y enviarte sugerencias directo por WhatsApp.
- **Íconos PNG nativos (192px y 512px) + Banner de Instalación:** Permite instalarla en Android y iPhone en dos toques.

## Cómo probar y publicar en Netlify
1. Abre esta carpeta en Visual Studio Code y ejecuta:
   ```bash
   npm install
   npm run dev
   ```
2. Para publicarla y compartir el enlace con familia y amigos:
   ```bash
   npm run build
   ```
3. Arrastra la carpeta `dist` resultante a **Netlify Drop** (`https://app.netlify.com/drop`) y comparte el enlace generado.
