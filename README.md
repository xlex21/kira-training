# KIRA TRAINING

App Android personal de entrenamiento con mancuernas, abdomen y elíptica.
«Disciplina, constancia y progreso. Kira te acompaña».

## Cómo conseguir el APK (sin instalar nada en el PC)

1. Sube esta carpeta a un repositorio de GitHub (privado).
2. GitHub Actions compila solo el APK (pestaña **Actions → Compilar APK**, unos 4 minutos).
3. Desde el móvil: repositorio → **Releases** → descarga `KIRA-TRAINING.apk` → instalar
   (Android pedirá permitir "instalar apps desconocidas" para el navegador o Archivos).

Cada APK nuevo está firmado con la misma clave (`app/kira.keystore`), así que se
instala encima del anterior **sin perder tus datos**.

## Compilar en el PC (alternativa)

Android Studio → *Open* esta carpeta → *Build → Build APK(s)*.
O con Gradle 8.7+ y JDK 17: `gradle assembleRelease` → `app/build/outputs/apk/release/`.

## Estructura

- `app/src/main/assets/www/` — la app (HTML/CSS/JS, funciona 100 % sin conexión).
- `app/src/main/java/com/kira/training/` — contenedor nativo Android:
  - `MainActivity` — WebView, cámara/galería, guardar copias, vibración, pantalla encendida.
  - `Notifier` + `AlarmReceiver` — notificaciones locales programadas (respetan días de descanso).
  - `BootReceiver` — reprograma avisos tras reiniciar el móvil.
  - `PhotoProvider` — recibe la foto de la cámara sin pedir permisos de almacenamiento.

## Privacidad

Sin cuentas ni servidores. Datos y fotos en el almacenamiento privado de la app.
Copias de seguridad solo cuando tú exportas desde *Mi cuenta → Copias de seguridad*.
