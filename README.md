# Taller AA1 - Gestión de Usuarios

API REST + Frontend React para gestión de usuarios.

## Tecnologias

- **Backend**: Node.js + Express
- **Frontend**: React + Vite
- **Testing**: Selenium WebDriver

## Estructura

```
taller/
└── backend/          # API REST (puerto 3001)
└── frontend/        # App React (puerto 5173)
```

## Como ejecutar

### Opción 1: Ejecutar START.bat (Recomendado)

Simplemente haz doble clic en `scripts/START.bat` y se iniciarán automáticamente:
- Backend (puerto 3001)
- Frontend (puerto 5173)
- Se abrirá el navegador automáticamente

### Opción 2: Manual

#### Backend

```bash
cd backend
npm start
```

#### Frontend

```bash
cd frontend
npm run dev
```

## Endpoints API

| Metodo | Ruta | Descripcion |
|--------|------|--------------|
| GET | /api/usuarios | Listar todos los usuarios |
| GET | /api/usuarios/:id | Obtener un usuario por ID |
| POST | /api/usuarios | Crear nuevo usuario |
| PUT | /api/usuarios/:id | Actualizar usuario |
| DELETE | /api/usuarios/:id | Eliminar usuario |

## Puertos

- Backend: http://localhost:3001
- Frontend: http://localhost:5173

## Probar API con Postman

### 1. Listar todos los usuarios

- **Metodo**: GET
- **URL**: http://localhost:3001/api/usuarios
- **Response esperada**:
```json
{
  "success": true,
  "total": 2,
  "data": [
    { "id": 1, "nombre": "Ana García", "email": "ana@correo.com", "edad": 25 },
    { "id": 2, "nombre": "Carlos López", "email": "carlos@correo.com", "edad": 30 }
  ]
}
```

### 2. Obtener un usuario por ID

- **Metodo**: GET
- **URL**: http://localhost:3001/api/usuarios/1

### 3. Crear nuevo usuario

- **Metodo**: POST
- **URL**: http://localhost:3001/api/usuarios
- **Body (JSON)**:
```json
{
  "nombre": "Juan Pérez",
  "email": "juan@correo.com",
  "edad": 28
}
```

### 4. Actualizar un usuario

- **Metodo**: PUT
- **URL**: http://localhost:3001/api/usuarios/1
- **Body (JSON)**:
```json
{
  "nombre": "Ana María García",
  "email": "anamaria@correo.com",
  "edad": 26
}
```

### 5. Eliminar un usuario

- **Metodo**: DELETE
- **URL**: http://localhost:3001/api/usuarios/1

### 6. Probar validaciones (errores esperados)

**Email vacio:**
- Body: `{"nombre": "Juan", "email": "", "edad": 25}`
- Response: 400 - "Los campos nombre, email y edad son obligatorios"

**Email invalido:**
- Body: `{"nombre": "Juan", "email": "invalid", "edad": 25}`
- Response: 400 - "El email no tiene un formato válido"

**Edad fuera de rango:**
- Body: `{"nombre": "Juan", "email": "juan@test.com", "edad": 150}`
- Response: 400 - "La edad debe ser un número entre 1 y 120"

**Email duplicado:**
- Body: `{"nombre": "Ana", "email": "ana@correo.com", "edad": 25}`
- Response: 409 - "Ya existe un usuario con ese email"

---

## Pruebas Automatizadas con Postman

Puedes crear pruebas automatizadas en Postman usando la pestaña "Tests". Aqui tienes ejemplos:

### Coleccion: Pruebas API

**URL Base:** `http://localhost:3001`

#### 1. Test: Verificar que el servidor responde

- **URL:** `GET http://localhost:3001/`

```javascript
pm.test("El servidor debe estar funcionando", function() {
    pm.response.to.have.status(200);
});

pm.test("El mensaje de respuesta es correcto", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.message).to.include("funcionando");
});
```

#### 2. Test: Listar todos los usuarios (GET)

- **URL:** `GET http://localhost:3001/api/usuarios`

```javascript
pm.test("Obtener lista de usuarios - status 200", function() {
    pm.response.to.have.status(200);
});

pm.test("La respuesta tiene success=true", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(true);
});

pm.test("La respuesta tiene un array de usuarios", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data).to.be.an('array');
});

pm.test("Cada usuario tiene los campos requeridos", function() {
    var jsonData = pm.response.json();
    if (jsonData.data.length > 0) {
        pm.expect(jsonData.data[0]).to.have.property('id');
        pm.expect(jsonData.data[0]).to.have.property('nombre');
        pm.expect(jsonData.data[0]).to.have.property('email');
        pm.expect(jsonData.data[0]).to.have.property('edad');
    }
});
```

#### 3. Test: Obtener usuario por ID (GET)

- **URL:** `GET http://localhost:3001/api/usuarios/1`

