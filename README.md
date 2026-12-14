# Gestión Comercial

Aplicación Angular 22 de ventas, inventario y catálogo organizada con **arquitectura por dominios** (`core`, `shared`, `domains`).

Tiene dos caras: un **panel privado** (pedidos, clientes, inventario, catálogo) con login, y una **tienda pública** (`/tienda`) renderizada en el servidor (SSR) para que Google la indexe.

## Estilos

- **Tailwind CSS v4**: configurado en `src/styles.css` (tokens de marca `brand-*`, modo oscuro con la clase `.dark`).
- Los componentes que usan SCSS leen las variables `--color-*` definidas en el mismo archivo, así respetan el tema claro/oscuro.

## Requisitos

- Node.js 22 o superior
- npm 10 o superior

## Comandos

| Comando | Qué hace |
|---|---|
| `npm install` | Instala las dependencias (solo la primera vez) |
| `npm start` | Levanta la app en http://localhost:4200 (con SSR también en desarrollo) |
| `npm run lint` | Revisa el código **y las reglas de arquitectura** |
| `npm test` | Pruebas unitarias y de integración (Vitest) |
| `npm run test:coverage` | Las mismas pruebas + informe de cobertura en `coverage/gestion-comercial/index.html` (falla si baja del mínimo) |
| `npm run e2e` | Pruebas E2E con Playwright: compila, levanta el servidor y usa la app en un Chrome real |
| `npm run e2e:ui` | Lo mismo en el **modo visual** de Playwright (se ve cada paso) |
| `npm run e2e:report` | Abre el informe HTML de la última ejecución E2E |
| `npm run build` | Genera la versión de producción en `dist/` (falla si se pasa de los *budgets*) |
| `npm run serve:ssr` | Sirve el build de producción con el servidor Node (Express) en http://localhost:4000 |
| `npm run test:ssr` | Tras `npm run build`: levanta el servidor y comprueba SSR, SEO, 404 y modos de render (`scripts/check-ssr.mjs`) |
| `docker compose up --build` | Construye la imagen Docker y la levanta en http://localhost:4000 (como en producción) |
| `npm run analyze` | Build + `dist/gestion-comercial/browser-stats.json` para ver qué pesa cada chunk en https://esbuild.github.io/analyze/ |

> **Inicio de sesión (modo demo):** cualquier correo válido y una contraseña de 6 o más caracteres.
> La sesión vive en memoria, así que al recargar la página se vuelve al login.

## La regla: ¿dónde va cada cosa?

| Pregunta | Carpeta |
|---|---|
| ¿Aparece una sola vez en la app? | `core/` |
| ¿Se reutiliza y no conoce el negocio? | `shared/` |
| ¿Es una funcionalidad del negocio? | `domains/` |

## Estructura

```
src/app/
├── core/                          # existe UNA sola vez · lo genérico
│   ├── api/
│   │   ├── config/api-url.ts      # API_URL ('/api')
│   │   ├── models/                # Page, PageQuery, Sort, SortDir
│   │   ├── functions/             # toQueryParams, toggleSort, totalPages, errorMessage…
│   │   └── service/
│   │       ├── api.service.ts     # contrato: list, getById, create, update, delete
│   │       └── http.api.service.ts# CRUD HTTP genérico: super('products')
│   ├── store/features/            # NgRx SignalStore: withPagedEntities(), withRequestStatus()
│   ├── mock/api/                  # API simulada: interceptor, route(), handlers, data, DTOs
│   ├── alert/alert.service.ts     # SweetAlert2: confirm, success, info, error
│   ├── models/                    # BaseModel (id + state), User
│   ├── layout/                    # shell (panel), public-shell (tienda), navbar, sidebar…
│   ├── auth/                      # AuthService, authGuard (canMatch)
│   ├── seo/                       # SeoService, SeoTitleStrategy, SITE_URL
│   ├── routing/                   # SelectivePreloadingStrategy
│   └── interceptors/              # error.interceptor.ts
│
├── shared/                        # piezas reutilizables y "tontas"
│   ├── components/
│   │   ├── data-table/            # PageHeader, SearchBox, SortHeader, Paginator, EmptyState
│   │   ├── icon/  stat-card/  user-avatar/
│   │   └── stock-badge/           # Sin stock · bajo · normal (catálogo e inventario)
│   └── pipes/app-date.pipe.ts
│
├── domains/                       # funcionalidades del negocio
│   ├── catalog/
│   │   ├── products/              # ← feature completa (ver anatomía)
│   │   ├── catalog.routes.ts
│   │   └── index.ts               # API pública del dominio
│   ├── sales/
│   │   ├── customers/             # clientes: listado y formulario (crear/editar)
│   │   ├── orders/                # pedidos: listado, formulario y comprobante
│   │   ├── sales.routes.ts
│   │   └── index.ts
│   ├── inventory/
│   │   ├── stock/                 # existencias, valor del inventario, filtro por nivel
│   │   ├── movements/             # kardex y registro de entradas/ajustes
│   │   ├── inventory.routes.ts
│   │   └── index.ts
│   ├── storefront/
│   │   ├── products/              # tienda PÚBLICA: listado y ficha (SSR + SEO)
│   │   ├── storefront.routes.ts
│   │   └── index.ts
│   ├── dashboard/overview/        # resumen con datos reales
│   ├── auth/  settings/           # dominios simples (pages/)
```

### Anatomía de una feature (patrón container / presenter)

