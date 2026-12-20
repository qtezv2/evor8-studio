# EvoR8 Studio

Portfolio cinematográfico de EvoR8 Studio para promoción de productos, animación 3D y motion graphics.

## Estado del proyecto

La versión web revisada está preparada en `index.html`. La interfaz, estilos, animaciones, navegación y marca están incluidos en el repositorio. Los archivos multimedia se conservan en el paquete completo del proyecto y deben copiarse a las rutas indicadas más abajo para que la web funcione íntegramente.

## Estructura requerida

```text
/
├── index.html
├── assets/
│   └── evor8.svg
├── media/
│   ├── creation.m4a
│   ├── product-showreel.mp4
│   ├── desktop/
│   │   ├── 01.mp4
│   │   ├── 02.mp4
│   │   └── 03.mp4
│   └── mobile/
│       ├── 01.mp4
│       ├── 02.mp4
│       └── 03.mp4
└── production/
    └── fuentes/
        ├── render.cpp
        ├── type.js
        ├── mix.py
        └── RENDER.txt
```

## Ejecutar en local

1. Mantén la estructura de carpetas anterior.
2. Abre `index.html` en Chrome, Edge o Safari.
3. La introducción comienza sin sonido; el control SOUND permite activarlo.
4. Pulsa la luz central para entrar y después EXPLORE WORK para abrir el portfolio.

## Publicación en GitHub Pages

Cuando todos los archivos de `media/` estén presentes:

1. Abre **Settings → Pages**.
2. En **Build and deployment**, selecciona **Deploy from a branch**.
3. Elige la rama `main` y la carpeta `/ (root)`.
4. Guarda los cambios y espera a que GitHub publique el sitio.

## Archivos multimedia

La web utiliza seis clips de introducción (versiones desktop y mobile), la mezcla de audio y el showreel de producto. No elimines ni renombres esos archivos: las rutas están referenciadas directamente desde `index.html`.

El proyecto completo se conserva también como paquete ZIP generado en esta conversación. Este repositorio contiene el código fuente textual; los binarios multimedia deben añadirse desde ese paquete antes de activar Pages.

## Producción

La carpeta `production/fuentes` conserva los fuentes de render y mezcla de la introducción original. La versión revisada de `index.html` es la entrada principal del portfolio.
