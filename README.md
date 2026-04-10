# Cuentas Corrientes - App para Tienda

App móvil para llevar el control de cuentas corrientes (fiado) de clientes en una tienda.

## Funcionalidades

- **Registrar clientes** con nombre y teléfono
- **Agregar compras** (lo que el cliente lleva fiado)
- **Registrar pagos** (abonos del cliente)
- **Ver saldo pendiente** por cliente
- **Historial de movimientos** por cliente
- **Buscar clientes** por nombre

## Estructura del proyecto

```
AppParaLucio/
├── backend/          # API REST con Node.js + Express + PostgreSQL
│   ├── prisma/       # Schema de base de datos (Prisma ORM)
│   └── src/
│       ├── index.js  # Servidor Express
│       ├── db.js     # Conexión a DB
│       └── routes/   # Endpoints de la API
└── app/              # App móvil con React Native (Expo)
    ├── App.js        # Punto de entrada y navegación
    └── src/
        ├── config.js       # URL del servidor
        ├── services/api.js # Funciones para llamar al API
        └── screens/        # Pantallas de la app
```

## Requisitos previos

- **Node.js** v18+
- **PostgreSQL** instalado y corriendo
- **Expo CLI**: `npm install -g expo-cli`
- **Expo Go** app en tu celular (desde Play Store / App Store)

## Configuración

### 1. Base de datos

Crea una base de datos en PostgreSQL:
```sql
CREATE DATABASE cuentas_corrientes;
```

### 2. Backend

```bash
cd backend
npm install

# Configura tu conexión en .env
# DATABASE_URL="postgresql://usuario:password@localhost:5432/cuentas_corrientes"

# Ejecuta las migraciones
npx prisma migrate dev --name init

# Inicia el servidor
npm run dev
```

El servidor correrá en `http://localhost:3000`

### 3. App móvil

```bash
cd app
npm install

# Edita src/config.js y pon la IP de tu computadora
# (la que aparece al ejecutar ipconfig en Windows)

# Inicia Expo
npx expo start
```

Escanea el código QR con Expo Go en tu celular.

## API Endpoints

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | /api/clients | Lista todos los clientes con saldo |
| GET | /api/clients/:id | Detalle de un cliente con transacciones |
| POST | /api/clients | Crear cliente |
| PUT | /api/clients/:id | Actualizar cliente |
| DELETE | /api/clients/:id | Eliminar cliente |
| POST | /api/transactions/purchase | Registrar compra |
| POST | /api/transactions/payment | Registrar pago |
| DELETE | /api/transactions/:id | Eliminar transacción |
