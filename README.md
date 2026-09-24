# Organizador de Archivos

Página web para configurar **cómo** se deben organizar los archivos del PC y descargar un **programa listo para usar**. El usuario común solo tiene que descomprimir y hacer doble clic.

Este documento es la propuesta de diseño. Léelo y dime qué corregir antes de implementar.

---

## 1. Idea

El usuario no instala Python, no abre código y no toca un JSON. Entra en la web, configura con un asistente visual y descarga un ZIP que se siente como un programa de verdad, no como un proyecto de desarrollo.

Al abrir el `.exe`, ve **en castellano** qué va a hacer, puede simularlo y solo entonces organiza. Puede deshacer.

Hay dos piezas distintas y no se mezclan:

| Pieza | Quién la ve | Qué es |
|---|---|---|
| La web (este repo) | Nosotros | Asistente, validación, generador del paquete |
| El programa descargado | El usuario | Un organizador compilado + textos claros |

El ZIP **no** incluye el código de la web, ni el `.py` del motor, ni un `config.json` de desarrollador. Eso se queda en el repositorio.

---

## 2. Qué descarga el usuario (el cambio importante)

Un usuario que no programa no gana nada con un `.py` o un JSON: le parece técnico, le da miedo y no le sirve para fiarse. La confianza no viene de “aquí tienes el código”, viene de:

- Poder **leer en español** qué hará el programa, antes de ejecutarlo.
- Que el programa **se lo vuelva a explicar** al abrirlo, con botones claros.
- Poder **simular** y **deshacer**.
- Que no pida administrador ni internet.

### Contenido del ZIP (v1)

```
Organizador-de-archivos/
├── Organizador.exe                 ← lo único que tiene que abrir
├── Qué hará este programa.txt      ← resumen en castellano (para leer con calma)
└── LEEME.txt                       ← 10 líneas: cómo usarlo y qué hacer si Windows avisa
```

Después de usarlo, el propio programa puede crear (no viene en el ZIP):

```
└── Informes/
    ├── Simulacion.txt
    └── Ultima-ejecucion.txt
```

Nada de `organizar.py`, `config.json`, `node_modules` ni carpetas de la web.

### Qué es cada fichero (y por qué está)

**`Organizador.exe`**  
Programa con ventana sencilla (no una consola negra). Tres acciones: *Ver qué haría*, *Organizar ahora*, *Deshacer*. Muestra las reglas en frases, no en código. Las opciones que eligió en la web van **dentro** del ejecutable; el usuario no tiene que “cargar una configuración”.

**`Qué hará este programa.txt`**  
Esto es lo que da seguridad a alguien que no programa. Ejemplo:

```
Este programa NO usa internet y NO pide ser administrador.

Va a MIRAR (no borrar) en:
  • Descargas  (sin entrar en subcarpetas)

Moverá:
  • Fotos (jpg, png, …)     →  Imágenes
  • Documentos (pdf, …)     →  Documentos
  • Lo demás                →  se deja donde está

Si un archivo ya existe en destino: lo renombra (informe (1).pdf).
La primera vez se recomienda pulsar “Ver qué haría”.
Si no te gusta el resultado, usa “Deshacer”.
```

Es el contrato en lenguaje humano. Si no encaja, no ejecuta el `.exe` y punto.

**`LEEME.txt`**  
Instrucciones mínimas: descomprime, abre `Organizador.exe`, si Windows dice “Windows protegió tu PC” es porque el programa no está firmado por una empresa (normal en software pequeño), y cómo deshacer. Sin jerga.

### Qué no va en el ZIP (a propósito)

- Código de la web (React, el asistente, el generador).
- El código fuente del motor (`.py`). El usuario recibe el programa **compilado**, como cualquier app de escritorio.
- Un `config.json` visible. Las reglas viajan embebidas en el `.exe`. El usuario no tiene que entenderlas ni no tocarlas por error.

