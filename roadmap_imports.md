# Roadmap en Slices — [Empresa Beauty-AI] / Junior Software Engineer
Goal: Tienda de importaciones — API (Bun/Hono/Prisma/Supabase) + móvil (Expo/React Native/TS)

## Qué es un slice aquí

Un slice es la unidad atómica más pequeña del proyecto: un archivo, un módulo o un componente. Cada slice cumple:
- **Tiempo:** menos de 90 minutos de trabajo manual.
- **Verificación objetiva:** test, build, script o `curl`/comando que confirma que el slice funciona — no "se ve bien".
- **Aislado e incremental:** depende como máximo del slice inmediato anterior, nunca de una maraña de slices simultáneos.
- **Complejidad junior:** patrón repetible, sin decisiones de arquitectura nuevas dentro del slice (esas ya se tomaron en el Initial Setup).

Cada slice = 1 branch (`slice/<id>-<nombre-corto>`) + 1 PR.

---

## EPIC A — API: fundación y catálogo

**A1 — Scaffold del proyecto Bun + Hono**
Crear `apps/api` con `bun init`, instalar Hono, endpoint `GET /health` que devuelve `{ status: "ok" }`.
Verificación: `bun run dev` + `curl localhost:PORT/health` responde 200.
Depende de: nada (punto de partida).

**A2 — Conectar Prisma a Supabase**
Instalar Prisma, configurar `schema.prisma` con `datasource` apuntando a `DATABASE_URL` de Supabase vía `.env`.
Verificación: `bunx prisma validate` pasa sin errores.
Depende de: A1.

**A3 — Modelo `Product` en Prisma**
Definir el modelo `Product` según el schema del Initial Setup.
Verificación: `bunx prisma validate` pasa.
Depende de: A2.

**A4 — Primera migración**
Ejecutar `bunx prisma migrate dev --name init_product`.
Verificación: archivo de migración generado + tabla `Product` visible en Supabase Studio o `prisma studio`.
Depende de: A3.

**A5 — Seed de productos mock**
Script `prisma/seed.ts` que inserta 12-15 productos con distintos países de origen.
Verificación: correr el seed, consultar `SELECT count(*) FROM "Product"` (o Prisma Studio) y confirmar el número.
Depende de: A4.

**A6 — Endpoint `GET /products`**
Handler que lista todos los productos usando Prisma Client.
Verificación: test de integración (Vitest) que golpea el endpoint y valida forma del array + `curl` manual.
Depende de: A5.

**A7 — Endpoint `GET /products/:id`**
Handler que devuelve un producto o 404 si no existe.
Verificación: test con dos casos — id válido (200) e id inexistente (404).
Depende de: A6.

**A8 — Middleware de manejo de errores**
Middleware global que captura errores y devuelve JSON estructurado (`{ error: string }`) en vez de stack traces.
Verificación: test que fuerza un error y confirma la forma de la respuesta + código HTTP correcto.
Depende de: A6.

---

## EPIC B — API: pedidos

**B1 — Modelos `Order` y `OrderItem`**
Agregar ambos modelos al `schema.prisma` con sus relaciones a `Product`.
Verificación: `bunx prisma validate` pasa.
Depende de: A4.

**B2 — Migración de `Order`/`OrderItem`**
`bunx prisma migrate dev --name add_orders`.
Verificación: migración se aplica sin errores, tablas visibles en Supabase Studio.
Depende de: B1.

**B3 — Endpoint `POST /orders` (creación básica)**
Recibe `{ customerName, customerPhone, items: [{productId, quantity}] }`, calcula `total`, crea `Order` + `OrderItem[]`.
Verificación: test de integración que crea una orden y valida que el total calculado sea correcto.
Depende de: B2, A7.

**B4 — Descuento de stock al crear orden**
Extender B3 para decrementar `stock` de cada producto dentro de la misma transacción.
Verificación: test que crea una orden y confirma que el stock del producto bajó la cantidad correcta.
Depende de: B3.

