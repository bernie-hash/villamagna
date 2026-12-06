/**
 * VillaMagna: disponibilidad desde Airbnb y registro de solicitudes de reserva.
 *
 * Este script vive dentro de la planilla "VillaMagna - Solicitudes" (Extensiones > Apps Script)
 * y se publica como aplicación web. La web lo usa de dos formas:
 *   - GET  ?action=availability  devuelve las noches ocupadas según el calendario de Airbnb.
 *   - POST (texto JSON)          agrega una fila con la solicitud a la hoja "Solicitudes".
 *
 * Configuración: Configuración del proyecto (engranaje) > Propiedades del script >
 *   AIRBNB_ICAL_URL = link de "Exportar calendario" de Airbnb.
 * El link queda guardado acá, nunca en el código público de la web.
 */

var SHEET_NAME = 'Solicitudes';
var CACHE_SECONDS = 600; // 10 minutos: Airbnb se consulta como mucho 6 veces por hora
var TIMEZONE = 'America/Argentina/Mendoza';
var HEADERS = ['Recibida', 'Nombre', 'Teléfono', 'Personas', 'Llegada', 'Salida', 'Noches', 'Idioma'];

function doGet(e) {
  var action = (e && e.parameter && e.parameter.action) || 'availability';
  if (action !== 'availability') return json_({ error: 'Acción desconocida' });
  try {
    return json_({ booked: getBookedRanges_() });
  } catch (err) {
    return json_({ error: String(err) });
  }
}

function doPost(e) {
  var data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json_({ ok: false, error: 'Datos inválidos' });
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    getSheet_().appendRow([
      new Date(),
      text_(data.nombre),
      text_(data.telefono),
      number_(data.personas),
      date_(data.llegada),
      date_(data.salida),
      number_(data.noches),
      text_(data.idioma)
    ]);
  } finally {
    lock.releaseLock();
  }
  return json_({ ok: true });
}

/** Rangos ocupados como [llegada, salida) en formato AAAA-MM-DD. La salida no cuenta como noche. */
function getBookedRanges_() {
  var cache = CacheService.getScriptCache();
  var cached = cache.get('booked');
  if (cached) return JSON.parse(cached);

  var url = PropertiesService.getScriptProperties().getProperty('AIRBNB_ICAL_URL');
  if (!url) throw new Error('Falta la propiedad AIRBNB_ICAL_URL');
  var res = UrlFetchApp.fetch(url, { muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) throw new Error('Airbnb respondió ' + res.getResponseCode());

  var ranges = parseIcal_(res.getContentText());
  cache.put('booked', JSON.stringify(ranges), CACHE_SECONDS);
  return ranges;
}

function parseIcal_(text) {
  var unfolded = text.replace(/\r?\n[ \t]/g, '');
  var today = Utilities.formatDate(new Date(), TIMEZONE, 'yyyy-MM-dd');
  var ranges = [];
  unfolded.split('BEGIN:VEVENT').slice(1).forEach(function (block) {
    var start = /\nDTSTART[^:\n]*:(\d{8})/.exec(block);
    if (!start) return;
    var end = /\nDTEND[^:\n]*:(\d{8})/.exec(block);
    var from = icalDate_(start[1]);
    var to = end ? icalDate_(end[1]) : nextDay_(from);
    if (to > today) ranges.push([from, to]);
  });
  ranges.sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
  return ranges;
}

function icalDate_(d) { return d.slice(0, 4) + '-' + d.slice(4, 6) + '-' + d.slice(6, 8); }

function nextDay_(iso) {
  var p = iso.split('-');
  var d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + 1));
  return Utilities.formatDate(d, 'UTC', 'yyyy-MM-dd');
}

function getSheet_() {
  var book = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = book.getSheetByName(SHEET_NAME);
  if (!sheet) {
    sheet = book.insertSheet(SHEET_NAME);
    sheet.appendRow(HEADERS);
    sheet.setFrozenRows(1);
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold');
  }
  return sheet;
}

// Texto seguro para la planilla: sin fórmulas y con un largo máximo
function text_(v) {
  var s = String(v == null ? '' : v).slice(0, 200).trim();
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
function number_(v) { var n = parseInt(v, 10); return isNaN(n) ? '' : n; }
function date_(v) { return /^\d{4}-\d{2}-\d{2}$/.test(String(v)) ? "'" + v : ''; }

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

/** Prueba manual desde el editor: muestra en el registro las noches ocupadas que lee de Airbnb. */
function probarDisponibilidad() {
  CacheService.getScriptCache().remove('booked');
  Logger.log(JSON.stringify(getBookedRanges_(), null, 1));
}