```javascript
pm.test("Obtener usuario por ID - status 200", function() {
    pm.response.to.have.status(200);
});

pm.test("El usuario tiene el ID correcto", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data.id).to.eql(1);
});

pm.test("El usuario tiene datos validos", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data.nombre).to.be.a('string');
    pm.expect(jsonData.data.email).to.include('@');
});
```

#### 4. Test: Crear usuario (POST)

- **URL:** `POST http://localhost:3001/api/usuarios`
- **Body:** `{"nombre": "Juan Perez", "email": "juan@test.com", "edad": 25}`

```javascript
pm.test("Crear usuario - status 201", function() {
    pm.response.to.have.status(201);
});

pm.test("La respuesta indica exito", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(true);
});

pm.test("El usuario creado tiene ID", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data.id).to.be.a('number');
});

pm.test("El mensaje de confirmacion es correcto", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.message).to.include("exitosamente");
});
```

#### 5. Test: Validar email duplicado (POST)

- **URL:** `POST http://localhost:3001/api/usuarios`
- **Body:** `{"nombre": "Otro Usuario", "email": "ana@correo.com", "edad": 30}`

```javascript
pm.test("Email duplicado debe retornar 409", function() {
    pm.response.to.have.status(409);
});

pm.test("La respuesta indica fallo", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(false);
});

pm.test("El mensaje indica email duplicado", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.message).to.include("email");
});
```

#### 6. Test: Validar nombre vacio (POST)

- **URL:** `POST http://localhost:3001/api/usuarios`
- **Body:** `{"nombre": "", "email": "test@test.com", "edad": 20}`

```javascript
pm.test("Nombre vacio debe retornar 400", function() {
    pm.response.to.have.status(400);
});

pm.test("La respuesta indica error", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(false);
});
```

#### 7. Test: Validar email invalido (POST)

- **URL:** `POST http://localhost:3001/api/usuarios`
- **Body:** `{"nombre": "Test", "email": "no-es-email", "edad": 20}`

```javascript
pm.test("Email invalido debe retornar 400", function() {
    pm.response.to.have.status(400);
});

pm.test("El mensaje indica formato de email", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.message).to.include("formato");
});
```

#### 8. Test: Validar edad fuera de rango (POST)

- **URL:** `POST http://localhost:3001/api/usuarios`
- **Body:** `{"nombre": "Test", "email": "test@test.com", "edad": 150}`

```javascript
pm.test("Edad menor a 1 debe retornar 400", function() {
    pm.response.to.have.status(400);
});

pm.test("Edad mayor a 120 debe retornar 400", function() {
    pm.response.to.have.status(400);
});
```

#### 9. Test: Actualizar usuario (PUT)

- **URL:** `PUT http://localhost:3001/api/usuarios/1`
- **Body:** `{"nombre": "Ana Garcia Actualizada", "email": "ana@correo.com", "edad": 28}`

```javascript
pm.test("Actualizar usuario - status 200", function() {
    pm.response.to.have.status(200);
});

pm.test("La respuesta indica exito", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(true);
});

pm.test("El nombre se actualizo correctamente", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.data.nombre).to.eql("Ana Garcia Actualizada");
});
```

#### 10. Test: Actualizar usuario inexistente (PUT)

- **URL:** `PUT http://localhost:3001/api/usuarios/9999`
- **Body:** `{"nombre": "Test", "email": "test@test.com", "edad": 25}`

```javascript
pm.test("Usuario inexistente debe retornar 404", function() {
    pm.response.to.have.status(404);
});
```

#### 11. Test: Eliminar usuario (DELETE)

- **URL:** `DELETE http://localhost:3001/api/usuarios/1`

```javascript
pm.test("Eliminar usuario - status 200", function() {
    pm.response.to.have.status(200);
});

pm.test("La respuesta indica exito", function() {
    var jsonData = pm.response.json();
    pm.expect(jsonData.success).to.eql(true);
});
```

#### 12. Test: Eliminar usuario inexistente (DELETE)

- **URL:** `DELETE http://localhost:3001/api/usuarios/9999`

```javascript
pm.test("Usuario inexistente debe retornar 404", function() {
    pm.response.to.have.status(404);
});
```

### Como usar los tests en Postman

1. Abre Postman y crea una nueva coleccion
2. Crea una peticion para cada endpoint
3. En cada peticion, ve a la pestaña "Tests"
4. Copia y pega el codigo de prueba correspondiente
5. Ejecuta la peticion y ver los resultados en "Test Results"

### Ejecutar todos los tests automaticamente

Para ejecutar todas las pruebas automaticamente:

1. Selecciona la coleccion completa
2. Haz clic en "Run"
3. Configura el numero de iteraciones (1)
4. Haz clic en "Run Collection"

Postman ejecutara automaticamente todas las pruebas y mostrara un reporte con:
- Numero de pruebas pasadas
- Numero de pruebas fallidas
- Tiempo total de ejecucion
- Detalle de cada prueba