**B5 — Validación de stock insuficiente**
Si `quantity` pedida > `stock` disponible, la API responde 400 sin crear la orden.
Verificación: test que intenta pedir más stock del disponible y confirma que no se crea ninguna fila.
Depende de: B4.

**B6 — Endpoint `GET /orders/:id`**
Devuelve una orden con sus items, o 404 si no existe.
Verificación: test con caso válido e inválido.
Depende de: B3.

---

## EPIC C — API: CI y calidad

**C1 — GitHub Actions: correr tests en cada PR**
`.github/workflows/ci.yml` que ejecuta `bun install` + `bun test` en cada push/PR.
Verificación: abrir un PR de prueba y ver el check de Actions en verde.
Depende de: A6 (necesita al menos un test existente).

**C2 — Romper el CI a propósito (verificación del pipeline)**
Introducir temporalmente un test fallido, confirmar que el Action falla, revertir.
Verificación: el Action muestra rojo con el test roto, luego verde tras revertir. Este slice documenta que el pipeline realmente detecta fallos.
Depende de: C1.

---

## EPIC D — Móvil: fundación

**D1 — Scaffold Expo + TypeScript**
`npx create-expo-app apps/mobile --template expo-template-blank-typescript`.
Verificación: `npx expo start` levanta sin errores en el bundler.
Depende de: nada (paralelo a Epic A).

**D2 — Instalar y configurar React Navigation**
Instalar `@react-navigation/native` + `native-stack`, crear `AppNavigator.tsx` con una pantalla placeholder.
Verificación: la app abre en Expo Go/simulador sin pantalla roja, muestra el placeholder.
Depende de: D1.

**D3 — Cliente API tipado**
Módulo `src/api/client.ts` con función `getProducts()` (fetch wrapper, base URL desde variable de entorno).
Verificación: test unitario mockeando `fetch`, confirma URL y headers correctos.
Depende de: D1.

---

## EPIC E — Móvil: catálogo

**E1 — Componente `ProductCard`**
Componente aislado que recibe `product` como prop y renderiza nombre, precio, país de origen.
Verificación: test con React Native Testing Library — renderiza y encuentra el texto del nombre.
Depende de: D1.

**E2 — `CatalogScreen`: fetch + lista**
Pantalla que llama `getProducts()` y renderiza un `FlatList` de `ProductCard`.
Verificación: test que mockea `getProducts()` y confirma que se renderizan N items.
Depende de: D3, E1.

**E3 — Conectar `CatalogScreen` al navigator**
Registrar `CatalogScreen` como pantalla inicial en `AppNavigator`.
Verificación: manual — abrir la app y ver el catálogo real (contra la API local corriendo).
Depende de: D2, E2.

**E4 — `ProductDetailScreen`**
Pantalla que recibe `productId` por params de navegación y muestra el detalle completo.
Verificación: test de navegación — tap en un `ProductCard` navega y pasa el id correcto (o test manual documentado si el tooling de navegación mockeada no está listo).
Depende de: E3.

---

## EPIC F — Móvil: carrito

**F1 — `cartStore` con Zustand (agregar/quitar)**
Store con `items`, `addItem`, `removeItem`. Sin UI todavía.
Verificación: test unitario puro — llamar `addItem` dos veces y confirmar el estado del store, sin renderizar nada.
Depende de: D1.

**F2 — `cartStore`: actualizar cantidad y calcular total**
Agregar `updateQuantity` y un selector `getTotal()`.
Verificación: test unitario que agrega 2 productos con distintas cantidades y valida el total calculado.
Depende de: F1.

**F3 — Botón "Agregar al carrito" en `ProductDetailScreen`**
Wire del botón a `cartStore.addItem`.
Verificación: test de integración — simular tap y confirmar que el store recibió el item.
Depende de: E4, F2.

**F4 — `CartScreen`: listar items del carrito**
Pantalla que lee `cartStore` y renderiza cada item con cantidad y subtotal.
Verificación: test con estado mock del store, confirma que renderiza el total correcto.
Depende de: F2.

