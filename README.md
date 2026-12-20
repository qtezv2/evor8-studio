# EvoR8 Studio

Portfolio cinematográfico de EvoR8 Studio. La experiencia comienza con la introducción original **The Creation of Motion** y, al pulsar **Explore Work**, abre un portfolio horizontal con tres paneles: Work, Services y Contact.

## Qué incluye

- Introducción original de las manos: vídeos 16:9 y 9:16, animación de partículas y sonido opcional a volumen bajo.
- Showreel completo de producto: auriculares, teclado y ratón; 1920 × 1080, 60 fps, audio estéreo.
- Reproductor propio: play/pause, barra de progreso, tiempo, volumen, mute y ampliación a pantalla completa. No utiliza los controles nativos del navegador.
- Navegación horizontal con rueda del ratón en escritorio y desplazamiento vertical táctil en móvil.
- Servicios enfocados a product films, animación 3D y motion graphics.
- Contacto mediante el perfil de TikTok de EvoR8.

## Vista previa local (Windows)

1. Extrae el ZIP completo.
2. Ejecuta `preview.bat`.
3. Se abrirá `http://localhost:4173/?preview=1` en el navegador, directamente en el portfolio.
4. Para probar la entrada cinematográfica completa, abre `http://localhost:4173/`.

Se necesita Python 3. Si no está instalado, abre la carpeta con VS Code y utiliza la extensión **Live Server**.

## Estructura

```text
/
├── index.html
├── preview.bat
├── assets/evor8.svg
├── media/
│   ├── creation.m4a
│   ├── product-showreel.mp4
│   ├── product-poster.jpg
│   ├── desktop/01.mp4 02.mp4 03.mp4
│   └── mobile/01.mp4 02.mp4 03.mp4
└── production/
    └── fuentes/  # fuentes de render, mezcla y rig
```

## Sincronizar todos los archivos con GitHub

El código ya está en `qtezv2/evor8-studio`. Para añadir también los vídeos (archivos binarios):

1. Descarga y extrae el paquete completo.
2. En GitHub Desktop, clona `https://github.com/qtezv2/evor8-studio.git`.
3. Copia el contenido de la carpeta `evor8_site` dentro de la carpeta clonada y acepta sobrescribir los archivos de código existentes.
4. En GitHub Desktop, crea el commit `Add original intro and product showreel media` y pulsa **Push origin**.

Así quedarán en el mismo repositorio el código y todos los recursos que necesita la web. El showreel pesa aproximadamente 71 MB; los archivos individuales están dentro del límite habitual de GitHub.

## Publicación

El repositorio puede desplegarse con GitHub Pages mediante el workflow de `.github/workflows/pages.yml`. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente. Después, cada push a `main` ejecutará el despliegue. El workflow comprueba primero que todos los vídeos y el audio estén presentes.

Antes de publicar, comprueba que la carpeta `media/` está incluida en el repositorio. Los vídeos son archivos binarios y no deben sustituirse por archivos de texto ni por capturas.

**Visibilidad:** GitHub Free permite Pages en repositorios públicos; para usar Pages desde un repositorio privado hace falta GitHub Pro, Team o Enterprise. Aunque el repositorio sea privado, la web publicada es pública. No se ha cambiado la visibilidad del repositorio.

## Cambios de diseño de esta versión

- Titular y microtextos más pequeños, con jerarquía tipográfica contenida.
- Showreel reducido y centrado, con ampliación independiente.
- Controles de reproducción propios para evitar el cursor extraño de los controles nativos.
- Descripción de servicios ajustada a lo que muestra el vídeo real: producto, 3D y motion graphics.
- Contacto como último panel, manteniendo el estilo minimalista.