---

## Pruebas Automatizadas con Selenium

Las pruebas se ejecutan con Selenium WebDriver para verificar tanto el backend como el frontend.

### Requisitos previos

1. **Google Chrome instalado** en el sistema
2. Las dependencias ya están incluidas en los proyectos

> **Nota:** Si las pruebas fallan por chromedriver, ejecute:
> ```bash
> npx chromedriver install
> ```

### Ejecución rápida con archivos .bat

También puedes ejecutar las pruebas usando los archivos .bat incluidos:

| Archivo | Descripción |
|---------|-------------|
| `scripts/TEST_BACKEND.bat` | Ejecuta solo pruebas del backend |
| `scripts/TEST_FRONTEND.bat` | Ejecuta solo pruebas del frontend |
| `scripts/TEST_ALL.bat` | Ejecuta todas las pruebas (backend + frontend) |

**Uso:** Haz doble clic en el archivo .bat correspondiente.

> **Importante:** Antes de ejecutar los tests, asegúrate de que los servidores estén corriendo:
> - Backend: `npm start` (en carpeta backend)
> - Frontend: `npm run dev` (en carpeta frontend)

### Paso 1: Iniciar el Backend

Abre una terminal y ejecuta:

```bash
cd backend
npm start
```

Deberás ver: `Servidor corriendo en http://localhost:3001`

### Paso 2: Ejecutar pruebas del Backend

Abre una **nueva terminal** (sin cerrar la anterior):

```bash
cd backend
npm test
```

**Pruebas que se ejecutan (40+ pruebas):**

1. **Verificación del Servidor**
   - GET / (servidor funcionando)
   - Verificar headers de respuesta

2. **Operaciones CRUD**
   - GET /api/usuarios (listar todos)
   - GET /api/usuarios/:id (obtener uno)
   - GET /api/usuarios/:id (usuario inexistente - 404)

3. **Crear Usuarios (POST)**
   - Crear usuario válido
   - Email duplicado (409)

4. **Validaciones de Entrada**
   - Campo nombre vacío
   - Email con formato inválido
   - Email sin @
   - Edad menor a 1
   - Edad mayor a 120
   - Edad no es número
   - Campos faltantes

5. **Actualizar Usuarios (PUT)**
   - Actualizar usuario válido
   - Actualizar usuario inexistente (404)
   - Actualizar con email duplicado (409)

6. **Eliminar Usuarios (DELETE)**
   - Eliminar usuario
   - Eliminar usuario inexistente (404)
   - Verificar que se eliminó

7. **Verificación de Integridad**
   - Estructura de respuesta correcta
   - Verificar que retorna array

### Paso 3: Iniciar el Frontend

Abre una **nueva terminal** (mantén el backend corriendo):

```bash
cd frontend
npm run dev
```

Deberás ver: `Local: http://localhost:5173/`

### Paso 4: Ejecutar pruebas del Frontend

Abre otra **nueva terminal**:

```bash
cd frontend
npm test
```

**Pruebas que se ejecutan (30+ pruebas):**

1. **Carga de Página**
   - Título de la página (h1)
   - Contenedor principal cargado

2. **Estado de Conexión API**
   - Indicador de estado API
   - Verificar conexión con backend

3. **Formulario de Registro**
   - Formulario existe
   - Campos (nombre, email, edad)
   - Labels de campos
   - Botón de envío
   - Placeholders

4. **Lista de Usuarios**
   - Tarjeta de lista
   - Badge de cantidad
   - Usuarios en la lista

5. **Interacción con Formulario**
   - Llenar campo nombre
   - Llenar campo email
   - Llenar campo edad
   - Verificar edición de campos

6. **Validaciones**
   - Enviar formulario vacío
   - Mensajes de error visibles
   - Estilos de campos con error

7. **Registro Exitoso**
   - Llenar formulario válido
   - Enviar formulario
   - Verificar mensaje de éxito
   - Limpiar formulario después de registrar
   - Nuevo usuario en lista

8. **Eliminar Usuario**
   - Botones de eliminar
   - Eliminar usuario correctamente

9. **Estilos y Elementos Visuales**
   - Clases CSS aplicadas
   - Header presente
   - Layout principal (grid)

10. **Casos de Error**
    - Registro con email duplicado
    - Formulario visible después de error

### Ver resultados

```
╔══════════════════════════════════════════════════════════╗
║                    RESULTADOS                           ║
╚══════════════════════════════════════════════════════════╝
   ✅ Pruebas Pasadas: 40
   ❌ Pruebas Fallidas: 0
   📊 Total de Pruebas: 40

   🎉 ¡TODAS LAS PRUEBAS PASARON! 🎉
```

Si todas las pruebas pasan, el proceso terminara con código 0.
Si hay pruebas fallidas, el código de salida será 1.