**F5 — Acceso a `CartScreen` desde la navegación (ícono/botón en header)**
Agregar botón en el header de `CatalogScreen` que navega a `CartScreen`.
Verificación: manual — tap en el ícono abre el carrito.
Depende de: E3, F4.

---

## EPIC G — Móvil: checkout

**G1 — `CheckoutScreen`: formulario con validación**
Campos `customerName` y `customerPhone`, validación de campos vacíos antes de habilitar el submit.
Verificación: test unitario de la función de validación (sin UI) — casos válidos e inválidos.
Depende de: D1.

**G2 — Conectar `CheckoutScreen` a `POST /orders`**
Función `createOrder()` en el cliente API + wire del submit del formulario.
Verificación: test que mockea el cliente API y confirma que el payload enviado tiene la forma correcta (items del carrito + datos del formulario).
Depende de: G1, F2, D3.

**G3 — Acceso a `CheckoutScreen` desde `CartScreen`**
Botón "Confirmar pedido" en `CartScreen` que navega a `CheckoutScreen`.
Verificación: manual — tap navega correctamente.
Depende de: F4, G1.

**G4 — `OrderConfirmationScreen`**
Pantalla que recibe el `orderId` devuelto por la API y muestra confirmación + total.
Verificación: test de componente — renderiza con params mock y muestra el id/total esperado.
Depende de: G2.

**G5 — Limpiar el carrito tras checkout exitoso**
Al confirmar la orden, vaciar `cartStore`.
Verificación: test de integración — tras un checkout simulado exitoso, `cartStore.items` queda vacío.
Depende de: G2, G4.

---

## EPIC H — Cierre

**H1 — README con setup de ambos apps**
Instrucciones paso a paso para levantar `apps/api` y `apps/mobile` desde cero.
Verificación: seguir el README en un clon limpio del repo y confirmar que ambos apps arrancan.
Depende de: A1, D1.

**H2 — `.env.example` documentado**
Variables necesarias para API (Supabase) y móvil (URL de la API), sin valores reales.
Verificación: revisar que cada variable usada en el código tenga su entrada correspondiente en el archivo.
Depende de: A2, D3.

**H3 — Deploy de la API a Railway**
Conectar el repo, configurar variables de entorno, deploy.
Verificación: `curl https://<url-railway>/health` responde 200 desde fuera del entorno local.
Depende de: A1-C2 completos.

**H4 — Apuntar la app móvil a la API en producción**
Cambiar la variable de entorno del cliente API para usar la URL de Railway.
Verificación: manual — abrir la app en Expo Go y confirmar que el catálogo carga desde producción.
Depende de: H3, D3.

**H5 — Checklist E2E manual documentado**
Documento corto (puede ir en el README) con el flujo completo probado a mano: catálogo → detalle → agregar al carrito → checkout → confirmación.
Verificación: cada paso del checklist marcado como ✅ tras ejecutarlo contra producción.
Depende de: H4, G5.

---

## Resumen de dependencias (orden sugerido de ejecución)

```
A1 → A2 → A3 → A4 → A5 → A6 → A7
                  ↘ A8
A4 → B1 → B2 → B3 → B4 → B5
              ↘ B6
A6 → C1 → C2

D1 → D2
D1 → D3
D1 → E1 → E2 → E3 → E4
D3 → E2

D1 → F1 → F2 → F3 (necesita E4)
F2 → F4 → F5 (necesita E3)

D1 → G1 → G2 (necesita F2, D3) → G3 (necesita F4)
G2 → G4 → G5

A1, D1 → H1
A2, D3 → H2
(A-C completos) → H3 → H4 (necesita D3) → H5 (necesita G5)
```

## Definición de éxito

El roadmap cumple el goal cuando los 5 slices de H (cierre) pasan su verificación — en particular H5, que confirma el flujo completo end-to-end funcionando contra la API desplegada en producción. Cada slice individual ya deja evidencia objetiva (test, curl, o check de CI) de que esa pieza específica funciona, así que el progreso es medible slice por slice sin esperar al final del proyecto.
