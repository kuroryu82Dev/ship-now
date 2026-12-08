# ShipNow — Pre-entrega Módulo 1

API de productos y usuarios desarrollada con Node.js, Express y MongoDB/Mongoose. Usa arquitectura Controller → Service → Repository y configuración de entorno validada antes de iniciar el servidor.

## Ejecución local

Requisitos: Node.js 22 o superior, npm y MongoDB local o una base en MongoDB Atlas.

1. Instalar dependencias: `npm ci`.
2. Copiar `.env.example` a `.env` (`Copy-Item .env.example .env` en PowerShell).
3. Completar las tres variables. Ejemplo para MongoDB local:

   ```dotenv
   PORT=3000
   MONGODB_URI=mongodb://127.0.0.1:27017/shipnow
   NODE_ENV=development
   ```

4. Iniciar MongoDB y ejecutar `npm run dev` o `npm start`.

La API queda en `http://localhost:3000/api`. `.env` está ignorado por Git; `.env.example` contiene únicamente las claves vacías. Nunca subas credenciales.

Si falta una variable, el proceso termina con un error que indica su nombre. También valida el rango del puerto, el prefijo de la URI y el entorno (`development`, `test`, `production`). Si MongoDB no está disponible, la aplicación termina sin abrir el puerto HTTP.

## Estructura y decisiones

```text
src/
  config/          # dotenv y validación; único acceso a process.env
  constants/       # roles y estados con Object.freeze
  controllers/     # entrada HTTP y códigos de respuesta
  services/        # validaciones y reglas de negocio
  repositories/    # conexión, consultas, proyecciones y errores de persistencia
  models/          # esquemas Mongoose
  routes/          # asociación entre paths y controllers
  middlewares/     # respuestas uniformes de error
  utils/           # errores y validadores compartidos
  app.js           # composición HTTP
  server.js        # arranque después de conectar a MongoDB
test/
```

Los controllers solo reciben `req`/`res` y llaman a services. Los services desconocen Mongoose: validan campos, normalizan email y calculan `AVAILABLE` o `OUT_OF_STOCK` según el stock. El estado del producto no se acepta desde el cliente, para mantenerlo consistente con el stock.

Los repositories encapsulan filtros permitidos, proyecciones explícitas, orden predeterminado, actualizaciones con `$set`, validación de esquema y traducción de errores de MongoDB. Así evitan ser simples pasamanos y mantienen las decisiones de negocio en los services. Los únicos imports de Mongoose están en los esquemas y en la conexión del repository.

Los roles usan `USER_ROLES.ADMIN` y `USER_ROLES.USER`; los estados usan `PRODUCT_STATUS`. `src/config/index.js` y `src/utils/constants.js` reexportan los módulos centrales para cubrir ambos nombres indicados en la consigna sin duplicar valores.

## Endpoints

| Método | Ruta | Resultado |
| --- | --- | --- |
| GET | `/api/products` | Listar productos; filtro opcional `?status=AVAILABLE` o `?status=OUT_OF_STOCK` |
| GET | `/api/products/:id` | Obtener producto |
| POST | `/api/products` | Crear producto |
| PATCH | `/api/products/:id` | Actualizar campos del producto |
| DELETE | `/api/products/:id` | Eliminar producto |
| GET | `/api/users` | Listar usuarios |
| GET | `/api/users/:id` | Obtener usuario |
| POST | `/api/users` | Crear usuario |
| PATCH | `/api/users/:id` | Actualizar campos del usuario |
| DELETE | `/api/users/:id` | Eliminar usuario |

Ejemplo de producto (`POST /api/products`):

```json
{ "name": "Caja de envío", "description": "Caja mediana", "price": 49.9, "stock": 10 }
```

`name`, `price` y `stock` son obligatorios. Precio y stock deben ser no negativos; stock es entero. `description` es opcional. Al actualizar stock, el service actualiza también el estado.

Ejemplo de usuario (`POST /api/users`):

```json
{ "name": "Ana", "email": "ana@example.com" }
```

`name` y `email` son obligatorios. El email es único y se normaliza a minúsculas. `role` es opcional y su valor por defecto es `USER`; los valores aceptados provienen de las constantes. Esta pre-entrega no implementa autenticación ni autorización: los roles son datos del dominio y todavía no restringen acceso. No se almacenan contraseñas.

Las respuestas exitosas usan `{ "data": ... }`: `200` para consultas/actualizaciones, `201` para creación y `204` sin cuerpo para eliminación. Los errores usan `{ "error": "mensaje" }`: `400` para datos inválidos, `404` para recursos inexistentes, `409` para email duplicado y `500` para fallos internos sin exponer detalles de la base.

## Verificación

Ejecutar `npm test`. Las pruebas verifican la configuración en procesos aislados y recorren las rutas HTTP con controllers y services reales, sustituyendo únicamente la persistencia por un repository en memoria. Cubren CRUD, cambios de estado por stock, normalización de usuarios, datos inválidos y recursos inexistentes.

Las pruebas automáticas no requieren MongoDB ni verifican su persistencia real. Para comprobarla, iniciar MongoDB, crear un producto/usuario, reiniciar la API y consultar su id. Repetir un email debe responder `409`.

Para verificar manualmente el fallo de arranque, dejar `MONGODB_URI` vacía en `.env` y ejecutar `npm start`: debe terminar con un error descriptivo sin escuchar conexiones.

## Entrega en GitHub

Crear un repositorio vacío en GitHub y ejecutar desde esta carpeta, reemplazando la URL:

```sh
git init
git add .
git commit -m "Implementa API inicial ShipNow por capas"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/ship-now.git
git push -u origin main
```

Antes del commit, comprobar con `git status --short` que `.env` no aparece. Enviar el enlace del repositorio mediante la plataforma del curso.
