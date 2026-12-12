import { Config } from '@stencil/core';
import { sass } from '@stencil/sass';
import { angularOutputTarget } from '@stencil/angular-output-target';
import { reactOutputTarget } from '@stencil/react-output-target';
import { vueOutputTarget } from '@stencil/vue-output-target';
import nodePolyfills from 'rollup-plugin-node-polyfills';

const PACKAGE = '@jersson-arrivasplata-rojas/sami';

/** Campos de formulario: enlazan su valor con ngModel (Angular) y v-model (Vue). */
const TEXT_FIELDS = ['sami-text-field', 'sami-textarea', 'sami-rich-text', 'sami-password-field'];
const CHOICE_FIELDS = ['sami-select', 'sami-segmented', 'sami-radio-group', 'sami-combobox', 'sami-date-picker', 'sami-chip-group', 'sami-range', 'sami-time-picker', 'sami-color-picker', 'sami-rating', 'sami-list-group', 'sami-number-field', 'sami-time-slots', 'sami-weekly-hours', 'sami-transfer', 'sami-facet', 'sami-category-nav', 'sami-locale-picker', 'sami-quantity-stepper'];
/** Emiten el valor en cada pulsación (samiInput). */
const CODE_FIELDS = ['sami-otp-input'];
const BOOLEAN_FIELDS = ['sami-checkbox', 'sami-switch'];

export const config: Config = {
  namespace: 'sami',
  srcDir: 'src',
  globalStyle: 'src/global/base.scss',
  globalScript: 'src/global/app.ts',

  /*
   * Compatibilidad con navegadores antiguos.
   * Los navegadores modernos cargan el build ES2017 (type="module"); los que no
   * soportan módulos ES (Safari 10, Edge 16–18, Chrome < 61, Firefox < 60…)
   * cargan el build ES5 (nomodule) con los polyfills que necesitan.
   * Stencil 3+ eliminó este build, por eso el proyecto se mantiene en Stencil 2.
   */
  buildEs5: 'prod',
  extras: {
    appendChildSlotFix: true,
    cloneNodeFix: true,
    cssVarsShim: true,
    dynamicImportShim: true,
    safari10: true,
    scriptDataOpts: true,
    shadowDomShim: true,
    slotChildNodesFix: true,
  },

  nodeResolve: {
    browser: true,
    preferBuiltins: true,
  },
  rollupPlugins: {
    after: [nodePolyfills()],
  },
  plugins: [
    sass({
      injectGlobalPaths: ['src/global/variables.scss', 'src/global/mixins.scss'],
    }),
  ],
  outputTargets: [
    {
      type: 'dist',
      esmLoaderPath: '../loader',
    },
    {
      // Un custom element por archivo, para importar solo lo que se usa (tree-shaking)
      type: 'dist-custom-elements',
    },
    {
      type: 'docs-readme',
      dir: 'output',
      strict: true,
    },
    {
      type: 'docs-json',
      file: 'path/to/docs.json',
    },

    /* Wrappers para frameworks: se generan en frameworks/<framework>/ */
    reactOutputTarget({
      componentCorePackage: PACKAGE,
      proxiesFile: 'frameworks/react/src/components.ts',
      includeDefineCustomElements: true,
    }),
    angularOutputTarget({
      componentCorePackage: PACKAGE,
      directivesProxyFile: 'frameworks/angular/src/directives/proxies.ts',
      directivesArrayFile: 'frameworks/angular/src/directives/index.ts',
      valueAccessorConfigs: [
        { elementSelectors: TEXT_FIELDS, event: 'samiInput', targetAttr: 'value', type: 'text' },
        { elementSelectors: CODE_FIELDS, event: 'samiInput', targetAttr: 'value', type: 'text' },
        { elementSelectors: CHOICE_FIELDS, event: 'samiChange', targetAttr: 'value', type: 'select' },
        { elementSelectors: BOOLEAN_FIELDS, event: 'samiChange', targetAttr: 'checked', type: 'boolean' },
      ],
    }),
    vueOutputTarget({
      componentCorePackage: PACKAGE,
      proxiesFile: 'frameworks/vue/src/components.ts',
      componentModels: [
        { elements: TEXT_FIELDS, event: 'samiInput', targetAttr: 'value' },
        { elements: CODE_FIELDS, event: 'samiInput', targetAttr: 'value' },
        { elements: CHOICE_FIELDS, event: 'samiChange', targetAttr: 'value' },
        { elements: BOOLEAN_FIELDS, event: 'samiChange', targetAttr: 'checked' },
      ],
    }),

    {
      type: 'www',
      // Demo del dashboard (src/demo) servida en /demo
      copy: [
        { src: 'demo', dest: 'demo' },
        // SEO y PWA en la raíz del sitio (sitemap.xml: `npm run seo -- --site https://…` tras el build)
        { src: 'robots.txt', dest: 'robots.txt' },
        { src: 'manifest.webmanifest', dest: 'manifest.webmanifest' },
        { src: 'llms.txt', dest: 'llms.txt' },
        // Guías (enlazadas desde llms.txt y el readme)
        { src: '../docs', dest: 'docs' },
      ],
      baseUrl: 'http://localhost:8016/',
      prerenderConfig: './prerender.config.ts',
      serviceWorker: null, // disable service workers
    },
  ],
};
