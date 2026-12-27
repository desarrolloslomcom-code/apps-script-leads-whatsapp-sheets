# Plantilla Web → Google Sheets → Email / Telegram + WhatsApp (`apps-script-leads-whatsapp-sheets`)

Solución gratuita (`$0` en licencias de CRM) para pymes que reciben solicitudes desde su sitio web y quieren:
1. Registrar cada lead en una hoja de **Google Sheets** al instante.
2. Recibir una alerta por **correo electrónico** (con botón clicable para responder directo por WhatsApp).
3. Recibir alerta opcional en **Telegram** en tiempo real.
4. Ofrecer un botón directo a **WhatsApp (`wa.me`)** con mensaje y parámetros UTM.

## Características de seguridad incluidas
- **Protección contra inyección de fórmulas en Sheets** (`=`, `+`, `-`, `@`).
- **Escape HTML** de todos los campos del usuario antes de insertarlos en el correo.
- Crea encabezados automáticamente solo si la hoja está vacía (no sobrescribe tus datos).

## Instalación en 5 minutos
1. Crea una hoja nueva en Google Sheets.
2. Ve a **Extensiones → Apps Script**, pega el contenido de [`Code.gs`](Code.gs) y configura `CONFIG` (`BRAND_NAME`, `NOTIFICATION_EMAIL` y opcionalmente `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID`).
3. Haz clic en **Implementar → Nueva implementación → Aplicación web** (*Ejecutar como: Tú* · *Quién tiene acceso: Cualquiera*).
4. Copia la URL `/exec` generada y pégala en `APPS_SCRIPT_URL` dentro de [`ejemplo-formulario.html`](ejemplo-formulario.html) (y reemplaza `584120000000` por tu número de WhatsApp con código de país).

## Implementación y automatización empresarial a medida
Si necesitas conectar formularios web con **n8n, Python, bots de WhatsApp, CRM o facturación**, conoce los servicios de **[com+dev (desarrollos-com.com)](https://desarrollos-com.com/)**:
- [Automatización con n8n, Python y WhatsApp para Empresas](https://desarrollos-com.com/automatizacion-n8n-python-whatsapp-empresas.html)
- [Diagnóstico Digital Gratuito](https://desarrollos-com.com/#diagnostico-digital)

## Licencia
MIT — © 2026 Chel Oliveros (`com+dev`).