Quien quiera auditar o cambiar el motor lo hace **en este repositorio**, no en lo que se le entrega al cliente.

---

## 3. Cómo se construye sin “regalar la web”

El `.exe` **no se inventa en el navegador** (eso sería frágil y poco profesional). Hay un motor único, compilado una vez por nosotros:

```
[nuestro repo]
  engine/          → código del organizador (ventana + mover archivos)
  npm run engine   → genera public/Organizador.exe   (compilado)

[el usuario en la web]
  elige opciones   → el navegador copia ESE .exe
                   → le incrusta solo SUS reglas
                   → genera el .txt en castellano
                   → empaqueta el ZIP
```

La web y el motor comparten un **esquema de reglas** (qué carpetas, qué extensiones, qué destinos). Eso no es “el código de la web”: es el contrato de opciones, como la lista de ajustes de cualquier programa.

Analogía: la web es el configurador; el ZIP es el producto. Nadie recibe el panel de administración por descargar la app.

Sin backend: las reglas no se suben a ningún servidor. El navegador solo rellena un hueco reservado dentro de la copia del `.exe` y escribe el texto en español.

---

## 4. Flujo en la web (asistente)

Interfaz en español, pasos numerados, se puede ir atrás sin perder datos. Al final hay un resumen antes de descargar.

```
1. Inicio
2. Origen          → qué carpetas escanear
3. Qué organizar   → tipos de archivo / reglas
4. Destino         → a dónde va cada tipo
5. Conflictos      → qué hacer si el nombre ya existe
6. Exclusiones     → qué no tocar
7. Seguridad       → simulación, deshacer, límites
8. Resumen         → revisar + descargar ZIP
```

### Paso 1 — Inicio

- Explicación corta de qué hace y qué **no** hace.
- Aviso: el programa solo actúa en las carpetas que el usuario elija.
- No pide cuenta ni datos.

### Paso 2 — Carpetas de origen

Selección por checkboxes + rutas personalizadas (texto, validadas):

- Escritorio
- Descargas
- Documentos
- Imágenes
- Vídeos
- Música
- Una o varias rutas extra (`D:\Trabajo`, etc.)

Opciones:

- Incluir subcarpetas (profundidad: 1 / 2 / 3 / ilimitada con tope de seguridad)
- Organizar **dentro** de la misma carpeta o **sacar** los ficheros a destinos estándar
- No entrar en carpetas ocultas ni en las que genere el propio organizador

Las rutas se guardan como **plantillas**, no como rutas de tu PC en la web:

- `{desktop}`, `{downloads}`, `{documents}`, `{pictures}`, `{videos}`, `{music}`
- Rutas libres: el usuario las escribe; el programa las resuelve en **su** Windows al abrir el `.exe`

Así la web nunca “conoce” tu disco. El mismo paquete sirve en cualquier usuario Windows con las mismas reglas.

### Paso 3 — Qué organizar

Categorías predefinidas (activables, con extensiones editables):

| Categoría | Extensiones por defecto (editables) |
|---|---|
| Documentos | `pdf`, `doc`, `docx`, `odt`, `txt`, `rtf`, `xlsx`, `xls`, `csv`, `pptx`, `ppt` |
| Imágenes | `jpg`, `jpeg`, `png`, `gif`, `webp`, `bmp`, `svg`, `heic`, `ico` |
| Vídeos | `mp4`, `mkv`, `avi`, `mov`, `wmv`, `webm` |
| Audio | `mp3`, `wav`, `flac`, `aac`, `ogg`, `m4a` |
| Comprimidos | `zip`, `rar`, `7z`, `tar`, `gz` |
| Código | `py`, `js`, `ts`, `html`, `css`, `json`, `xml`, `java`, `cs` |
| Instaladores | `msi`, `msix` (`.exe` de instaladores: **desactivado por defecto**) |
| Accesos directos | `lnk` (desactivado por defecto) |
| Otros | lo que no entre en ninguna categoría activa |

Reglas extra (todas opcionales):