```
domains/catalog/products/
├── models/                       # Product (extiende BaseModel), ProductInput, ProductColumn
├── services/                     # ProductService extends HttpApiService → super('products')
├── store/                        # ProductsStore = signalStore(withPagedEntities(…), lowStockCount, skuExists)
├── utils/                        # funciones puras: validadores del formulario (SKU, entero, decimales, SKU disponible)
├── components/
│   ├── containers/
│   │   ├── list/                 # ProductListContainer: inyecta el store, switch tabla/tarjetas,
│   │   │                         #   paginador ÚNICO, confirma y elimina con AlertService
│   │   ├── detail/               # ProductDetailContainer: httpResource product → related
│   │   └── form/                 # ProductFormContainer: crear / editar, 409 en el campo SKU
│   └── presenters/               # solo input() / output() + OnPush, sin store ni HTTP
│       ├── form/                 # ProductFormPresenter: formulario reactivo y validaciones
│       ├── detail/               # ProductDetailPresenter: ficha del producto
│       ├── list/                 # ProductListPresenter: tabla
│       ├── card/                 # ProductCardPresenter: cuadrícula de tarjetas
│       ├── product-card/         # ProductCard: SKU, StockBadge, precio y acciones
│       └── stock-badge/          # rojo si stock < 10
└── routes/products.routes.ts     # providers: [ProductsStore] · loadComponent del container
```

**Regla de esta etapa: el container decide, el presenter pinta.**

| ¿Quién hace qué? | |
|---|---|
| Inyecta el store y llama a `load()` | container |
| Elige la vista (tabla o tarjetas) con `swCard` | container |
| Paginador único | container |
| Confirma, elimina y muestra alertas (SweetAlert2) | container |
| Pinta y emite eventos (`sortChange`, `edit`, `remove`) | presenters |

## API simulada (`core/mock/api`)

Mientras no haya backend, la API simulada responde las peticiones a `/api/*` con datos en memoria. En la app está conectada como **backend** de HttpClient (`backend/mock-api.backend.ts`, con `provideMockApi()`), no como interceptor, para que la caché de transferencia del SSR funcione (ver «SSR y SEO»). Las pruebas usan la versión interceptor (`mockApiInterceptor`), que comparte la misma tabla de rutas (`mock-api.router.ts`):

| Pieza | Qué hace |
|---|---|
| `backend/mock-api.backend.ts` | Backend de HttpClient: `/api` → mock, lo demás → `fetch` |
| `interceptor/mock-api.router.ts` | Tabla de rutas: qué handler responde cada recurso |
| `interceptor/mock-api.interceptor.ts` | Lo mismo como interceptor (para las pruebas) |
| `functions/route.function.ts` | Compara `/products` o `/products/:id` y llama al handler con el id |
| `handler/*.handler.ts` | Un handler por recurso: `products`, `customers`, `categories`, `orders`, `inventory` (movimientos y resumen) |
| `functions/query.rows.function.ts` | Búsqueda (sin tildes), orden y paginación del lado del "servidor" |
| `functions/ok · fail` | `HttpResponse` / `HttpErrorResponse` con `LATENCY_MS` (350 ms) |
| `data/` · `models/` | 20 productos, 8 clientes, 3 pedidos y sus DTOs |

Respuestas: `GET` lista paginada (productos acepta `?category=`) · `GET :id` 404 si no existe · `POST/PUT` **409** si el SKU (productos) o el RUC (clientes) se repite · `DELETE` 204 · otra ruta → 404 «Mock sin ruta».

Para que se comporte como un servidor real: el listado de productos puede responder **503** al azar (`MOCK_CONFIG.failRate`, que se activa desde **Configuración → Modo demostración**; por defecto no falla), borrar un producto con **stock > 100** responde **409** «Stock comprometido», y `GET /api/categories` devuelve las categorías para el combo.

**Pedidos (`orders.handler.ts`):** `POST` valida cliente y productos, **descuenta el stock** y calcula subtotal, IVA 15 % y total (el número `PED-000N` lo asigna el servidor); si no alcanza el stock de algún producto responde **409** «Stock insuficiente…» y no descuenta nada. `DELETE` **anula** el pedido (queda en el historial) y **repone el stock**; anularlo dos veces da 409. `GET` acepta `?state=confirmed|cancelled`.

**Inventario (`inventory.handler.ts`):** `GET/POST /inventory/movements` (kardex; `POST` solo acepta compra y ajustes, 409 si un ajuste negativo deja stock < 0; no hay PUT ni DELETE: un error se corrige con otro movimiento) · `GET /inventory/summary`. `GET /products` acepta además `?stock=out|low|ok`. `DELETE /customers/:id` responde 409 si el cliente tiene pedidos.

**Tienda (`storefront.handler.ts`):** `GET /storefront/products` y `GET /storefront/products/:slug` son la API **pública**: solo productos activos, sin id interno ni stock exacto (solo «Disponible / Últimas unidades / Agotado»), y nunca responden 503 al azar.

Para usar un backend real: en `app.config.ts` cambia `USE_MOCK_API` a `false` y, si hace falta, sobrescribe `API_URL`. Con SSR, el servidor necesita una `API_URL` absoluta (p. ej. `https://api.midominio.ec`).

## Datos reactivos (sesión 6)

| Tema | Dónde | Cómo funciona |
|---|---|---|
| Consultas dependientes | `containers/detail/product-detail-container.ts` | `httpResource`: `id()` (ruta) → `product` → `related`. `related` devuelve `undefined` (no pedir) hasta que existe el producto |
| Combo de categorías | `containers/list/` | `httpResource<string[]>` con `defaultValue: []` contra `GET /api/categories` |
| Búsqueda | `shared/.../search-box` | `Subject` + `debounce(timer)` + `distinctUntilChanged` + `outputFromObservable` |
| Filtros | `store.setFilter(key, value)` | Se guarda en `query().filters`, vuelve a la página 1 y viaja como `?category=` |
| Cancelación | `rxMethod` de `withPagedEntities` | `switchMap` descarta la consulta anterior; con `shareReplay({ refCount: true })` la petición HTTP también se cancela |
| Caché con TTL | `HttpApiService.list()` | Clave = JSON de los query params · **30 s** por entrada · los errores no se cachean · `create/update/delete` invalidan |
| Reintentos | `core/api/functions/retry-transient.function.ts` | Solo `0` y `5xx`, con espera 300 ms → 600 ms. `404/409/400` fallan de inmediato. Nunca en POST/PUT/DELETE |
| Borrado optimista | `store.remove()` | Snapshot → `removeEntity(id)` al instante → DELETE. ✓ 204: `reload()` · ✗ 409: `setAllEntities(snapshot)` y el error sube |

