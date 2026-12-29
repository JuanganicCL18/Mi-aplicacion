# Sigboy · React Native

Sigboy es una aplicación para celular Android/iPhone, hecha con React Native y Expo. La versión web sirve solamente como vista previa en la computadora. La carpeta `src` ordena pantallas, componentes, servicios, tema y utilidades.

La app usa Expo SDK 58, React Native 0.88.1 y React 19.3.0.

## Verla en la computadora

1. Abrí `E:\APP\ReactNative` en Visual Studio Code.
2. En la terminal de VS Code ejecutá `npm run web`.
3. Abrí en el navegador la dirección local que muestre Expo (normalmente `http://localhost:8081`).

La vista previa del navegador se actualiza al guardar cambios; muestra la app dentro de un marco angosto con proporciones de celular. Esto no convierte la app en una aplicación de escritorio. Para instalar las dependencias por primera vez, ejecutá `npm install`.

## Funciones

- Agenda con fechas, categorías, notas, progreso y recordatorios locales en Android/iOS.
- Recordatorios activados por defecto al crear una actividad; se pueden desactivar desde el formulario. Requieren permiso de notificaciones.
- Foto de perfil guardada en el teléfono.
- Frase diaria con frases locales de respaldo y conexión opcional a Gemini mediante un servidor seguro.
- Acceso a Spotify, control remoto para una PC por medio de Sigboy Bridge y controles LG para webOS.

## Controlar el mouse de la PC

1. En la PC, abrí `pc-bridge` y ejecutá `Iniciar-Sigboy-Bridge.bat`. La página de Bridge muestra la IP local y un código temporal de seis dígitos. El paquete usa Node.js; el iniciador busca el runtime de Codex y también intenta usar `node` si está en PATH.
2. En el celular, abrí Sigboy → **Mi PC**. Ingresá la IP y el código que muestra Bridge, y tocá **Conectar PC**.
3. Deslizá el dedo por el panel táctil. Los botones debajo envían clic izquierdo, clic derecho y desplazamiento.

La PC y el celular deben estar en la misma Wi‑Fi. Si Windows muestra el aviso del firewall, permití el acceso solo en redes privadas. El acceso directo `Sigboy Bridge` del Inicio de Windows lo lanza oculto al iniciar sesión. El token se conserva en `%LOCALAPPDATA%\SigboyBridge`, así que la vinculación hecha una vez sigue válida después de reiniciar Bridge.

La frase diaria usa un respaldo local y muestra además un versículo de Reina-Valera 1909 que cambia cada día. Para generar la frase con Gemini, configurá `GEMINI_API_KEY` en `server/.env`, publicá `server/quote-api.mjs` detrás de HTTPS y poné la URL pública en `.env` como `EXPO_PUBLIC_DAILY_QUOTE_API_URL`. Para probarlo en tu Wi-Fi, iniciá el servidor con `npm run quote:server` y configurá esa variable con la IP local de la computadora, por ejemplo `http://192.168.1.20:8787`. Reiniciá Expo después de editar `.env`. Nunca pongas la clave de Gemini en la app ni la publiques. Los archivos `.env` están excluidos de Git.

Las notificaciones y el acceso a la cámara requieren una compilación nativa compatible; no funcionan en la vista web de la computadora como lo hacen en el celular. La frase muestra claramente si viene de Gemini o del respaldo local.
