# Invitación de 15 años

Invitación interactiva para los 15 de Mailen. Incluye una melodía instrumental de fondo con control de reproducción, cuenta regresiva, mapa, descarga del evento al calendario y confirmación por WhatsApp. El diseño incluye una textura de papel envejecido, animaciones de texto al desplazarse y destellos táctiles.

## Personalización

Editá `EVENT_CONFIG` al comienzo de `script.js` para cambiar el nombre, la fecha, el lugar, la dirección opcional, el enlace del mapa, el plazo de confirmación y el número de WhatsApp. El teléfono debe incluir código de país y área, sin `+`, espacios ni guiones.

## Vista previa local

Podés abrir `index.html` directamente o iniciar un servidor local:

```bash
python3 -m http.server 8000
```

Luego visitá `http://localhost:8000`.

## Publicación

El proyecto no requiere compilación. Antes de publicar, sincronizá `index.html`, `styles.css`, `script.js` y los recursos de `assets/` con sus copias en `dist/`. La configuración de Sites publica el contenido de `dist/`.
