# Sistema de reservas: instalación del script de Google

El script `Codigo.gs` hace dos cosas para la web:

1. **Lee el calendario de Airbnb** y le pasa a la web solo las noches ocupadas. El link de Airbnb queda guardado en tu cuenta de Google, nunca en el código público.
2. **Guarda cada solicitud** (nombre, teléfono, personas, fechas) en una planilla, aunque la persona no termine de enviar el WhatsApp.

Es gratis y no necesita servidor. Se instala una sola vez, en unos 10 minutos.

## 1. Conseguir el link del calendario de Airbnb

En Airbnb, entrá a **Calendario**, elegí VillaMagna y buscá **Disponibilidad → Conectar calendarios** (o "Sincronizar calendarios") → **Exportar calendario**. Copiá el link que termina en `.ics`.

No lo publiques ni lo pegues en el código de la web.

## 2. Crear la planilla y el script

1. En Google Drive, creá una planilla nueva llamada **VillaMagna - Solicitudes**.
2. En la planilla: **Extensiones → Apps Script**.
3. Borrá el contenido de `Código.gs` y pegá todo el contenido de `Codigo.gs`.
4. Guardá (ícono del disquete).

## 3. Guardar el link de Airbnb

1. En el editor de Apps Script, abrí **Configuración del proyecto** (el engranaje, a la izquierda).
2. Bajá hasta **Propiedades del script → Agregar propiedad del script**.
3. Propiedad: `AIRBNB_ICAL_URL`. Valor: el link de Airbnb.
4. **Guardar propiedades del script**.

## 4. Probar que lee Airbnb

1. Volvé al editor, elegí la función **probarDisponibilidad** en la barra de arriba y tocá **Ejecutar**.
2. La primera vez Google pide permisos: aceptalos con tu cuenta. Si aparece "Google no verificó esta app", tocá **Configuración avanzada → Ir a (nombre del proyecto)**. Es tu propio script.
3. En el **Registro de ejecución** tienen que aparecer las fechas ocupadas, por ejemplo `["2026-12-18","2026-12-20"]`.

## 5. Publicarlo como aplicación web

1. **Implementar → Nueva implementación**.
2. En "Tipo", elegí **Aplicación web**.
3. **Ejecutar como:** Yo. **Quién tiene acceso:** Cualquier usuario.
4. **Implementar** y copiá la **URL de la aplicación web** (termina en `/exec`).

Esa URL va en `index.html`, en la línea `var BOOKING_API_URL = "";`. Si me la pasás, la pongo yo.

Para comprobarla, abrí en el navegador la URL agregando `?action=availability` al final. Tiene que mostrar algo como `{"booked":[["2026-12-18","2026-12-20"]]}`.

## Cómo funciona en el día a día

- **El calendario de la web se actualiza solo** con lo que está en Airbnb, con hasta 10 minutos de demora.
- **Cuando confirmás una reserva que llegó por la web**, bloqueá esas fechas en Airbnb. Así desaparecen de la web y nadie más puede reservarlas en ninguno de los dos lados.
- **Cada solicitud queda en la hoja "Solicitudes"** de la planilla, con fecha y hora.

## Si cambiás el script más adelante

Después de editar `Codigo.gs`, andá a **Implementar → Gestionar implementaciones → editar (lápiz) → Versión: Nueva versión → Implementar**. La URL no cambia.
