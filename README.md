# Villamagna Potrerillos

Web de Villamagna (Potrerillos, Mendoza) con dos propiedades: **Regina** (casa grande, hasta 4 personas) y **Giulia** (cabaña, hasta 2 personas). Estadía mínima: 2 noches.

## Sistema de reservas

El formulario de la sección Reservas funciona así:

1. La persona elige la propiedad, las fechas en el calendario y la cantidad de personas, y escribe su nombre.
2. El calendario solo deja elegir noches libres según Airbnb.
3. Al enviar, se abre WhatsApp con la ficha completa dirigida al número de Villamagna.

El número de WhatsApp y las reglas de cada propiedad están al principio del `<script>` de `index.html` (`WHATSAPP_NUMBER` y `PROPERTIES`).

## Disponibilidad desde Airbnb

Una automatización de GitHub (`.github/workflows/disponibilidad.yml`) lee cada hora los calendarios de Airbnb de las dos propiedades y guarda las noches ocupadas en `data/disponibilidad.json`. La web lee ese archivo.

Los links de Airbnb llevan una clave privada, así que no están en el código: se guardan como **secretos** del repositorio.

### Configuración (una sola vez)

1. En GitHub: **Settings → Secrets and variables → Actions → New repository secret**.
2. Crear dos secretos:
   - Name `AIRBNB_ICAL_REGINA`, Secret: el link de "Exportar calendario" del anuncio de Regina.
   - Name `AIRBNB_ICAL_GIULIA`, Secret: el link de "Exportar calendario" del anuncio de Giulia.
3. Ir a **Actions → Actualizar disponibilidad → Run workflow** para la primera carga. A partir de ahí corre sola cada hora.

Si la ejecución aparece en rojo, abrirla: el registro dice qué propiedad falló y por qué (por ejemplo, un secreto mal pegado).

### En el día a día

- La web se actualiza sola, con hasta una hora de demora respecto de Airbnb.
- Cuando se confirma una reserva que llegó por la web, hay que bloquear esas fechas en el anuncio de Airbnb de esa propiedad.
- GitHub pausa las automatizaciones programadas si el repositorio pasa 60 días sin cambios. Si pasa, aparece un aviso en la pestaña Actions con un botón para reactivarla.

## SEO

- `robots.txt` permite indexar todo el sitio y avisa dónde está el sitemap.
- `sitemap.xml` lista la página y sus fotos. Si se agregan o cambian fotos, actualizar las entradas `image:image` y la fecha `lastmod`.
- La URL canónica es `https://villamagnamza.com/` (etiqueta `canonical` en `index.html`).
