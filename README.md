# AgroPrecio Nariño

Aplicación web que ayuda a los productores de Nariño a decidir **dónde vender su cosecha**: compara precios de papa, café, panela y leche en cinco plazas de mercado, calcula la ganancia neta descontando el transporte y publica un boletín diario.

Proyecto del taller de **Patrones clásicos de rendering** (Programación Orientada a Objetos).

**Demo:** https://TU-URL.vercel.app · **Repositorio:** https://github.com/TU_USUARIO/agroprecio-narino

## Patrones de rendering

Cada pantalla usa el patrón que corresponde al tipo de dato que muestra.

| Patrón | Pantalla | Por qué | Cómo verificarlo |
|--------|----------|---------|------------------|
| **CSR** | `/csr` simulador, panel «Mercado en vivo» de `/` | UI muy interactiva, cálculos en el navegador | Network: petición a `/api/overview` desde el cliente |
| **SSR** | `/ssr` buscador de precios | Cada consulta es distinta y necesita datos frescos y SEO | La edad de la página siempre es 0–1 s |
| **SSG** | `/ssg` catálogo y guías, portada de `/` | Contenido estable, TTFB casi instantáneo desde CDN | La edad crece: la fecha es la del build |
| **ISR** | `/isr` boletín y `/isr/mercados/[id]` | Cambia seguido pero no en tiempo real | Tras 30 s, la primera visita ve el dato viejo y dispara la regeneración |

Además hay revalidación bajo demanda (`revalidatePath`) con el botón «Regenerar ahora».

**Modo taller** (botón 🔬): resalta cada zona de la pantalla con su patrón y la antigüedad de sus datos.

## Arquitectura

```
src/
├── app/             Rutas y route handlers (capa de presentación)
├── components/      UI reutilizable, dashboard y patrones
├── hooks/           Hooks de React (estado externo, datos)
├── domain/          Entidades y contratos (interfaces de repositorio)
├── application/     Servicios, estrategias y casos de uso
├── infrastructure/  Repositorios en memoria y datos simulados
└── lib/             Composition root, formato y utilidades
```

### Principios SOLID y patrones de diseño

- **S**: cada servicio tiene una sola responsabilidad (`PriceService`, `PriceSearchService`, `MarketReportService`, `ProfitCalculator`).
- **O**: nuevos criterios de orden o costos de transporte se agregan sin modificar el código existente (mapa de comparadores y `TransportCostStrategy`).
- **L**: cualquier repositorio en memoria es sustituible por otro que cumpla la misma interfaz.
- **I**: interfaces pequeñas y separadas (`ProductRepository`, `MarketRepository`, `PriceRepository`, `PriceHistoryRepository`).
- **D**: los servicios dependen de interfaces del dominio; las implementaciones se inyectan en `lib/container.ts`.

Patrones: **Repository**, **Strategy** (transporte y ordenamiento), **Factory** (`createTransportStrategy`), **Observer** (`PersistentStore` con alertas y escenarios) y **Dependency Injection** (composition root).

## Ejecutar en local

```bash
npm install
npm run build
npm start
```

Usa el build de producción: en `npm run dev` SSG e ISR no se comportan como en producción.

## Despliegue

Repositorio en GitHub conectado a Vercel. Cada `git push` a `main` despliega automáticamente.

## Stack

Next.js (App Router) · React · TypeScript · Tailwind CSS · Vercel

> Los precios son simulados con fines académicos: se generan de forma determinista detrás de una interfaz de repositorio, así que pueden reemplazarse por datos reales sin tocar el resto del código.