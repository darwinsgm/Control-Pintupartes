# Control Pintupartes

Prototipo web para que el inspector de calidad registre controles de producto desde el celular.

## Pantallas

- `index.html`: pantalla de inicio con información del inspector.
- `registro.html`: formulario para crear un control de producto.

El botón **Registrar control** abre `registro.html`. Al enviar el formulario, se muestra una confirmación y se regresa al inicio.

## Archivos principales

- `styles.css`: diseño completo. Está organizado por secciones y se creó primero para celular.
- `script.js`: interacciones del registro: tipo de cota, resultados adicionales, nuevas variables, borrador visual y confirmación.

## Diseño adaptable

El diseño prioriza celulares pequeños. A partir de 481 px los campos compatibles se muestran en dos columnas. Desde 700 px la aplicación se presenta como una columna central cómoda para tablet o computador.

## Próximo paso

Actualmente el formulario es visual. Para guardar registros reales se debe conectar `script.js` a una base de datos o a un servicio web.
