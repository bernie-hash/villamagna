// Lee los calendarios de Airbnb (iCal) de cada propiedad y guarda las noches ocupadas
// en data/disponibilidad.json, que es lo que lee el calendario de la web.
// Los links de Airbnb llegan como variables de entorno desde los secretos del repositorio:
// nunca se guardan en el código ni en el archivo publicado.
import { readFile, writeFile, mkdir } from "node:fs/promises";

const PROPERTIES = { regina: "AIRBNB_ICAL_REGINA", giulia: "AIRBNB_ICAL_GIULIA" };
const OUTPUT = "data/disponibilidad.json";

const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Argentina/Mendoza" }).format(new Date());
const icalDate = (d) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6, 8)}`;
function nextDay(iso) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

// Rangos ocupados como [llegada, salida): la salida no cuenta como noche
export function parseIcal(text) {
  const unfolded = text.replace(/\r?\n[ \t]/g, "");
  const ranges = [];
  for (const block of unfolded.split("BEGIN:VEVENT").slice(1)) {
    const start = /\nDTSTART[^:\n]*:(\d{8})/.exec(block);
    if (!start) continue;
    const end = /\nDTEND[^:\n]*:(\d{8})/.exec(block);
    const from = icalDate(start[1]);
    const to = end ? icalDate(end[1]) : nextDay(from);
    if (to > today) ranges.push([from, to]);
  }
  return ranges.sort((a, b) => (a[0] < b[0] ? -1 : 1));
}

async function main() {
  let previous = { properties: {} };
  try { previous = JSON.parse(await readFile(OUTPUT, "utf8")); } catch {}

  const properties = {};
  let failures = 0;
  for (const [key, envName] of Object.entries(PROPERTIES)) {
    const url = process.env[envName];
    try {
      if (!url) throw new Error(`falta el secreto ${envName}`);
      const res = await fetch(url, { headers: { "User-Agent": "VillaMagna-disponibilidad" } });
      if (!res.ok) throw new Error(`Airbnb respondió ${res.status}`);
      const text = await res.text();
      if (!text.includes("BEGIN:VCALENDAR")) throw new Error("la respuesta no es un calendario");
      properties[key] = parseIcal(text);
      console.log(`${key}: ${properties[key].length} rangos ocupados`);
    } catch (err) {
      failures++;
      // Si un calendario falla, se conserva el último dato bueno de esa propiedad
      properties[key] = previous.properties?.[key] ?? null;
      console.error(`${key}: ERROR ${err.message}`);
    }
  }

  if (JSON.stringify(properties) === JSON.stringify(previous.properties)) {
    console.log("Sin cambios en la disponibilidad.");
  } else {
    await mkdir("data", { recursive: true });
    await writeFile(OUTPUT, JSON.stringify({ actualizado: new Date().toISOString(), properties }, null, 1) + "\n");
    console.log(`Disponibilidad actualizada en ${OUTPUT}.`);
  }
  if (failures === Object.keys(PROPERTIES).length) process.exit(1);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) await main();
