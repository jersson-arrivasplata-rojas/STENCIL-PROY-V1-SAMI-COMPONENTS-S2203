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
   * Stencil 4: un solo build en módulos ES (type="module"), sin la versión ES5.
   * Soporte oficial: Chrome y Edge 79+, Firefox 70+ y Safari 14+ (también iOS).
   * Los navegadores anteriores muestran el HTML base y el <noscript>
   * (ver docs/browser-support.md).
   * Los arreglos de slots se mantienen: los componentes trabajan en light DOM.
   */
  extras: {
    appendChildSlotFix: true,
    cloneNodeFix: true,
    slotChildNodesFix: true,
  },

  testing: {
    // Node 22+ trae localStorage y navigator propios: se apuntan a la ventana simulada
    setupFilesAfterEnv: ['<rootDir>/scripts/test-globals.js'],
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
        // Enlaces antiguos a SAMI Suite: redirige a demo/ejemplos.html (la portada del sitio es index.html)
        { src: 'dashboard.html', dest: 'dashboard.html' },
        // SEO y PWA en la raíz del sitio (sitemap.xml: `npm run seo -- --site https://…` tras el build)
        { src: 'robots.txt', dest: 'robots.txt' },
        // Favicon clásico (16, 32 y 48 px) para navegadores sin favicon SVG: npm run brand
        { src: 'favicon.ico', dest: 'favicon.ico' },
        { src: 'manifest.webmanifest', dest: 'manifest.webmanifest' },
        { src: 'llms.txt', dest: 'llms.txt' },
        // Guías (enlazadas desde llms.txt y el readme)
        { src: '../docs', dest: 'docs' },
        // SAMI Skills para agentes de IA: los ZIP para Claude.ai y las referencias (demo/components-skills.html)
        { src: '../sami-skills', dest: 'sami-skills' },
      ],
      baseUrl: 'http://localhost:8016/',
      prerenderConfig: './prerender.config.ts',
      serviceWorker: null, // disable service workers
    },
  ],
};