### Cómo comprobarlo en el navegador

| Tema | Acción | Qué observar |
|---|---|---|
| Debounce | Escribir rápido en la búsqueda | Una sola consulta al dejar de escribir |
| Filtros | Elegir una categoría en el combo | Vuelve a la página 1 con la lista filtrada |
| Caché | Ir a la página 2 y volver a la 1 | Respuesta instantánea durante 30 s |
| Retry | **Configuración → Fallos de red simulados → Frecuentes** y abrir Catálogo | `[retry] 503 · intento 1…` en consola; la lista se recupera (o muestra el error con «Reintentar») |
| Optimista | Eliminar «Agua mineral 1.5 L» (150 u.) | La fila desaparece y vuelve con el 409 «Stock comprometido» |
| Dependientes | Abrir un producto (clic en su nombre) | Se encadenan product → related («Más productos de …») |

> ⚠ Ojo con las rutas: cuando llegue el formulario, `'new'` va **antes** que `':id'` en `products.routes.ts`, o «Nuevo producto» se leerá como un id.

## Gestión de estado con NgRx SignalStore (sesión 7)

**Regla: misma app, estado declarativo.** Empieza local; sube a un store solo cuando un segundo componente lo necesita. Lo remoto no se copia a mano: se pide y se guarda en un solo lugar.

| Estado | Herramienta | En la app |
|---|---|---|
| **Local** (vive y muere con un componente) | `signal()` en el componente | `swCard` (tabla / tarjetas) |
| **Compartido** (lo leen varios componentes) | SignalStore (ámbito ruta o root) | `ProductsStore` y `CustomersStore` en `providers` de la ruta · `LayoutService` en root |
| **Remoto** (su fuente de verdad es el servidor) | `httpResource` · `rxMethod` | `categories` y el detalle con `httpResource` · páginas con `rxMethod` en el store |

Dos features reutilizables en `core/store/features/` (composición en vez de herencia):

| Feature | Aporta |
|---|---|
| `withRequestStatus()` | `loading` · `saving` · `error` · `busy` + updaters `setLoading()`, `setLoaded()`, `setError()`, `setSaving()` |
| `withPagedEntities<T, TInput>(api, initial)` | `withEntities<T>()` (`entities`, `ids`, `entityMap`) · `withState` (`query`, `total`) · `pageCount` · `load` con `rxMethod` + `switchMap` · `setPage`, `setPageSize`, `sortBy`, `search`, `setFilter` · CRUD con borrado optimista · `withHooks({ onInit })` que carga y recarga sola al cambiar `query` |

```ts
export const ProductsStore = signalStore(
  withPagedEntities<Product, ProductInput>(ProductService, { sort: { key: 'name', dir: 'asc' }, pageSize: 5 }),
  withComputed(({ entities }) => ({
    lowStockCount: computed(() => entities().filter((p) => p.stock < 10).length),
  })),
);
```

**Antes y después:** `class extends GenericStore` → `signalStore(withPagedEntities(…))` · 5 `WritableSignal` + `asReadonly()` → `withState` + `withRequestStatus()` · `items()` → `entities()` · `Subject` + `requestId` → `rxMethod` · `store.load()` en el constructor → `withHooks({ onInit })`.

> **Salir de la ruta destruye el store.** Angular conserva por defecto el injector de los `providers` de una ruta; por eso `app.config.ts` activa `withAutoCleanupInjectors()`. Así, al volver a `/catalog/products` el listado empieza otra vez en la página 1.

## Formulario de producto (crear y editar)

Rutas: `/catalog/products/new` y `/catalog/products/:id/edit` (`'new'` va **antes** que `':id'`).

| Quién | Qué hace |
|---|---|
| `ProductFormPresenter` | Formulario reactivo tipado, validaciones y mensajes de error. Emite `save` con los datos limpios (SKU en mayúsculas, sin espacios), `cancelled` y `dirtyChange`. |
| `ProductFormContainer` | Carga el producto con `httpResource` al editar, llama a `store.create()` / `store.update()`, muestra el 409 en el campo SKU y avisa con SweetAlert2. |
| `utils/product-validators.ts` | Validadores puros: `skuFormat`, `integer`, `maxDecimals(2)` y `skuAvailable()` (asíncrono). |
| `core/guards/unsaved-changes.guard.ts` | `canDeactivate`: pregunta «¿Salir sin guardar?» si hay cambios. |

**Validaciones:** SKU obligatorio con formato `ABC-123` · nombre de 3 a 80 caracteres · categoría obligatoria (se elige de las existentes o se escribe una nueva) · precio mayor que 0 con máximo 2 decimales · stock entero ≥ 0.

**SKU repetido, en dos niveles:**
1. *Mientras se escribe:* el validador asíncrono consulta al store (`skuExists`) tras 400 ms sin teclear. Si el SKU no cambió al editar, no consulta.
2. *Al guardar:* si otro usuario lo tomó entretanto, el servidor responde **409** y el mensaje aparece en el mismo campo.

Si se pulsa «Guardar» mientras se comprueba el SKU, el formulario espera a que termine y luego guarda (el clic no se pierde).

## Formulario de pedido (formulario complejo)

Ruta: `/sales/orders/new`. Al registrar abre el comprobante `/sales/orders/:id`.

| Quién | Qué hace |
|---|---|
| `OrderFormPresenter` | Cliente + **líneas dinámicas** (`FormArray`: agregar/quitar productos) + notas. Totales en tiempo real y validación de stock por línea. Emite `save` con `{ customerId, lines: [{ productId, quantity }], notes }`. |
| `OrderFormContainer` | Trae clientes y productos con **`rxResource`** (a partir de los servicios con caché; productos llega por la API pública `@domains/catalog`), registra con `OrdersStore.create()`, maneja el 409 y abre el comprobante. |
| `utils/order-calc.ts` | `calculateTotals()` **pura**: total por línea, subtotal, IVA 15 % y total redondeados a centavos. |
| `utils/order-validators.ts` | `stockAvailable()` (validador de **grupo** por línea: cantidad ≤ stock), `minLines(1)` y `uniqueProducts` (validadores del `FormArray`). |
| `OrdersStore` | `withPagedEntities` + `pageRevenue` (vendido en la página) + `cancel()` (anular, **no** optimista: la fila cambia a «Anulado» cuando el servidor acepta). |

