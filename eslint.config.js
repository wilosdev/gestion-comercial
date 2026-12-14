// @ts-check
// =============================================================================
// eslint.config.js — gestion-comercial
// Hace cumplir la arquitectura por dominios:
//   core/{api,store,layout,auth,models,interceptors}
//   shared/{components,pipes}
//   domains/<dominio>/<feature>/{models,services,store,utils,components/{containers,presenters},routes}
//   domains/<dominio>/{pages,components,data-access,util}   (dominios sin features aún)
// =============================================================================
const eslint = require('@eslint/js');
const { defineConfig } = require('eslint/config');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const boundaries = require('eslint-plugin-boundaries');

// ── Ayudantes para que las reglas se lean como una tabla ─────────────────────
/** Selecciona archivos de origen por tipo */
const is = (/** @type {string} */ type) => ({ element: { type } });
/** Permite importar elementos de un tipo (opcionalmente del mismo dominio) */
const to = (/** @type {string} */ type, /** @type {object} */ captured = undefined) => ({
  to: { element: captured ? { type, captured } : { type } },
});
/** Exige que el destino pertenezca al MISMO dominio que el origen */
const SAME_DOMAIN = { domain: '{{ from.element.captured.domain }}' };
/** Exige que el destino pertenezca a la MISMA feature (y dominio) que el origen */
const SAME_FEATURE = {
  domain: '{{ from.element.captured.domain }}',
  feature: '{{ from.element.captured.feature }}',
};
/** core completo: servicios genéricos + sus tipos */
const CORE = [to('core'), to('core-api-models')];