- **Por fecha:** subcarpetas `2026/09` según fecha de modificación o de creación.
- **Por tamaño:** por ejemplo “mayores de 100 MB” a `Archivos grandes`.
- **Duplicados:** detectar por tamaño + hash; no borrar en v1, solo informar o mover a `_Duplicados`.
- **Prefijos / patrones de nombre:** p. ej. capturas `Captura*.png` → `Capturas`.
- **Dejar sin categoría** en su sitio (no crear una carpeta “Otros” si el usuario no quiere).

En v1 **no** se organizan por contenido (IA / OCR). Solo metadatos y extensión. Más predecible y más seguro.

### Paso 4 — Destinos

Para cada categoría activa, el usuario elige destino:

- Carpeta de usuario de Windows (`Documentos`, `Imágenes`, …)
- Subcarpeta dentro del origen (`Descargas/Imágenes`)
- Ruta personalizada

Plantilla visual tipo:

```
Descargas / fotos     →  Imágenes
Descargas / pdf       →  Documentos
```

El resumen muestra esta tabla en lenguaje claro antes de generar el ZIP. Ese mismo texto es el que acaba en `Qué hará este programa.txt`.

### Paso 5 — Conflictos de nombre

Si `informe.pdf` ya existe en destino:

- Renombrar: `informe (1).pdf`, `informe (2).pdf`
- Saltar (dejar el original)
- Mover a `_Conflictos`
- **No** sobrescribir en v1 (demasiado destructivo)

### Paso 6 — Exclusiones

- El programa se niega a tocar `C:\Windows`, `C:\Program Files`, etc.
- Lista de nombres: `desktop.ini`, `Thumbs.db`, `.git`, `node_modules`
- Lista de extensiones a ignorar
- No se mueve a sí mismo (`Organizador.exe`, los `.txt` del paquete, la carpeta `Informes`)
- Archivos de menos de X KB / más de Y GB (filtros)
- Archivos en uso: los salta y los anota en el informe

### Paso 7 — Seguridad y comportamiento

- **Ver qué haría** recomendado la primera vez: no mueve nada; lista los archivos en el informe y en la ventana.
- **Deshacer:** guarda un diario interno de cada movimiento. El botón lo revierte si los ficheros siguen donde se dejaron.
- **Tope de archivos por ejecución:** p. ej. 500 / 2000 / sin límite (con aviso).
- **No pedir administrador.** Si Windows exigiera elevación, el programa se cierra.
- **Sin red:** el `.exe` no se conecta a internet, no hay telemetría ni actualizaciones silenciosas.

### Paso 8 — Resumen y descarga

Pantalla de revisión (la misma información que irá al `.txt`):

- Carpetas que mirará
- Qué mueve y a dónde, en frases
- Exclusiones
- Qué hará si hay nombres repetidos

Botón: **Descargar programa**.

El navegador monta el ZIP **en el propio ordenador**. Nada se envía a un servidor.

---

## 5. Qué ve el usuario al abrir el `.exe`

Ventana en español, no terminal:

1. Título y una línea: “Este programa solo organiza las carpetas que elegiste en la web.”
2. El mismo resumen que el `.txt` (origen, reglas, conflictos).
3. Botones grandes:
   - **Ver qué haría** (simulación; no mueve nada)
   - **Organizar ahora** (pide confirmación: “Se van a mover N archivos. ¿Seguro?”)
   - **Deshacer última organización**
4. Al terminar: “Hecho: 42 archivos movidos, 2 saltados. Puedes deshacerlo.”
5. Enlace o botón para abrir la carpeta `Informes`.

El doble clic **nunca** organiza en silencio.

---

## 6. Modelo de seguridad (aplicación y usuario)

La seguridad para el usuario común no es “aquí tienes el código”. Es: **entender**, **previsualizar**, **confirmar**, **deshacer**, **límites duros**.

### En la web