**Cómo se calcula el total:** el valor del formulario se convierte en signal (`toSignal(form.valueChanges)`), y un `computed` llama a `calculateTotals()` con el mapa de productos. Cada tecla recalcula subtotal, IVA y total sin código extra.

**Stock, en dos niveles (igual que el SKU de productos):**
1. *En el formulario:* cada línea compara la cantidad con el stock que se cargó; los productos sin stock o ya elegidos en otra línea aparecen deshabilitados.
2. *Al registrar:* si otro usuario vendió entretanto, el servidor responde **409**; el mensaje aparece arriba del formulario, se **recargan los productos** y la línea muestra el stock real («Solo hay 1 en stock.»).

Tras registrar o anular se invalida la caché de `ProductService`, así el catálogo muestra el stock actualizado.

## Dashboard (datos reales)

El dashboard ya no usa números de ejemplo: todo sale de los pedidos y del inventario.

- **Una sola petición** (`GET /api/dashboard/summary`, `dashboard.handler.ts`) calcula los indicadores en el servidor. Así el navegador no tiene que descargar todos los pedidos para sumar.
- **KPIs:** ventas de los últimos 30 días (con la variación frente a los 30 anteriores), pedidos y ticket promedio, valor del inventario y productos con stock bajo.
- **Ventas por día** (14 días) en barras hechas solo con CSS, sin librería de gráficos. Para lectores de pantalla hay una tabla oculta con los mismos datos.
- **Más vendidos**, **últimos pedidos** (enlazan al comprobante) y **por reponer** (enlazan a «registrar compra» de ese producto).
- Estructura de feature: `domains/dashboard/overview` con container (`httpResource`) y cuatro presenters; las cuentas (variación %, alturas de barras) son funciones puras en `utils/dashboard-calc.ts`.
- **Datos de ejemplo con fechas relativas a hoy** (`order.data.ts`): 15 pedidos repartidos en los últimos ~2 meses, uno anulado. Así el dashboard tiene datos el día que se haga la demo. El kardex de ejemplo se genera a partir de ellos (incluida la anulación) y sigue cuadrando con el stock.
- Si registras un pedido, una compra o anulas algo, al volver al dashboard ya se ve reflejado.

## Formulario de cliente (crear y editar)

Rutas: `/sales/customers/new` y `/sales/customers/:id/edit`. Al guardar vuelve al listado (que conserva página y búsqueda porque `CustomersStore` vive en la ruta padre).

- **RUC de Ecuador** (`utils/customer-validators.ts`): 13 dígitos, provincia 01–24 o 30, tercer dígito 0–6 o 9 y termina en `001`. Cada problema tiene su mensaje («El RUC tiene 13 dígitos (llevas 10)»).
- **RUC repetido en dos niveles**, igual que el SKU: validador asíncrono `rucAvailable()` mientras se escribe y **409** del servidor al guardar.
- Correo en minúsculas; estado activo/inactivo. **Los clientes inactivos no aparecen en el formulario de pedido.**
- Un cliente **con pedidos no se puede eliminar** (409: «márcalo como inactivo»), para no perder el historial.

## Inventario

El dominio `inventory` tiene dos features. La regla de oro: **el stock solo cambia con un movimiento**, y cada movimiento queda en el kardex.

| Pantalla | Qué hace |
|---|---|
| **Existencias** `/inventory/stock` | Tarjetas (valor del inventario = Σ precio × stock, unidades, stock bajo, sin stock) con `httpResource` a `/api/inventory/summary`. Tabla paginada con `StockStore`, búsqueda, orden (por defecto: menos stock primero) y filtro **Sin stock / Stock bajo / Normal**. En cada fila: «+ Movimiento» y «Kardex». |
| **Movimientos** `/inventory/movements` | Kardex: fecha, producto, tipo, cantidad (+/−), saldo y motivo con referencia. Filtro por tipo y por producto (`?productId=`, que llega como `input()` gracias a `withComponentInputBinding`). |
| **Registrar movimiento** `/inventory/movements/new` | Entrada por compra, ajuste positivo o ajuste negativo (merma). Vista previa «5 → 35» en tiempo real y validador de grupo `notBelowZero`: un ajuste negativo no puede dejar el stock bajo cero (y el servidor lo vuelve a validar con 409). |

**Tipos de movimiento:** `initial` (stock inicial) · `purchase` (compra) · `adjust-in` / `adjust-out` (ajustes) · `sale` (venta, la crea un pedido) · `sale-cancel` (anulación de pedido). Las ventas y anulaciones **no se registran a mano**: las genera Pedidos.

**Cómo se conecta todo (en el mock, `functions/record-movement.function.ts`):** es el único lugar que cambia el stock. Lo usan los pedidos (venta y anulación), el inventario (entradas y ajustes) y el catálogo (stock inicial al crear un producto, y un ajuste si se cambia el stock al editarlo). El kardex de ejemplo se genera a partir de los productos y pedidos de ejemplo, así que siempre cuadra.

**Datos frescos:** `StockService` y `MovementService` no usan caché (`cacheTtlMs = 0`) porque el stock cambia con cada pedido; al registrar un movimiento se invalida la caché de `ProductService` de catálogo.

**Fronteras entre dominios:** inventario tiene su propio modelo `StockItem` (no importa el `Product` de catálogo) y para elegir productos usa `ProductService` por la API pública `@domains/catalog`. `StockBadge` pasó a `shared/` porque lo usan catálogo e inventario.

## SSR y SEO (paso 4)

### Qué se renderiza dónde (`app.routes.server.ts`)