module.exports = defineConfig([
  // ---------------------------------------------------------------------------
  // 1) Reglas base de TypeScript + Angular (generadas por `ng add angular-eslint`)
  // ---------------------------------------------------------------------------
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.recommended,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: 'app', style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: 'app', style: 'kebab-case' },
      ],
    },
  },

  // ---------------------------------------------------------------------------
  // 2) Plantillas HTML
  // ---------------------------------------------------------------------------
  {
    files: ['**/*.html'],
    extends: [angular.configs.templateRecommended, angular.configs.templateAccessibility],
    rules: {},
  },

  // ---------------------------------------------------------------------------
  // 3) Arquitectura: quién puede importar a quién
  // ---------------------------------------------------------------------------
  {
    files: ['src/**/*.ts'],
    plugins: { boundaries },

    settings: {
      // Resuelve imports de TypeScript y los alias de tsconfig (@core, @shared, @domains)
      'import/resolver': {
        typescript: { alwaysTryTypes: true, project: './tsconfig.app.json' },
      },

      // ── CLASIFICAR: cada carpeta recibe un tipo según su ruta ──────────────
      // Cada archivo se clasifica con el PRIMER patrón que coincide,
      // por eso los patrones más específicos van antes.
      // `capture` guarda el nombre del dominio (sales…) y de la feature (customers…)
      // para exigir que las importaciones sean del MISMO dominio / feature.
      'boundaries/elements': [
        // ── core ──
        // core/layout: shell, navbar, sidebar… Solo lo usa la app raíz (app.routes.ts)
        { type: 'core-layout', pattern: 'src/app/core/layout' },
        // core/api/models: tipos genéricos (Page, PageQuery, Sort). Los puede usar shared.
        { type: 'core-api-models', pattern: 'src/app/core/api/models' },
        // resto de core: api, store, auth, models, interceptors
        { type: 'core', pattern: 'src/app/core' },

        // ── shared: piezas reutilizables y "tontas", no conocen el negocio ──
        { type: 'shared', pattern: 'src/app/shared' },

        // ── Anatomía de una feature: domains/<dominio>/<feature>/... ──
        { type: 'container', pattern: 'src/app/domains/*/*/components/containers', capture: ['domain', 'feature'] },
        { type: 'presenter', pattern: 'src/app/domains/*/*/components/presenters', capture: ['domain', 'feature'] },
        { type: 'store', pattern: 'src/app/domains/*/*/store', capture: ['domain', 'feature'] },
        { type: 'service', pattern: 'src/app/domains/*/*/services', capture: ['domain', 'feature'] },
        { type: 'model', pattern: 'src/app/domains/*/*/models', capture: ['domain', 'feature'] },
        // Funciones puras de la feature: validadores, cálculos, mappers
        { type: 'feature-util', pattern: 'src/app/domains/*/*/utils', capture: ['domain', 'feature'] },

        // ── Dominios simples (sin features todavía): domains/<dominio>/pages... ──
        { type: 'pages', pattern: 'src/app/domains/*/pages', capture: ['domain'] },
        { type: 'components', pattern: 'src/app/domains/*/components', capture: ['domain'] },
        { type: 'data-access', pattern: 'src/app/domains/*/data-access', capture: ['domain'] },
        { type: 'util', pattern: 'src/app/domains/*/util', capture: ['domain'] },

        // ── Archivos de entrada: *.routes.ts e index.ts (API pública) ──
        // De la feature (domains/sales/customers/customers.routes.ts)…
        { type: 'domain-root', pattern: 'src/app/domains/*/*', capture: ['domain', 'feature'] },
        // …y del dominio (domains/sales/sales.routes.ts, domains/sales/index.ts)
        { type: 'domain-root', pattern: 'src/app/domains/*', capture: ['domain'] },
      ],
    },

    rules: {
      // ── RESTRINGIR: todo prohibido por defecto, se permite lo explícito ────
      // (En el curso esta regla aparece como `boundaries/element-types`; en
      //  eslint-plugin-boundaries v6+ se llama `boundaries/dependencies`.)
      'boundaries/dependencies': [
        'error',
        {
          default: 'disallow',
          policies: [
            // ── Features: container / presenter / store / service / model ──
            {
              // Container: conecta el store con el presenter. Puede usar core,
              // shared y la API pública (index.ts) de otros dominios.
              from: is('container'),
              allow: [
                // Un container puede componer otro container hijo de su feature
                // (p. ej. el detalle carga con @defer el de relacionados).
                to('container', SAME_FEATURE),
                to('presenter', SAME_FEATURE),
                to('store', SAME_FEATURE),
                to('model', SAME_FEATURE),
                to('feature-util', SAME_FEATURE),
                to('domain-root'),
                to('shared'),
                ...CORE,
              ],
            },
            {
              // Presenter: solo input()/output(). Nunca store, servicios ni core.
              from: is('presenter'),
              allow: [
                to('presenter', SAME_FEATURE),
                to('model', SAME_FEATURE),
                to('feature-util', SAME_FEATURE),
                to('shared'),
                to('core-api-models'),
              ],
            },
            {
              // Store: estado de la feature (extiende GenericStore de core)
              from: is('store'),
              allow: [
                to('service', SAME_FEATURE),
                to('model', SAME_FEATURE),
                to('feature-util', SAME_FEATURE),
                ...CORE,
              ],
            },
            {
              // Service: cliente HTTP (extiende HttpApiService de core)
              from: is('service'),
              allow: [to('model', SAME_FEATURE), ...CORE],
            },
            {
              from: is('model'),
              allow: [to('model', SAME_FEATURE), ...CORE],
            },
            {
              // Funciones puras: solo modelos de su feature y tipos genéricos de core
              from: is('feature-util'),
              allow: [to('feature-util', SAME_FEATURE), to('model', SAME_FEATURE), to('core-api-models')],
            },

            // ── Dominios simples ──
            {
              from: is('pages'),
              allow: [
                to('components', SAME_DOMAIN),
                to('data-access', SAME_DOMAIN),
                to('util', SAME_DOMAIN),
                to('domain-root'),
                to('shared'),
                ...CORE,
              ],
            },
            {
              from: is('components'),
              allow: [to('components', SAME_DOMAIN), to('util', SAME_DOMAIN), to('shared')],
            },
            {
              from: is('data-access'),
              allow: [to('data-access', SAME_DOMAIN), to('util', SAME_DOMAIN), ...CORE],
            },
            {
              from: is('util'),
              allow: [to('util', SAME_DOMAIN)],
            },

            // ── Archivos de entrada: piezas de su propio dominio + guards/genéricos de core ──
            {
              from: is('domain-root'),
              allow: [
                ...[
                  'container', 'presenter', 'store', 'service', 'model', 'feature-util',
                  'pages', 'components', 'data-access', 'util', 'domain-root',
                ].map((type) => to(type, SAME_DOMAIN)),
                ...CORE,
              ],
            },

            // ── shared y core ──
            {
              // shared no conoce el negocio: solo otras piezas de shared y tipos genéricos
              from: is('shared'),
              allow: [to('shared'), to('core-api-models')],
            },
            { from: is('core-api-models'), allow: [to('core-api-models')] },
            { from: is('core'), allow: [...CORE, to('shared')] },
            {
              // Nadie (salvo la raíz) puede importar core-layout
              from: is('core-layout'),
              allow: [to('core-layout'), ...CORE, to('shared')],
            },
          ],
        },
      ],
    },
  },
]);
