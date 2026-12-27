/**
 * Plantilla: Captura de Leads Web -> Google Sheets + Email (+ Telegram opcional)
 * Licencia MIT - com+dev (https://desarrollos-com.com/)
 *
 * Pasos de instalación (5 minutos):
 * 1. Crea un Google Sheet vacío y abre: Extensiones -> Apps Script.
 * 2. Pega este código completo y edita CONFIG abajo.
 * 3. Guarda y haz clic en: Implementar -> Nueva implementación -> Aplicación web.
 *    - Ejecutar como: Tú
 *    - Quién tiene acceso: Cualquiera
 * 4. Copia la URL terminada en "/exec" y pégala en tu formulario web (APPS_SCRIPT_URL).
 */

const CONFIG = {
  BRAND_NAME: "Tu Empresa",
  NOTIFICATION_EMAIL: "tu-correo@empresa.com",
  // Opcional: deja vacío ("") si no deseas alertas por Telegram
  TELEGRAM_BOT_TOKEN: "",
  TELEGRAM_CHAT_ID: ""
};

const HEADERS = [
  "Fecha / Timestamp",
  "Origen / Tipo",
  "Nombre",
  "Email",
  "WhatsApp / Teléfono",
  "Empresa",
  "Mensaje",
  "URL Origen"
];

function escapeHtml(value) {
  return String(value || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function sanitizeSheetCell(value) {
  const s = String(value || "").trim();
  // Evita inyección de fórmulas en Google Sheets (=, +, -, @)
  if (/^[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function ensureHeaders(sheet) {
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
    sheet.getRange(1, 1, 1, HEADERS.length)
      .setFontWeight("bold")
      .setBackground("#1F2937")
      .setFontColor("#FFFFFF")
      .setHorizontalAlignment("center");
  }
}

function doPost(e) {
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    ensureHeaders(sheet);

    const fecha = data.fecha ? new Date(data.fecha) : new Date();
    const row = [
      fecha,
      sanitizeSheetCell(data.tipo || "Formulario Web"),
      sanitizeSheetCell(data.nombre),
      sanitizeSheetCell(data.email),
      sanitizeSheetCell(data.telefono),
      sanitizeSheetCell(data.empresa),
      sanitizeSheetCell(data.mensaje),
      sanitizeSheetCell(data.origen_url)
    ];

    sheet.appendRow(row);
    sendEmailAlert(data);
    sendTelegramAlert(data);

    return ContentService.createTextOutput(JSON.stringify({
      result: "success",
      message: "Lead registrado correctamente"
    })).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      result: "error",
      message: String(err)
    })).setMimeType(ContentService.MimeType.JSON);
  }
}

function sendEmailAlert(data) {
  if (!CONFIG.NOTIFICATION_EMAIL || CONFIG.NOTIFICATION_EMAIL === "tu-correo@empresa.com") {
    return;
  }

  const nombre = escapeHtml(data.nombre || "No provisto");
  const email = escapeHtml(data.email || "No provisto");
  const telefono = escapeHtml(data.telefono || "No provisto");
  const empresa = escapeHtml(data.empresa || "No provisto");
  const mensaje = escapeHtml(data.mensaje || "No provisto");
  const origen = escapeHtml(data.origen_url || "No provisto");
  const waDigits = String(data.telefono || "").replace(/[^0-9]/g, "");
  const waButton = waDigits
    ? `<a href="https://wa.me/${waDigits}" style="background:#25D366;color:#fff;padding:10px 18px;border-radius:6px;text-decoration:none;font-weight:bold;display:inline-block;">Responder por WhatsApp</a>`
    : "";

  const htmlBody = `
    <div style="font-family:Arial,sans-serif;max-width:600px;padding:20px;border:1px solid #e5e7eb;border-radius:8px;color:#111827;">
      <h2 style="margin-top:0;color:#EA580C;">Nuevo lead en ${escapeHtml(CONFIG.BRAND_NAME)}</h2>
      <table style="width:100%;border-collapse:collapse;">
        <tr><td style="padding:8px;font-weight:bold;border-bottom:1px solid #eee;">Nombre</td><td style="padding:8px;border-bottom:1px solid #eee;">${nombre}</td></tr>
        <tr><td style="padding:8px;font-weight:bold;border-bottom:1px solid #eee;">Email</td><td style="padding:8px;border-bottom:1px solid #eee;">${email}</td></tr>
        <tr><td style="padding:8px;font-weight:bold;border-bottom:1px solid #eee;">WhatsApp / Tel.</td><td style="padding:8px;border-bottom:1px solid #eee;">${telefono}</td></tr>
        <tr><td style="padding:8px;font-weight:bold;border-bottom:1px solid #eee;">Empresa</td><td style="padding:8px;border-bottom:1px solid #eee;">${empresa}</td></tr>
        <tr><td style="padding:8px;font-weight:bold;border-bottom:1px solid #eee;">Mensaje</td><td style="padding:8px;border-bottom:1px solid #eee;">${mensaje}</td></tr>
        <tr><td style="padding:8px;font-weight:bold;">Origen</td><td style="padding:8px;">${origen}</td></tr>
      </table>
      <div style="margin-top:20px;">${waButton}</div>
    </div>
  `;

  MailApp.sendEmail({
    to: CONFIG.NOTIFICATION_EMAIL,
    subject: `Nuevo Lead - ${CONFIG.BRAND_NAME} (${data.nombre || "Sin nombre"})`,
    htmlBody: htmlBody
  });
}

function sendTelegramAlert(data) {
  if (!CONFIG.TELEGRAM_BOT_TOKEN || !CONFIG.TELEGRAM_CHAT_ID) {
    return;
  }

  const text = [
    `Nuevo Lead - ${CONFIG.BRAND_NAME}`,
    `Nombre: ${data.nombre || "-"}`,
    `Empresa: ${data.empresa || "-"}`,
    `Email: ${data.email || "-"}`,
    `Tel/WA: ${data.telefono || "-"}`,
    `Mensaje: ${String(data.mensaje || "-").slice(0, 250)}`
  ].join("\n");

  UrlFetchApp.fetch(`https://api.telegram.org/bot${CONFIG.TELEGRAM_BOT_TOKEN}/sendMessage`, {
    method: "post",
    contentType: "application/json",
    payload: JSON.stringify({
      chat_id: CONFIG.TELEGRAM_CHAT_ID,
      text: text
    }),
    muteHttpExceptions: true
  });
}