- Sin backend en v1: no hay cuentas, no se suben ficheros ni rutas.
- El generador no convierte el texto del usuario en comandos. Solo rellena un bloque de reglas con un formato fijo (carpetas, extensiones, destinos).
- Extensiones: solo letras y números. Se rechaza cualquier cosa que parezca un comando.
- No se genera PowerShell ofuscado ni scripts sueltos.

### En el programa descargado

Lista blanca de acciones: mover, copiar, crear carpeta, escribir informe. Sin comandos del sistema, sin descargas, sin registro de Windows.

Rutas que el programa rechaza:

- `C:\Windows`, `C:\Program Files`, `C:\Program Files (x86)`, `C:\ProgramData`
- Papelera y `System Volume Information`
- La raíz `C:\` como destino masivo

Otras protecciones:

- No sigue accesos que salgan del origen elegido.
- No toca ocultos del sistema salvo que el usuario lo active (off por defecto).
- Tope de profundidad y de número de archivos.
- Si un archivo ya está en su sitio, no lo mueve otra vez.
- El historial de deshacer no se borra solo.

### Aviso honesto de Windows

Un `.exe` sin firma digital de empresa puede mostrar “Windows protegió tu PC”. Es el aviso de SmartScreen para software desconocido, no un veredicto de virus. El `LEEME.txt` lo explica en dos frases. Firmar el binario (certificado) sería fase 2, de pago.

---

## 7. Interfaz de la web (aspecto)

Objetivo: clara, moderna, pensada para alguien que no programa.

- Una columna central de asistente, ancha en escritorio.
- Tipografía limpia, mucho aire, un solo color de acento (azul verdoso / pizarra).
- Cada paso: título, una frase de ayuda, controles grandes.
- Vista previa del resultado en lenguaje humano (“las fotos de Descargas irán a Imágenes”).
- Responsive: usable en portátil; el programa descargado es para Windows.

Stack de v1:

- **Vite + React + TypeScript + Tailwind** para la web
- **Motor de escritorio** en C# WinForms compilado a `Organizador.exe` (ventana nativa de Windows; el usuario no ve el código)
- El ZIP se arma en el navegador
- Sin backend

Estructura del **repositorio** (esto no se descarga):

```
/
├── README.md
├── package.json
├── index.html
├── src/                      ← web: asistente y empaquetado
├── engine/                   ← fuente del .exe (solo nosotros)
└── public/Organizador.exe    ← binario ya compilado que se mete en el ZIP
```

---

## 8. Alcance de la v1

**Entra**

- Asistente completo de configuración
- ZIP de producto: `Organizador.exe` + `Qué hará este programa.txt` + `LEEME.txt`
- Ventana del programa en español (simular / organizar / deshacer)
- Organización por extensión, fecha y tamaño
- Exclusiones, conflictos (renombrar / saltar)
- Reglas embebidas; sin código fuente en el paquete
- UI web en español

**No entra (fase 2+)**

- Firma digital / instalador tipo “Siguiente, siguiente”
- Servidor, cuentas, nube
- Organizar por IA / contenido del fichero
- macOS / Linux como destino de primera
- Borrar duplicados de forma automática
- Sobrescribir archivos existentes
- Programar tareas de Windows
- Mover `.exe` / instaladores por defecto
- Entregar código fuente al usuario

---

## 9. Decisiones de la v1

- Mover por defecto (se puede cambiar a copiar).
- Descargas marcado; Escritorio desmarcado.
- Los `.exe` sueltos no se organizan.
- Nombre: *Organizador de Archivos*.

---

## 10. Cómo ejecutar (desarrollo)

```bash
npm install
npm run engine
npm run dev
```

- `npm run engine` genera `public/Organizador.exe` (usa el compilador de .NET Framework que trae Windows).
- `npm run dev` abre la web. Configuras el asistente y descargas el ZIP.
- `npm run build` deja la web lista en `dist/`.

El usuario final solo descomprime el ZIP y abre `Organizador.exe`. No necesita Node ni este repositorio.