| Ruta | Modo | Por qué |
|---|---|---|
| `/tienda`, `/tienda/:slug` | **Server** (SSR en cada petición) | Es pública y sus datos cambian (precio, disponibilidad). Google recibe la página completa. |
| `/auth/login` | **Prerender** (HTML estático generado en `ng build`) | No tiene datos: es lo más rápido. |
| Todo lo demás (panel) | **Client** (CSR) | Es privado y la sesión vive en el navegador: el servidor no la conoce. Además no debe indexarse. |

> El login es de demostración, así que la protección del panel es solo del lado del cliente. En un proyecto real el **backend** no entregaría datos sin una sesión válida.

### Piezas

| Pieza | Dónde | Qué hace |
|---|---|---|
| **Tienda pública** | `domains/storefront/products` + `core/layout/public-shell` | Listado con filtro por categoría (enlaces reales `?categoria=`, rastreables y sin JS) y ficha por *slug* legible (`/tienda/cafe-molido-500-g`). Reutiliza el patrón container/presenter. |
| **Hidratación** | `app.config.ts` → `provideClientHydration(withEventReplay(), withIncrementalHydration())` | El navegador reutiliza el HTML del servidor en vez de volver a pintarlo. `withEventReplay`: los clics hechos antes de que cargue el JS no se pierden. |
| **Caché de transferencia HTTP** | viene con la hidratación | Lo que pidió el servidor viaja dentro del HTML (`<script id="ng-state">`) y el navegador **no lo vuelve a pedir**. Por eso la API simulada es un *backend* y no un interceptor. |
| **Hidratación incremental** | `@defer (hydrate on viewport)` en relacionados · `@defer (hydrate never)` en el bloque informativo | El HTML llega completo, pero el JS de cada bloque se activa solo cuando hace falta (o nunca). |
| **SeoService** | `core/seo/seo.service.ts` | `<title>`, meta description, canonical, Open Graph, `robots` y JSON-LD. Usa `DOCUMENT`, `Title` y `Meta`: funciona igual en el servidor. El JSON-LD escapa `<` para no romper la página. |
| **SeoTitleStrategy** | `core/seo/seo-title.strategy.ts` | En cada navegación: `«título» · Gestión Comercial` y `noindex` para todo lo que no tenga `data: { indexable: true }`. |
| **JSON-LD** | `domains/storefront/products/utils/storefront-seo.ts` | `Product` con `Offer` (precio en USD, disponibilidad de schema.org) en la ficha; `ItemList` en el listado. Funciones puras con pruebas. |
| **404 de verdad** | ficha de producto → `RESPONSE_INIT` | Un *slug* inexistente responde **HTTP 404** (no 200 con un mensaje), con `noindex`. |
| **Seguro por defecto** | `index.html` → `robots noindex` · `public/robots.txt` · `lang="es"` | Si una página no dice lo contrario, no se indexa. `robots.txt` solo permite `/tienda`. |
| **Hosts permitidos** | `angular.json` → `security.allowedHosts` | Protección SSRF de Angular: el servidor solo atiende `localhost` / `127.0.0.1`. En el despliegue se agrega el dominio (o la variable `NG_ALLOWED_HOSTS`). |
| **Precarga solo con sesión** | `SelectivePreloadingStrategy` | Un visitante de la tienda no descarga el código del panel. |

**Costo:** el runtime de hidratación agrega ~35 kB a `main.js` (372 kB · 102 kB por red). Los *budgets* se ajustaron a 450/550 kB con esa justificación.

**Datos simulados y SSR:** el servidor y el navegador tienen cada uno su copia en memoria de la API simulada. Al cargar `/tienda` se ven los datos del servidor; si luego editas un producto en el panel, la tienda (navegando dentro de la app) muestra la copia del navegador. Con un backend real esto desaparece.

### Cómo comprobarlo

