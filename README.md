# Juego Impostor – Backend de pistas

API en Node.js + Express para generar pistas **fácil** y **difícil** para el juego "Juego Impostor", usando OpenAI (modelo `gpt-4o-mini`).

## Estructura del proyecto

```text
backend/
  server.js
  package.json
  .env.example
  .gitignore
  README.md
```

## Dependencias

- express
- cors
- dotenv
- node-fetch

## Configuración y ejecución local

```bash
git clone <repo>
cd backend
npm install
cp .env.example .env   # o crea .env a mano
```

Edita el archivo `.env` y añade tu clave de OpenAI:

```env
OPENAI_API_KEY=tu_clave_real_de_openai
```

Luego arranca el servidor:

```bash
npm start
```

Verás en la consola:

```text
Impostor API running on port 3000
```

El servidor se ejecuta en el puerto **3000** por defecto.

## Endpoint

### `POST /generar-pistas`

**Body (JSON):**

```json
{
  "palabra": "playa"
}
```

**Respuesta de éxito (ejemplo):**

```json
{
  "facil": "arena",
  "dificil": "verano"
}
```

En caso de error (problemas con OpenAI, validación de datos, etc.) la API devuelve siempre
un JSON con información del error, por ejemplo:

```json
{
  "error": "Error llamando a OpenAI",
  "status": 502,
  "detail": "..."
}
```

## Variables de entorno

El backend **no** hardcodea la clave de OpenAI. Usa la variable:

- `OPENAI_API_KEY`

Defínela en tu archivo `.env` (no se debe commitear gracias a `.gitignore`).

## Despliegue en Render

Configuración recomendada:

- **Runtime**: Node
- **Build Command**: `npm install`
- **Start Command**: `npm start`

Pasos básicos:

1. Sube este proyecto a GitHub.
2. En Render, crea un nuevo servicio **Web Service** desde tu repositorio.
3. Configura:
   - Runtime: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
4. En la sección **Environment**, añade la variable:
   - `OPENAI_API_KEY` con tu clave de OpenAI.
5. Despliega el servicio.

Tras el deploy, tendrás una URL del tipo:

```text
https://tu-servicio.onrender.com/generar-pistas
```

que puedes usar desde tu juego "Juego Impostor".

