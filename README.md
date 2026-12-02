
# Pastelería Mil Sabores - Frontend

Proyecto académico FullStack II - DSY1104
Evaluación Parcial 3 - Grupo 3
Duoc UC

## Descripción

Aplicación web de comercio electrónico desarrollada
para la Pastelería Mil Sabores, integrada con un
backend Spring Boot y una base de datos MySQL.

## Tecnologías utilizadas

- React
- TypeScript
- Vite
- Bootstrap
- CSS
- Fetch API
- JWT

## Requisitos de instalación

- Node.js (22.12 o superior, en una versión compatible con Vite)
- npm
- Visual Studio Code
- Backend Spring Boot en ejecución

## Instalación

Abrir una terminal en la raíz del proyecto y ejecutar:

npm ci

## Ejecutar el frontend

npm run dev

La aplicación estará disponible en:

http://localhost:5173

## Conexión con el backend

El frontend consume los servicios REST disponibles en:

http://localhost:8080/api/v1

El backend y MySQL deben estar funcionando antes
de utilizar la aplicación.

## Usuarios de demostración

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@milsabores.cl | Admin12345 |
| Vendedor | vendedor@milsabores.cl | Vendedor12345 |
| Cliente | cliente@milsabores.cl | Cliente12345 |

## Funcionalidades

### Administrador

- Gestión de productos.
- Gestión de categorías.
- Gestión de usuarios.
- Visualización de órdenes.
- Actualización de estados de órdenes.

### Vendedor

- Visualización de productos y sus detalles.
- Visualización de órdenes y sus detalles.

### Cliente

- Registro e inicio de sesión.
- Catálogo de productos.
- Carrito de compras.
- Cupón FELICES50 con 10% de descuento.
- Compra y pago simulado.
- Comprobante de compra.

## Compilación

npm run build

## Auditoría de dependencias

npm audit

Resultado de la última revisión:
0 vulnerabilidades detectadas.

## Consideraciones

Proyecto desarrollado con fines académicos.
Los pagos son simulados.
El historial del cliente se conserva durante
la sesión actual.