Primero `npm run build` y `npm run serve:ssr` (servidor en http://localhost:4000).

1. **Ver el código fuente (Ctrl+U)** en `/tienda`: aparecen los nombres y precios de los productos. En `/sales/orders` solo aparece `<app-root></app-root>` vacío (CSR).
2. **Desactivar JavaScript** (DevTools → Ctrl+Shift+P → «Disable JavaScript»): `/tienda` se sigue viendo y los enlaces funcionan; el panel queda en blanco.
3. **Hidratación:**
   - Network (filtro JS) al cargar `/tienda`: no aparece el chunk de la API simulada → el navegador usó la caché de transferencia y no volvió a pedir los productos.
   - Carga directa de una ficha: el chunk de `storefront-card` (relacionados) se descarga **solo al bajar** hasta esa sección (`hydrate on viewport`).
   - Con `npm start` (modo desarrollo) la consola muestra cuántos componentes se hidrataron, y Angular DevTools puede marcar los componentes hidratados.
4. **SEO en el `<head>`** (Ctrl+U en una ficha): `<title>` propio, `meta description` propia, `link rel="canonical"`, `og:*` y `<script type="application/ld+json">` con el precio en USD. En el panel: `robots noindex`.
5. **404:** `curl -I http://localhost:4000/tienda/no-existe` → `HTTP/1.1 404`.
6. **Lighthouse → SEO** sobre `/tienda` (en el build de producción).
7. **Automático:** `npm run test:ssr` hace todas estas comprobaciones con el servidor real y termina en «SSR OK».

## Rendimiento (paso 3)

Resultado medido con `ng build` (producción):

| | Antes | Después |
|---|---|---|
| `main.js` (inicial) | 357 kB · 97,4 kB por red | **337 kB · 91,7 kB por red** |
| Código de la app dentro de `main.js` | layout, paleta, íconos y mock API (~53 kB sin minificar) | solo rutas, auth y `LayoutService` (~5 kB) |
| Lo que descarga el **login** | main + dashboard + layout + mock | main + auth + formularios (nada de lo protegido) |

Lo que queda en `main.js` es Angular (core, router, common) y RxJS: el mínimo para arrancar.

### Qué se hizo y dónde

| Técnica | Dónde | Efecto |
|---|---|---|
| **Layout lazy** | `app.routes.ts` → `loadComponent` del `Shell` | Sidebar, navbar y menú salen de `main.js`. |
| **`canMatch` en vez de `canActivate`** | `core/auth/auth.guard.ts` | El guard decide **antes** de descargar: sin sesión no se baja ni el layout ni el dashboard. |
| **Mock API con `import()`** | `core/mock/api/interceptor/` (`mock-api.router.ts`) | Datos y handlers simulados se descargan con la primera petición a `/api`. |
| **`@defer (when …; prefetch on idle)`** | `shell.html` → paleta ⌘K | Se precarga en un momento libre y se pinta al abrirla. ⌘K lo escucha el `Shell`, así funciona aunque la paleta aún no exista. |
| **`@defer (on viewport)`** | detalle de producto → `ProductRelatedContainer` | El código **y la petición** de relacionados solo ocurren al bajar hasta la sección. Con `@placeholder` y `@loading (after 100ms; minimum 300ms)` para no parpadear. |
| **`@defer (when …; prefetch on hover)`** | listado de productos → vista de tarjetas | El chunk de tarjetas se baja al pasar el mouse por el botón «Tarjetas»; al hacer clic ya está. |
| **Precarga selectiva** | `core/routing/selective-preloading.strategy.ts` + `withPreloading()` | Precarga solo rutas con `data: { preload: true }` (listados de pedidos y productos), espera 2 s **una vez** a que la app esté quieta y no precarga con ahorro de datos o 2G. |
| **`OnPush` en todos los componentes** | containers, presenters, layout, páginas | Angular solo revisa un componente cuando cambian sus `input()`, sus signals o hay un evento en él. |
| **Scroll al inicio** | `withInMemoryScrolling` en `app.config.ts` | Cada pantalla empieza arriba (y «atrás» recuerda la posición). |
| **Budgets** | `angular.json` | Inicial ≤ 450 kB (aviso) / 550 kB (error) · todos los JS ≤ 750/900 kB (subieron en el paso 4 por el runtime de hidratación) · estilos globales ≤ 60/80 kB · estilos por componente ≤ 4/8 kB. Si alguien agrega una librería pesada al inicio, el build falla. |

**Ya estaba:** SweetAlert2 (77 kB) se carga con `import()` solo cuando se muestra una alerta; cada dominio y cada pantalla ya era un chunk lazy; `track` en todos los `@for`.

### Imágenes de productos (`NgOptimizedImage`)

Las fotos están en `public/images/products/<slug>-400.webp` y `<slug>-800.webp`: recortadas a 4:3 y comprimidas en WebP (calidad 78). Las 7 fotos originales pesaban **12,4 MB**; las 14 versiones WebP suman **276 KB** (de 2,5 a 40 KB cada una).

| Qué | Dónde | Efecto |
|---|---|---|
| **Loader propio** | `domains/storefront/products/utils/product-image.loader.ts` (provisto solo en las rutas de la tienda) | Traduce `(nombre, ancho)` → archivo real. Si mañana las fotos van a un CDN, solo cambia esta función. |
| **`ngSrcset="400w, 800w"` + `sizes`** | tarjeta y ficha | El navegador elige: en escritorio la tarjeta baja la de 400 (~10 KB); la ficha, la de 800. |
| **`width`/`height`** | todas | El espacio se reserva antes de que llegue la foto: la página no «salta» (CLS = 0). |
| **`priority`** | foto de la ficha y las 5 primeras tarjetas | `fetchpriority="high"` y, en SSR, `<link rel="preload">` en el `<head>`: mejora el LCP. Son 5 y no 4 porque en escritorio Chrome eligió como LCP la primera de la segunda fila (Angular lo avisa en desarrollo con NG02955). |
| **Carga diferida** | el resto de tarjetas | `loading="lazy"` automático. |
| **Sin foto** | productos sin imagen | Se muestra el recuadro con iniciales. |
| **SEO** | ficha | `og:image` y `image` en el JSON-LD con la URL absoluta de la foto grande. |

Las fotos son de bancos libres; las que muestran una marca real (aceite, agua) conviene reemplazarlas por fotos genéricas antes de publicar.

### Cómo comprobarlo

1. **Pestaña Network (filtro JS):** en el login no aparecen `shell`, `dashboard` ni los datos del mock. Tras iniciar sesión, a los ~2 s se descargan solos `sales.routes`, `orders.routes`, `order-list-container`, `product-list-container`… (precarga). Al entrar a Pedidos ya no se descarga ningún componente.
2. **Paleta:** su chunk aparece en un momento libre tras el login; ⌘K la abre sin esperar.
3. **Relacionados:** abre un producto con la ventana baja: `product-related-container` y la petición `/api/products?category=…` aparecen solo al hacer scroll.
4. **Tarjetas:** pasa el mouse por «Tarjetas» y mira cómo se descarga `product-card-presenter` antes del clic.
5. **Lighthouse** (DevTools → Lighthouse → Performance) sobre `npm run build` servido en local, no sobre `ng serve` (el modo desarrollo no está optimizado).
6. **Angular DevTools → Profiler:** con `OnPush` solo se marcan los componentes que cambiaron.

**Pruebas de `@defer`:** con `deferBlockBehavior: DeferBlockBehavior.Manual` el bloque se queda en su placeholder hasta que la prueba hace `(await fixture.getDeferBlocks())[0].render(DeferBlockState.Complete)` (ver `product-detail-container.spec.ts` y `shell.spec.ts`).

## Alertas (`core/alert/alert.service.ts`)

Mensajes con **SweetAlert2**, en un solo lugar y con el tema claro/oscuro de la app:

```ts
const ok = await this.alert.confirm({ title: '¿Eliminar producto?', danger: true });
this.alert.success('Producto eliminado');   // toast que se cierra solo
this.alert.error('Ya existe un producto con SKU CAF-001');
```

Solo los **containers** usan `AlertService`; el ESLint impide que un presenter lo importe. SweetAlert2 se carga bajo demanda y no se ejecuta en el servidor (SSR).

## Alias de importación

Definidos en `tsconfig.json`:

```ts
import { withPagedEntities } from '@core/store/features/with-paged-entities.feature';
import { PageHeader, Paginator } from '@shared/components/data-table';
import { ProductService, Product } from '@domains/catalog'; // ← entre dominios, siempre por index.ts
```

## Reglas de arquitectura (`eslint.config.js`)

Todo está prohibido por defecto; solo se permite lo siguiente:

| Desde | Puede importar |
|---|---|
| `containers` | `presenters`, `store`, `models` **de su feature**; `index.ts` de otros dominios; `shared`; `core` |
| `presenters` | `presenters`, `models` de su feature; `shared`; tipos de `core/api/models` — **nunca** store, services ni core |
| `store` | `services`, `models` de su feature; `core` |
| `services` | `models` de su feature; `core` |
| `models` | `models` de su feature; `core` |
| `*.routes.ts` / `index.ts` | piezas de su propio dominio |
| `shared` | `shared` y tipos de `core/api/models` (no conoce el negocio) |
| `core` | `core`, `shared` |
| `core/layout` | `core/layout`, `core`, `shared` — y **solo lo importa `app.routes.ts`** |

Los dominios que aún no tienen features (`auth`, `settings`) siguen con `pages/`, `components/`, `data-access/`, `util/`.

Si se rompe una regla, `npm run lint` falla e indica el archivo y la línea.

## Cómo agregar una feature nueva

1. Crear `domains/<dominio>/<feature>/` con `models/`, `services/`, `store/`, `components/containers/`, `components/presenters/`.
2. Modelo que extienda `BaseModel`; `XxxService extends HttpApiService` con `super('<recurso>')`; `XxxStore = signalStore(withPagedEntities<Xxx, XxxInput>(XxxService, { sort, pageSize }))`.
3. Presenter con `input()`/`output()` usando el kit `data-table`; container que conecte el store con el presenter.
4. `routes/<feature>.routes.ts` con `providers: [XxxStore]` y `loadComponent` del container, enlazado desde `<dominio>.routes.ts` con `loadChildren`.
5. Agregar la opción en `core/layout/menu.config.ts`. Mientras no haya backend: datos en `core/mock/api/data/`, su handler y su `route()` en el interceptor.

## Configuración (modo demostración)

`/settings` (`domains/settings/preferences`) cambia en caliente la API simulada, y lo recuerda en `localStorage`:

- **Fallos de red simulados:** desactivados (por defecto), ocasionales (30 %) o frecuentes (70 %). Sirve para mostrar en la sustentación los reintentos y los mensajes de error cuando uno quiere, y no al azar.
- **Velocidad de la red:** instantánea, normal (350 ms) o lenta (1,5 s), para ver los esqueletos de carga y los estados «Guardando…».
- Parámetros del negocio (país, moneda, IVA, umbral de stock bajo) y la versión de Angular.

`MOCK_CONFIG` es un objeto vivo (`core/mock/api/constants/constants.ts`): lo leen `ok()`, `fail()` y el handler de productos en cada respuesta.

## Pruebas (paso 5)

Tres capas, de la más rápida a la más realista (la **pirámide de pruebas**):

| Capa | Herramienta | Cuántas | Qué prueban |
|---|---|---|---|
| **Unitarias** | Vitest (`*.spec.ts` junto a cada archivo) | la mayoría | Funciones puras, validadores, presenters aislados: `calculateTotals`, `isValidRuc`, `productJsonLd`… |
| **Integración** | Vitest + TestBed + API simulada | varias | Container + store + presenter + mock juntos: registrar un pedido, formulario con 409, kardex… |
| **E2E** | Playwright (`e2e/`) | 19 recorridos (los 6 de la tienda también en celular) = 25 ejecuciones | La app compilada, con su servidor SSR, en un **Chrome real**, como un usuario |

Además, `npm run test:ssr` comprueba el HTML que entrega el servidor (SSR, SEO, 404).

### E2E con Playwright

Primera vez: `npx playwright install chromium` (descarga un Chrome propio de Playwright, ~150 MB).

| Archivo | Recorridos |
|---|---|
| `auth.spec.ts` | Sin sesión → login · validaciones del login · con sesión → Dashboard con datos reales |
| `orders.spec.ts` | Registrar un pedido (totales en vivo, comprobante, stock baja en Existencias, venta en el kardex) · no deja pedir más que el stock · anular devuelve el stock |
| `customers.spec.ts` | Crear un cliente y encontrarlo · RUC no válido o repetido · no deja eliminar un cliente con pedidos |
| `inventory.spec.ts` | «Reponer» desde el Dashboard → compra → kardex · un ajuste negativo no deja stock < 0 · filtro de stock bajo |
| `storefront.spec.ts` | **Sin JavaScript** (lo que ve Google): listado, filtros, ficha con JSON-LD, panel vacío · con JS: foto WebP con `srcset` y prioridad, navegación sin recargar, 404 real. También en un **celular** (Pixel 7) |
| `settings.spec.ts` | Red lenta → se ven los estados de carga y se guarda la opción |

**Decisiones:**
- **Datos limpios en cada prueba sin base de datos:** la API simulada vive en la pestaña del navegador, así que cada prueba empieza con los datos de fábrica y pueden correr en paralelo.
- **Deterministas y rápidas:** `e2e/fixtures.ts` fija el modo demostración sin fallos ni latencia antes de cargar la app.
- **Localizadores como los usaría una persona:** `getByRole('button', { name: 'Registrar pedido' })`, `getByRole('combobox', { name: 'Cliente' })`… Si una prueba no encuentra un control por su nombre, probablemente un lector de pantalla tampoco: de paso validan la accesibilidad.
- **Si algo falla:** captura, video y traza en `test-results/` (`npx playwright show-trace …`) e informe con `npm run e2e:report`.
- La sesión vive en memoria: dentro de una prueba se navega sin recargar (`goTo()` en `fixtures.ts`, equivalente a usar el menú).
- Se ejecutaron 3 veces seguidas (75 de 75) para descartar pruebas inestables.

### Cobertura

`npm run test:coverage` genera el informe en `coverage/gestion-comercial/index.html`: porcentaje por archivo y, al abrir uno, las líneas **nunca ejecutadas** en rojo.

| Métrica | Actual | Mínimo exigido |
|---|---|---|
| Líneas | 91 % | 85 % |
| Sentencias | 88 % | 85 % |
| Ramas (`if`/`else`, `?:`) | 87 % | 80 % |
| Funciones | 82 % | 75 % |

Los mínimos están en `angular.json` (`coverageThresholds`): si alguien agrega código sin pruebas y se baja de ahí, el comando **falla** (en el paso 6 eso bloqueará el despliegue). Se excluyen archivos de configuración (`main*.ts`, `server.ts`, `app.config*.ts`, `*.routes.ts`).

## Despliegue continuo (paso 6)

```
 git push ──► GitHub Actions (.github/workflows/ci.yml)
              ├─ verify : lint · pruebas + cobertura mínima · build (budgets) · test:ssr
              ├─ e2e    : Playwright en Chrome real (informe como artefacto)
              └─ docker : construye la imagen, la arranca y prueba /healthz y /tienda
                     │
                     ▼  ¿todo en verde?  (render.yaml → autoDeployTrigger: checksPass)
              Render construye el Dockerfile y publica
                     │
                     ▼  solo pasa tráfico cuando /healthz responde 200
              https://<tu-servicio>.onrender.com
```

| Archivo | Qué hace |
|---|---|
| `.github/workflows/ci.yml` | Tres jobs en paralelo en cada push y pull request. Si uno falla, la rama queda en rojo y **no se publica**. Guarda como artefactos el informe de cobertura y el de Playwright. |
| `Dockerfile` | Dos etapas: *build* (`npm ci` + `npm run build`) y *runtime* (solo `dist/`; el servidor SSR ya trae Express empaquetado, sin `node_modules`). Corre como usuario `node`, no root, con `HEALTHCHECK` a `/healthz`. |
| `.dockerignore` | Deja fuera `node_modules`, `dist`, informes y `.env*`. |
| `docker-compose.yml` | `docker compose up --build`: la app como en producción, en tu máquina. |
| `render.yaml` | *Blueprint* de Render: servicio web Docker gratuito, rama `main`, **publica solo si pasan los checks de GitHub** y espera a `/healthz`. |
| `src/server.ts` | `GET /healthz` → `{ status, commit, startedAt, uptimeSeconds, node }`. Hosts permitidos desde `NG_ALLOWED_HOSTS` y `RENDER_EXTERNAL_HOSTNAME`. |
| `core/seo/site.config.ts` | `SITE_URL` para el canonical y `og:image`: en el servidor sale de `SITE_URL` o `RENDER_EXTERNAL_URL`; en el navegador, del origen de la página. |
| `.nvmrc` / `engines` | Node 24 (LTS) en CI y Docker; `engines` documenta las versiones que acepta Angular 22. |

**Variables de entorno del servidor**

| Variable | Para qué | En Render |
|---|---|---|
| `PORT` | Puerto del servidor | `10000` (en `render.yaml`) |
| `NG_ALLOWED_HOSTS` | Dominios aceptados, separados por comas | No hace falta: se usa `RENDER_EXTERNAL_HOSTNAME` |
| `SITE_URL` | URL pública para el canonical | No hace falta: se usa `RENDER_EXTERNAL_URL` |
| `GIT_COMMIT` | Commit que muestra `/healthz` | No hace falta: se usa `RENDER_GIT_COMMIT` |

### Guía paso a paso (primera vez)

**1. Subir el proyecto a GitHub**

En github.com → **New repository** → nombre `gestion-comercial`, **sin** README, `.gitignore` ni licencia (el proyecto ya los tiene). Luego, en la carpeta del proyecto:

```bash
git status            # si dice "not a git repository", ejecuta: git init
git add .
git commit -m "Gestión Comercial: proyecto final Angular 22"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/gestion-comercial.git
git push -u origin main
```

**2. Ver la integración continua**

En el repositorio → pestaña **Actions** → «CI». Tarda unos 5 a 8 minutos y deben quedar los tres jobs en verde ✅. Si uno falla, al abrirlo se ve el paso exacto; los informes de cobertura y de Playwright quedan abajo, en **Artifacts**.

**3. Publicar en Render (una sola vez)**

1. Entra a https://render.com → **Get started** → regístrate **con tu cuenta de GitHub**.
2. **New → Blueprint** → elige el repositorio `gestion-comercial` (si no aparece, «Configure account» y dale acceso).
3. Render lee `render.yaml` y muestra el servicio `gestion-comercial` (plan Free) → **Apply** / **Deploy Blueprint**.
4. La primera publicación construye la imagen (unos 5 minutos). Al terminar, el servicio muestra su URL: `https://gestion-comercial-xxxx.onrender.com`.
5. Comprueba `https://…onrender.com/healthz` (debe decir `"status":"ok"` y el commit) y `https://…onrender.com/tienda`.

**4. De aquí en adelante (el despliegue continuo)**

Haz un cambio, `git commit` y `git push`. GitHub Actions corre todo; si queda en verde, Render publica solo la nueva versión y `/healthz` muestra el commit nuevo. Si algo falla, la versión anterior sigue publicada.

> **Plan gratuito de Render:** el servicio se «duerme» tras 15 minutos sin visitas y tarda alrededor de un minuto en despertar. Antes de la sustentación, abre el enlace unos minutos antes.
>
> **Datos de la demo:** la API simulada vive en el navegador de cada visitante; publicar no comparte datos entre usuarios.

## Pendiente

- `withProps` para dependencias privadas; `@ngrx/signals/events` para flujos por eventos
- Backend real (hoy la API y el login son simulados)
- `sitemap.xml` dinámico con todos los productos de la tienda
