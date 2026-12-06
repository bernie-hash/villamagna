# Sistema de reservas: instalación del script de Google

El script `Codigo.gs` hace dos cosas para la web:

1. **Lee los calendarios de Airbnb de Regina y de Giulia** y le pasa a la web solo las noches ocupadas de cada una. Los links de Airbnb quedan guardados en tu cuenta de Google, nunca en el código público.
2. **Guarda cada solicitud** (propiedad, nombre, personas, fechas) en una planilla, aunque la persona no termine de enviar el WhatsApp.

Es gratis y no necesita servidor. Se instala una sola vez, en unos 10 minutos.

## 1. Conseguir los links de los calendarios de Airbnb

Regina y Giulia son dos anuncios distintos, así que cada una tiene su propio link. Para cada anuncio: en Airbnb, entrá a **Calendario**, elegí el anuncio y buscá **Disponibilidad → Conectar calendarios** (o "Sincronizar calendarios") → **Exportar calendario**. Copiá el link que termina en `.ics`.

No los publiques ni los pegues en el código de la web.

## 2. Crear la planilla y el script

1. En Google Drive, creá una planilla nueva llamada **VillaMagna - Solicitudes**.
2. En la planilla: **Extensiones → Apps Script**.
3. Borrá el contenido de `Código.gs` y pegá todo el contenido de `Codigo.gs`.
4. Guardá (ícono del disquete).

## 3. Guardar los links de Airbnb

1. En el editor de Apps Script, abrí **Configuración del proyecto** (el engranaje, a la izquierda).
2. Bajá hasta **Propiedades del script → Agregar propiedad del script** y cargá dos:
   - Propiedad `AIRBNB_ICAL_REGINA`, con el link del anuncio de Regina.
   - Propiedad `AIRBNB_ICAL_GIULIA`, con el link del anuncio de Giulia.
3. **Guardar propiedades del script**.

Si por ahora tenés solo uno de los dos links, cargá ese. La web muestra el calendario de esa propiedad y, para la otra, avisa que no pudo cargar la disponibilidad.

## 4. Probar que lee Airbnb

1. Volvé al editor, elegí la función **probarDisponibilidad** en la barra de arriba y tocá **Ejecutar**.
2. La primera vez Google pide permisos: aceptalos con tu cuenta. Si aparece "Google no verificó esta app", tocá **Configuración avanzada → Ir a (nombre del proyecto)**. Es tu propio script.
3. En el **Registro de ejecución** tienen que aparecer las fechas ocupadas de cada propiedad, por ejemplo `regina: [["2026-12-18","2026-12-20"]]`.

## 5. Publicarlo como aplicación web

1. **Implementar → Nueva implementación**.
2. En "Tipo", elegí **Aplicación web**.
3. **Ejecutar como:** Yo. **Quién tiene acceso:** Cualquier usuario.
4. **Implementar** y copiá la **URL de la aplicación web** (termina en `/exec`).

Esa URL va en `index.html`, en la línea `var BOOKING_API_URL = "";`. Si me la pasás, la pongo yo.

Para comprobarla, abrí en el navegador la URL agregando `?action=availability` al final. Tiene que mostrar algo como `{"properties":{"regina":[["2026-12-18","2026-12-20"]],"giulia":[]},"errors":{}}`.

## Cómo funciona en el día a día

- **El calendario de la web se actualiza solo** con lo que está en Airbnb, con hasta 10 minutos de demora. Muestra las fechas de la propiedad que elige cada persona.
- **Cuando confirmás una reserva que llegó por la web**, bloqueá esas fechas en el anuncio de Airbnb de esa propiedad. Así desaparecen de la web y nadie más puede reservarlas en ninguno de los dos lados.
- **Cada solicitud queda en la hoja "Solicitudes"** de la planilla, con fecha y hora.

## Si cambiás el script más adelante

Después de editar `Codigo.gs`, andá a **Implementar → Gestionar implementaciones → editar (lápiz) → Versión: Nueva versión → Implementar**. La URL no cambia.
