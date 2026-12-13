/* tslint:disable */
/* auto-generated angular directive proxies */
import { ChangeDetectionStrategy, ChangeDetectorRef, Component, ElementRef, EventEmitter, NgZone } from '@angular/core';

import { ProxyCmp, proxyOutputs } from './angular-component-lib/utils';

import { Components } from '@jersson-arrivasplata-rojas/sami';


@ProxyCmp({
  inputs: ['bordered', 'multiple', 'toggleAll'],
  methods: ['expandAll', 'collapseAll']
})
@Component({
  selector: 'sami-accordion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['bordered', 'multiple', 'toggleAll'],
})
export class SamiAccordion {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiAccordion extends Components.SamiAccordion {}


@ProxyCmp({
  inputs: ['description', 'disabled', 'heading', 'icon', 'level', 'open'],
  methods: ['toggle']
})
@Component({
  selector: 'sami-accordion-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['description', 'disabled', 'heading', 'icon', 'level', 'open'],
})
export class SamiAccordionItem {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiToggle']);
  }
}


export declare interface SamiAccordionItem extends Components.SamiAccordionItem {
  /**
   * Se emite al abrir o cerrar; el detalle es el nuevo estado.
   */
  samiToggle: EventEmitter<CustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['compact', 'description', 'label', 'name', 'src', 'status']
})
@Component({
  selector: 'sami-account-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['compact', 'description', 'label', 'name', 'src', 'status'],
})
export class SamiAccountButton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiAccountButton extends Components.SamiAccountButton {}


@ProxyCmp({
  inputs: ['buttons', 'cancelLabel', 'description', 'heading', 'open'],
  methods: ['present', 'dismiss']
})
@Component({
  selector: 'sami-action-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['buttons', 'cancelLabel', 'description', 'heading', 'open'],
})
export class SamiActionSheet {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSelect', 'samiClose']);
  }
}


import type { ActionSheetResult as ISamiActionSheetActionSheetResult } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiActionSheet extends Components.SamiActionSheet {
  /**
   * Se emite al elegir una acción: `{ value, role, index }`.
   */
  samiSelect: EventEmitter<CustomEvent<ISamiActionSheetActionSheetResult>>;
  /**
   * Se emite al cerrar, con lo elegido o `{ role: 'cancel' }`.
   */
  samiClose: EventEmitter<CustomEvent<ISamiActionSheetActionSheetResult>>;
}


@ProxyCmp({
  inputs: ['dismissible', 'heading', 'icon', 'tone', 'variant']
})
@Component({
  selector: 'sami-alert',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['dismissible', 'heading', 'icon', 'tone', 'variant'],
})
export class SamiAlert {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiDismiss']);
  }
}


export declare interface SamiAlert extends Components.SamiAlert {
  /**
   * Se emite al descartar el aviso.
   */
  samiDismiss: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['autoClose', 'cancelLabel', 'confirmLabel', 'confirmText', 'heading', 'icon', 'loading', 'message', 'open', 'persistent', 'tone'],
  methods: ['show', 'hide']
})
@Component({
  selector: 'sami-alert-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['autoClose', 'cancelLabel', 'confirmLabel', 'confirmText', 'heading', 'icon', 'loading', 'message', 'open', 'persistent', 'tone'],
})
export class SamiAlertDialog {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiConfirm', 'samiCancel', 'samiClose']);
  }
}


export declare interface SamiAlertDialog extends Components.SamiAlertDialog {
  /**
   * Pulsaron el botón principal.
   */
  samiConfirm: EventEmitter<CustomEvent<void>>;
  /**
   * Cancelaron (botón, Esc o fuera).
   */
  samiCancel: EventEmitter<CustomEvent<void>>;
  /**
   * Se cerró, por la razón que sea.
   */
  samiClose: EventEmitter<CustomEvent<{ confirmed: boolean }>>;
}


@ProxyCmp({
  inputs: ['columns', 'heading', 'items', 'limit']
})
@Component({
  selector: 'sami-amenities',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['columns', 'heading', 'items', 'limit'],
})
export class SamiAmenities {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiAmenities extends Components.SamiAmenities {}


@ProxyCmp({
  inputs: ['label', 'segments', 'separator']
})
@Component({
  selector: 'sami-anatomy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['label', 'segments', 'separator'],
})
export class SamiAnatomy {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiAnatomy extends Components.SamiAnatomy {}


@ProxyCmp({
  inputs: ['breakpoint', 'collapsed', 'railTexture', 'storageKey'],
  methods: ['toggleCollapsed', 'toggleSidebar']
})
@Component({
  selector: 'sami-app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['breakpoint', 'collapsed', 'railTexture', 'storageKey'],
})
export class SamiAppShell {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiDrawerToggle', 'samiCollapse']);
  }
}


export declare interface SamiAppShell extends Components.SamiAppShell {
  /**
   * Al abrir o cerrar el panel en móvil.
   */
  samiDrawerToggle: EventEmitter<CustomEvent<{ open: boolean }>>;
  /**
   * Al contraer o expandir el rail.
   */
  samiCollapse: EventEmitter<CustomEvent<{ collapsed: boolean }>>;
}


@ProxyCmp({
  inputs: ['collapsed', 'collapsible', 'drawer', 'footerAvatar', 'footerAvatarSrc', 'footerDescription', 'footerHeading', 'footerIcon', 'footerMenu', 'heading', 'href', 'label', 'logo', 'logoText', 'resizable', 'storageKey', 'subheading', 'variant', 'width', 'workspace', 'workspaceActions', 'workspaces'],
  methods: ['toggle', 'setWidth', 'getWidth']
})
@Component({
  selector: 'sami-app-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['collapsed', 'collapsible', 'drawer', 'footerAvatar', 'footerAvatarSrc', 'footerDescription', 'footerHeading', 'footerIcon', 'footerMenu', 'heading', 'href', 'label', 'logo', 'logoText', 'resizable', 'storageKey', 'subheading', 'variant', 'width', 'workspace', 'workspaceActions', 'workspaces'],
})
export class SamiAppSidebar {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiCollapse', 'samiResize', 'samiWorkspaceChange', 'samiMenuSelect', 'samiSidebarState']);
  }
}


import type { SidebarState as ISamiAppSidebarSidebarState } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiAppSidebar extends Components.SamiAppSidebar {
  /**
   * Al contraer o expandir.
   */
  samiCollapse: EventEmitter<CustomEvent<{ collapsed: boolean }>>;
  /**
   * Al cambiar el ancho.
   */
  samiResize: EventEmitter<CustomEvent<{ width: number }>>;
  /**
   * Al elegir otro espacio de trabajo.
   */
  samiWorkspaceChange: EventEmitter<CustomEvent<{ value: string }>>;
  /**
   * Al elegir una opción de un menú de la barra (también las que llevan `href`).
   */
  samiMenuSelect: EventEmitter<CustomEvent<{ menu: 'workspace' | 'footer'; value?: string; href?: string }>>;
  /**
   * Estado completo (lo escucha `sami-app-shell`).
   */
  samiSidebarState: EventEmitter<CustomEvent<ISamiAppSidebarSidebarState>>;
}


@ProxyCmp({
  inputs: ['label', 'lanes']
})
@Component({
  selector: 'sami-architecture',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['label', 'lanes'],
})
export class SamiArchitecture {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiArchitecture extends Components.SamiArchitecture {}


@ProxyCmp({
  inputs: ['editing', 'gap', 'group', 'label', 'layout', 'minColumn', 'storageKey'],
  methods: ['getOrder', 'setOrder', 'reset', 'move']
})
@Component({
  selector: 'sami-arrange',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['editing', 'gap', 'group', 'label', 'layout', 'minColumn', 'storageKey'],
})
export class SamiArrange {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiEditChange']);
  }
}


import type { ArrangeChange as ISamiArrangeArrangeChange } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiArrange extends Components.SamiArrange {
  /**
   * Al soltar un elemento en otra posición.
   */
  samiChange: EventEmitter<CustomEvent<ISamiArrangeArrangeChange>>;
  /**
   * Al entrar o salir del modo edición; detalle: `editing`.
   */
  samiEditChange: EventEmitter<CustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['brand', 'description', 'heading', 'headingLevel', 'icon', 'tone', 'variant']
})
@Component({
  selector: 'sami-auth-layout',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['brand', 'description', 'heading', 'headingLevel', 'icon', 'tone', 'variant'],
})
export class SamiAuthLayout {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiAuthLayout extends Components.SamiAuthLayout {}


@ProxyCmp({
  inputs: ['decorative', 'name', 'shape', 'size', 'src', 'status']
})
@Component({
  selector: 'sami-avatar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['decorative', 'name', 'shape', 'size', 'src', 'status'],
})
export class SamiAvatar {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiAvatar extends Components.SamiAvatar {}


@ProxyCmp({
  inputs: ['items', 'label', 'max', 'shape', 'size']
})
@Component({
  selector: 'sami-avatar-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['items', 'label', 'max', 'shape', 'size'],
})
export class SamiAvatarGroup {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiAvatarGroup extends Components.SamiAvatarGroup {}


@ProxyCmp({
  inputs: ['dot', 'icon', 'shape', 'size', 'tone', 'variant']
})
@Component({
  selector: 'sami-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['dot', 'icon', 'shape', 'size', 'tone', 'variant'],
})
export class SamiBadge {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiBadge extends Components.SamiBadge {}


@ProxyCmp({
  inputs: ['actionHref', 'actionLabel', 'centered', 'dismissible', 'heading', 'icon', 'message', 'sticky', 'storageKey', 'tone', 'variant'],
  methods: ['show', 'dismiss']
})
@Component({
  selector: 'sami-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['actionHref', 'actionLabel', 'centered', 'dismissible', 'heading', 'icon', 'message', 'sticky', 'storageKey', 'tone', 'variant'],
})
export class SamiBanner {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiAction', 'samiDismiss']);
  }
}


export declare interface SamiBanner extends Components.SamiBanner {
  /**
   * Pulsaron la acción (cuando no hay `action-href`).
   */
  samiAction: EventEmitter<CustomEvent<void>>;
  /**
   * Se cerró con la X.
   */
  samiDismiss: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['continuous', 'facing', 'formats', 'label', 'manual'],
  methods: ['start', 'stop', 'scanImage']
})
@Component({
  selector: 'sami-barcode-scanner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['continuous', 'facing', 'formats', 'label', 'manual'],
})
export class SamiBarcodeScanner {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiScan', 'samiScanError']);
  }
}


import type { ScanResult as ISamiBarcodeScannerScanResult } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiBarcodeScanner extends Components.SamiBarcodeScanner {
  /**
   * Se emite al leer un código.
   */
  samiScan: EventEmitter<CustomEvent<ISamiBarcodeScannerScanResult>>;
  /**
   * Se emite si no se pudo usar la cámara: `{ reason }`.
   */
  samiScanError: EventEmitter<CustomEvent<{ reason: string }>>;
}


@ProxyCmp({
  inputs: ['items', 'label', 'scaleBar', 'size', 'unit']
})
@Component({
  selector: 'sami-blueprint',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['items', 'label', 'scaleBar', 'size', 'unit'],
})
export class SamiBlueprint {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiBlueprint extends Components.SamiBlueprint {}


@ProxyCmp({
  inputs: ['active', 'always', 'items', 'label']
})
@Component({
  selector: 'sami-bottom-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['active', 'always', 'items', 'label'],
})
export class SamiBottomNav {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiNavigate']);
  }
}


import type { BottomNavItem as ISamiBottomNavBottomNavItem } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiBottomNav extends Components.SamiBottomNav {
  /**
   * Al pulsar un destino; detalle: el destino. Cancelable para routers propios.
   */
  samiNavigate: EventEmitter<CustomEvent<ISamiBottomNavBottomNavItem>>;
}


@ProxyCmp({
  inputs: ['description', 'href', 'label', 'layout', 'name']
})
@Component({
  selector: 'sami-brand',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['description', 'href', 'label', 'layout', 'name'],
})
export class SamiBrand {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiBrand extends Components.SamiBrand {}


@ProxyCmp({
  inputs: ['items', 'label', 'maxItems', 'separator']
})
@Component({
  selector: 'sami-breadcrumbs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['items', 'label', 'maxItems', 'separator'],
})
export class SamiBreadcrumbs {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiNavigate']);
  }
}


import type { BreadcrumbItem as ISamiBreadcrumbsBreadcrumbItem } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiBreadcrumbs extends Components.SamiBreadcrumbs {
  /**
   * Se emite al pulsar un enlace (cancelable para usar un router propio).
   */
  samiNavigate: EventEmitter<CustomEvent<{ item: [object Object]; originalEvent: MouseEvent }>>;
}


@ProxyCmp({
  inputs: ['block', 'disabled', 'haspopup', 'href', 'icon', 'iconEnd', 'iconOnly', 'label', 'loading', 'pressed', 'shape', 'size', 'target', 'type', 'variant']
})
@Component({
  selector: 'sami-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['block', 'disabled', 'haspopup', 'href', 'icon', 'iconEnd', 'iconOnly', 'label', 'loading', 'pressed', 'shape', 'size', 'target', 'type', 'variant'],
})
export class SamiButton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiButton extends Components.SamiButton {}


@ProxyCmp({
  inputs: ['detached', 'label', 'orientation']
})
@Component({
  selector: 'sami-button-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['detached', 'label', 'orientation'],
})
export class SamiButtonGroup {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiButtonGroup extends Components.SamiButtonGroup {}


@ProxyCmp({
  inputs: ['heading', 'keyboard', 'label', 'precision', 'shuffle', 'size', 'value'],
  methods: ['clear', 'getValue', 'reshuffle']
})
@Component({
  selector: 'sami-calculator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['heading', 'keyboard', 'label', 'precision', 'shuffle', 'size', 'value'],
})
export class SamiCalculator {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInput', 'samiCalculate']);
  }
}


import type { CalculatorDetail as ISamiCalculatorCalculatorDetail } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiCalculator extends Components.SamiCalculator {
  /**
   * En cada cambio de la expresión (con la vista previa del resultado).
   */
  samiInput: EventEmitter<CustomEvent<ISamiCalculatorCalculatorDetail>>;
  /**
   * Al pulsar «=».
   */
  samiCalculate: EventEmitter<CustomEvent<ISamiCalculatorCalculatorDetail>>;
}


@ProxyCmp({
  inputs: ['editable', 'endHour', 'events', 'firstDayOfWeek', 'label', 'maxPerDay', 'month', 'peek', 'selectable', 'showTimezone', 'showViewToggle', 'slotMinutes', 'startHour', 'view', 'views', 'workDays', 'workHours']
})
@Component({
  selector: 'sami-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['editable', 'endHour', 'events', 'firstDayOfWeek', 'label', 'maxPerDay', 'month', 'peek', 'selectable', 'showTimezone', 'showViewToggle', 'slotMinutes', 'startHour', 'view', 'views', 'workDays', 'workHours'],
})
export class SamiCalendar {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiEventClick', 'samiEventOpen', 'samiDateClick', 'samiRangeSelect', 'samiEventChange', 'samiMonthChange', 'samiViewChange']);
  }
}


import type { CalendarEvent as ISamiCalendarCalendarEvent } from '@jersson-arrivasplata-rojas/sami';
import type { CalendarChange as ISamiCalendarCalendarChange } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiCalendar extends Components.SamiCalendar {
  /**
   * Clic en un evento; detalle: el evento.
   */
  samiEventClick: EventEmitter<CustomEvent<ISamiCalendarCalendarEvent>>;
  /**
   * «Abrir» en la ficha (o doble clic en el evento); detalle: el evento.
   */
  samiEventOpen: EventEmitter<CustomEvent<ISamiCalendarCalendarEvent>>;
  /**
   * Clic en un día o en un hueco de la rejilla; detalle: fecha ISO (con hora en la rejilla).
   */
  samiDateClick: EventEmitter<CustomEvent<string>>;
  /**
   * Intervalo elegido arrastrando; detalle: `{ start, end }` ISO con hora.
   */
  samiRangeSelect: EventEmitter<CustomEvent<{ start: string; end: string }>>;
  /**
   * Evento movido o redimensionado; cancelable para rechazar el cambio (p. ej. conflicto).
   */
  samiEventChange: EventEmitter<CustomEvent<ISamiCalendarCalendarChange>>;
  /**
   * Cambio de mes; detalle: `YYYY-MM`.
   */
  samiMonthChange: EventEmitter<CustomEvent<string>>;
  /**
   * Cambio de vista; detalle: la vista.
   */
  samiViewChange: EventEmitter<CustomEvent<View>>;
}


@ProxyCmp({
})
@Component({
  selector: 'sami-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
})
export class SamiCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiCard extends Components.SamiCard {}


@ProxyCmp({
  inputs: ['author', 'authorEmail', 'authorFontSize', 'backgroundColor', 'backgroundImage', 'box', 'contentSubtitle', 'contentSubtitleFontSize', 'contentTitle', 'contentTitleFontSize', 'directionRight', 'flexDirection', 'identify', 'marginTop', 'paddingLeft', 'paddingRight', 'preview', 'subtitleImage', 'subtitleImageFontSize', 'titleImage', 'titleImageFontSize', 'type']
})
@Component({
  selector: 'sami-card-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['author', 'authorEmail', 'authorFontSize', 'backgroundColor', 'backgroundImage', 'box', 'contentSubtitle', 'contentSubtitleFontSize', 'contentTitle', 'contentTitleFontSize', 'directionRight', 'flexDirection', 'identify', 'marginTop', 'paddingLeft', 'paddingRight', 'preview', 'subtitleImage', 'subtitleImageFontSize', 'titleImage', 'titleImageFontSize', 'type'],
})
export class SamiCardCode {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiCardCode extends Components.SamiCardCode {}


@ProxyCmp({
  inputs: ['url']
})
@Component({
  selector: 'sami-card-image',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['url'],
})
export class SamiCardImage {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiCardImage extends Components.SamiCardImage {}


@ProxyCmp({
  inputs: ['autoplay', 'gap', 'indicators', 'label', 'loop', 'peek', 'perView', 'perViewMobile', 'showArrows', 'showDots'],
  methods: ['goTo']
})
@Component({
  selector: 'sami-carousel',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['autoplay', 'gap', 'indicators', 'label', 'loop', 'peek', 'perView', 'perViewMobile', 'showArrows', 'showDots'],
})
export class SamiCarousel {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiCarousel extends Components.SamiCarousel {
  /**
   * Se emite al cambiar de posición; detalle: índice (desde 0).
   */
  samiChange: EventEmitter<CustomEvent<number>>;
}


@ProxyCmp({
  inputs: ['checkoutLabel', 'currency', 'deliveryFee', 'discount', 'discountLabel', 'editable', 'freeDeliveryFrom', 'heading', 'hideCheckout', 'hideSummary', 'items', 'merchant', 'minOrder', 'promo', 'promoValidate', 'serviceFee']
})
@Component({
  selector: 'sami-cart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['checkoutLabel', 'currency', 'deliveryFee', 'discount', 'discountLabel', 'editable', 'freeDeliveryFrom', 'heading', 'hideCheckout', 'hideSummary', 'items', 'merchant', 'minOrder', 'promo', 'promoValidate', 'serviceFee'],
})
export class SamiCart {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiRemove', 'samiCheckout']);
  }
}


import type { CartItem as ISamiCartCartItem } from '@jersson-arrivasplata-rojas/sami';
import type { CartTotals as ISamiCartCartTotals } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiCart extends Components.SamiCart {
  /**
   * Al cambiar productos o cantidades.
   */
  samiChange: EventEmitter<CustomEvent<{ items: [object Object][]; totals: [object Object] }>>;
  /**
   * Al quitar un producto.
   */
  samiRemove: EventEmitter<CustomEvent<{ item: [object Object] }>>;
  /**
   * Al pulsar el botón de pago.
   */
  samiCheckout: EventEmitter<CustomEvent<{ items: [object Object][]; totals: [object Object] }>>;
}


@ProxyCmp({
  inputs: ['anchor', 'breakpoint', 'columns', 'items', 'label', 'open', 'value', 'variant'],
  methods: ['show', 'hide', 'toggle']
})
@Component({
  selector: 'sami-category-menu',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anchor', 'breakpoint', 'columns', 'items', 'label', 'open', 'value', 'variant'],
})
export class SamiCategoryMenu {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiToggle', 'samiSelect']);
  }
}


import type { CategoryMenuSelect as ISamiCategoryMenuCategoryMenuSelect } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiCategoryMenu extends Components.SamiCategoryMenu {
  /**
   * Se emite al abrir o cerrar; el detalle es el nuevo estado.
   */
  samiToggle: EventEmitter<CustomEvent<boolean>>;
  /**
   * Se emite al elegir un enlace o una categoría sin grupos. Con `preventDefault()` no se navega.
   */
  samiSelect: EventEmitter<CustomEvent<ISamiCategoryMenuCategoryMenuSelect>>;
}


@ProxyCmp({
  inputs: ['deselectable', 'items', 'label', 'minTile', 'value', 'variant']
})
@Component({
  selector: 'sami-category-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['deselectable', 'items', 'label', 'minTile', 'value', 'variant'],
})
export class SamiCategoryNav {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiCategoryNav extends Components.SamiCategoryNav {
  /**
   * Al elegir; detalle: valor (vacío si se deselecciona).
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['compact', 'currency', 'data', 'height', 'horizontal', 'label', 'legend', 'loading', 'max', 'showValues', 'showViewToggle', 'stacked', 'target', 'targetLabel', 'texture', 'type', 'valueFormat', 'view', 'xFormat', 'xLabel', 'yLabel']
})
@Component({
  selector: 'sami-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['compact', 'currency', 'data', 'height', 'horizontal', 'label', 'legend', 'loading', 'max', 'showValues', 'showViewToggle', 'stacked', 'target', 'targetLabel', 'texture', 'type', 'valueFormat', 'view', 'xFormat', 'xLabel', 'yLabel'],
})
export class SamiChart {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiChart extends Components.SamiChart {}


@ProxyCmp({
  inputs: ['avatar', 'composer', 'heading', 'height', 'label', 'me', 'messages', 'placeholder', 'status', 'subheading'],
  methods: ['addMessage', 'setFocus']
})
@Component({
  selector: 'sami-chat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['avatar', 'composer', 'heading', 'height', 'label', 'me', 'messages', 'placeholder', 'status', 'subheading'],
})
export class SamiChat {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSend']);
  }
}


export declare interface SamiChat extends Components.SamiChat {
  /**
   * Envío desde el redactor; detalle: el texto. Cancelable.
   */
  samiSend: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['checked', 'disabled', 'error', 'hideLabel', 'hint', 'indeterminate', 'label', 'name', 'required', 'requiredMessage', 'validation', 'value'],
  methods: ['checkValidity', 'resetValidation', 'setFocus']
})
@Component({
  selector: 'sami-checkbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['checked', 'disabled', 'error', 'hideLabel', 'hint', 'indeterminate', 'label', 'name', 'required', 'requiredMessage', 'validation', 'value'],
})
export class SamiCheckbox {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiCheckbox extends Components.SamiCheckbox {
  /**
   * Se emite al cambiar; el detalle es el nuevo estado.
   */
  samiChange: EventEmitter<CustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['label', 'multiple', 'options', 'showLabel', 'size', 'value']
})
@Component({
  selector: 'sami-chip-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['label', 'multiple', 'options', 'showLabel', 'size', 'value'],
})
export class SamiChipGroup {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiChipGroup extends Components.SamiChipGroup {
  /**
   * Se emite al cambiar: string, o string[] con `multiple`.
   */
  samiChange: EventEmitter<CustomEvent<string | string[]>>;
}


@ProxyCmp({
  inputs: ['error', 'hideLabel', 'hint', 'label', 'max', 'options', 'pattern', 'patternMessage', 'placeholder', 'type', 'value'],
  methods: ['getValues']
})
@Component({
  selector: 'sami-chips-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['error', 'hideLabel', 'hint', 'label', 'max', 'options', 'pattern', 'patternMessage', 'placeholder', 'type', 'value'],
})
export class SamiChipsInput {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiChipsInput extends Components.SamiChipsInput {
  /**
   * Se emite con la lista completa al cambiar.
   */
  samiChange: EventEmitter<CustomEvent<string[]>>;
}


@ProxyCmp({
  inputs: ['at', 'dateStyle', 'hour12', 'label', 'plain', 'seconds', 'show', 'showZone', 'size', 'timezone', 'variant']
})
@Component({
  selector: 'sami-clock',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['at', 'dateStyle', 'hour12', 'label', 'plain', 'seconds', 'show', 'showZone', 'size', 'timezone', 'variant'],
})
export class SamiClock {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiClock extends Components.SamiClock {}


@ProxyCmp({
  inputs: ['disabled', 'inverse', 'label', 'size']
})
@Component({
  selector: 'sami-close-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'inverse', 'label', 'size'],
})
export class SamiCloseButton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiCloseButton extends Components.SamiCloseButton {}


@ProxyCmp({
  inputs: ['code', 'collapsible', 'format', 'heading', 'hideHeading', 'language', 'lineNumbers', 'maxHeight', 'open', 'outputLabel', 'outputOpen', 'runLabel', 'runnable'],
  methods: ['refresh', 'getCode']
})
@Component({
  selector: 'sami-code-snippet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['code', 'collapsible', 'format', 'heading', 'hideHeading', 'language', 'lineNumbers', 'maxHeight', 'open', 'outputLabel', 'outputOpen', 'runLabel', 'runnable'],
})
export class SamiCodeSnippet {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiRun', 'samiCopy']);
  }
}


import type { CodeSource as ISamiCodeSnippetCodeSource } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiCodeSnippet extends Components.SamiCodeSnippet {
  /**
   * Al pulsar «Ejecutar»; detalle: pestaña visible (`label`, `language`, `code`).
   */
  samiRun: EventEmitter<CustomEvent<ISamiCodeSnippetCodeSource>>;
  /**
   * Al copiar; detalle: el código copiado.
   */
  samiCopy: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['direction', 'label', 'labelOpen', 'open'],
  methods: ['toggle', 'show', 'hide']
})
@Component({
  selector: 'sami-collapse',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['direction', 'label', 'labelOpen', 'open'],
})
export class SamiCollapse {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiToggle']);
  }
}


export declare interface SamiCollapse extends Components.SamiCollapse {
  /**
   * Cambio de estado; detalle: abierto.
   */
  samiToggle: EventEmitter<CustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['allowCustom', 'disabled', 'hideLabel', 'hint', 'label', 'name', 'showContrast', 'showInput', 'swatches', 'value']
})
@Component({
  selector: 'sami-color-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['allowCustom', 'disabled', 'hideLabel', 'hint', 'label', 'name', 'showContrast', 'showInput', 'swatches', 'value'],
})
export class SamiColorPicker {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiColorPicker extends Components.SamiColorPicker {
  /**
   * Se emite al cambiar; detalle `#rrggbb`.
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['clearable', 'disabled', 'error', 'hideLabel', 'hint', 'label', 'max', 'multiple', 'name', 'options', 'placeholder', 'required', 'size', 'value']
})
@Component({
  selector: 'sami-combobox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['clearable', 'disabled', 'error', 'hideLabel', 'hint', 'label', 'max', 'multiple', 'name', 'options', 'placeholder', 'required', 'size', 'value'],
})
export class SamiCombobox {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiCombobox extends Components.SamiCombobox {
  /**
   * Se emite al cambiar la selección: string, o string[] con `multiple`.
   */
  samiChange: EventEmitter<CustomEvent<string | string[]>>;
}


@ProxyCmp({
  inputs: ['hotkey', 'items', 'placeholder'],
  methods: ['show', 'hide']
})
@Component({
  selector: 'sami-command-palette',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['hotkey', 'items', 'placeholder'],
})
export class SamiCommandPalette {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSelect']);
  }
}


import type { CommandItem as ISamiCommandPaletteCommandItem } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiCommandPalette extends Components.SamiCommandPalette {
  /**
   * Se emite al elegir un elemento (si no tiene href, gestiona tú la acción).
   */
  samiSelect: EventEmitter<CustomEvent<ISamiCommandPaletteCommandItem>>;
}


@ProxyCmp({
  inputs: ['comments', 'count', 'currentUser', 'heading', 'maxLength', 'readonly', 'sort'],
  methods: ['addComment']
})
@Component({
  selector: 'sami-comments',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['comments', 'count', 'currentUser', 'heading', 'maxLength', 'readonly', 'sort'],
})
export class SamiComments {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiComment', 'samiLike', 'samiEdit', 'samiDelete']);
  }
}


import type { CommentItem as ISamiCommentsCommentItem } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiComments extends Components.SamiComments {
  /**
   * Al publicar un comentario o respuesta.
   */
  samiComment: EventEmitter<CustomEvent<{ comment: [object Object]; parentId?: string }>>;
  /**
   * Al marcar o quitar «me gusta».
   */
  samiLike: EventEmitter<CustomEvent<{ id: string; liked: boolean; likes: number }>>;
  /**
   * Al editar un comentario propio.
   */
  samiEdit: EventEmitter<CustomEvent<{ id: string; text: string }>>;
  /**
   * Al eliminar un comentario propio.
   */
  samiDelete: EventEmitter<CustomEvent<{ id: string }>>;
}


@ProxyCmp({
  inputs: ['afterAlt', 'afterLabel', 'afterSrc', 'beforeAlt', 'beforeLabel', 'beforeSrc', 'hideLabels', 'label', 'ratio', 'value']
})
@Component({
  selector: 'sami-compare-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['afterAlt', 'afterLabel', 'afterSrc', 'beforeAlt', 'beforeLabel', 'beforeSrc', 'hideLabels', 'label', 'ratio', 'value'],
})
export class SamiCompareSlider {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiCompareSlider extends Components.SamiCompareSlider {
  /**
   * Al mover el divisor; detalle: posición 0–100.
   */
  samiChange: EventEmitter<CustomEvent<number>>;
}


@ProxyCmp({
  inputs: ['actionIcon', 'actionLabel', 'address', 'avatar', 'company', 'email', 'hours', 'layout', 'logo', 'maskPhone', 'name', 'phone', 'responseTime', 'role', 'verified', 'whatsapp', 'whatsappMessage']
})
@Component({
  selector: 'sami-contact-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['actionIcon', 'actionLabel', 'address', 'avatar', 'company', 'email', 'hours', 'layout', 'logo', 'maskPhone', 'name', 'phone', 'responseTime', 'role', 'verified', 'whatsapp', 'whatsappMessage'],
})
export class SamiContactCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiReveal', 'samiContact']);
  }
}


export declare interface SamiContactCard extends Components.SamiContactCard {
  /**
   * Al mostrar el teléfono.
   */
  samiReveal: EventEmitter<CustomEvent<{ phone: string }>>;
  /**
   * Al pulsar cualquier canal o la acción principal.
   */
  samiContact: EventEmitter<CustomEvent<{ channel: 'phone' | 'whatsapp' | 'email' | 'action' }>>;
}


@ProxyCmp({
  inputs: ['categories', 'heading', 'message', 'open', 'policyHref', 'storageKey', 'variant'],
  methods: ['getConsent', 'reset']
})
@Component({
  selector: 'sami-cookie-consent',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['categories', 'heading', 'message', 'open', 'policyHref', 'storageKey', 'variant'],
})
export class SamiCookieConsent {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiConsent']);
  }
}


import type { CookieConsentValue as ISamiCookieConsentCookieConsentValue } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiCookieConsent extends Components.SamiCookieConsent {
  /**
   * Al guardar la decisión.
   */
  samiConsent: EventEmitter<CustomEvent<ISamiCookieConsentCookieConsentValue>>;
}


@ProxyCmp({
  inputs: ['copiedLabel', 'feedbackDuration', 'iconOnly', 'label', 'size', 'target', 'text', 'variant']
})
@Component({
  selector: 'sami-copy-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['copiedLabel', 'feedbackDuration', 'iconOnly', 'label', 'size', 'target', 'text', 'variant'],
})
export class SamiCopyButton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiCopy']);
  }
}


export declare interface SamiCopyButton extends Components.SamiCopyButton {
  /**
   * Se emite tras copiar; detalle: el texto copiado.
   */
  samiCopy: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['label', 'size', 'target', 'units']
})
@Component({
  selector: 'sami-countdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['label', 'size', 'target', 'units'],
})
export class SamiCountdown {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiEnd']);
  }
}


export declare interface SamiCountdown extends Components.SamiCountdown {
  /**
   * Al llegar a cero.
   */
  samiEnd: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['actionLabel', 'code', 'description', 'expires', 'heading', 'status', 'tone', 'value', 'valueLabel']
})
@Component({
  selector: 'sami-coupon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['actionLabel', 'code', 'description', 'expires', 'heading', 'status', 'tone', 'value', 'valueLabel'],
})
export class SamiCoupon {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiApply']);
  }
}


export declare interface SamiCoupon extends Components.SamiCoupon {
  /**
   * Al pulsar el botón.
   */
  samiApply: EventEmitter<CustomEvent<{ code?: string }>>;
}


@ProxyCmp({
  inputs: ['badge', 'certificate', 'currency', 'duration', 'heading', 'href', 'image', 'instructor', 'kind', 'layout', 'lessons', 'level', 'oldPrice', 'price', 'progress', 'provider', 'providerLogo', 'rating', 'reviews', 'skills', 'videoDuration']
})
@Component({
  selector: 'sami-course-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['badge', 'certificate', 'currency', 'duration', 'heading', 'href', 'image', 'instructor', 'kind', 'layout', 'lessons', 'level', 'oldPrice', 'price', 'progress', 'provider', 'providerLogo', 'rating', 'reviews', 'skills', 'videoDuration'],
})
export class SamiCourseCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiCourseCard extends Components.SamiCourseCard {}


@ProxyCmp({
  inputs: ['arrow', 'description', 'eyebrow', 'heading', 'href', 'icon', 'image', 'imageAlt', 'level', 'ratio']
})
@Component({
  selector: 'sami-cover-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['arrow', 'description', 'eyebrow', 'heading', 'href', 'icon', 'image', 'imageAlt', 'level', 'ratio'],
})
export class SamiCoverCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiCoverCard extends Components.SamiCoverCard {}


@ProxyCmp({
  inputs: ['actionLabel', 'amount', 'bankBuy', 'bankSell', 'base', 'bonus', 'buy', 'coupon', 'couponValidate', 'direction', 'quote', 'refresh', 'sell', 'updatedAt'],
  methods: ['getDetail']
})
@Component({
  selector: 'sami-currency-converter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['actionLabel', 'amount', 'bankBuy', 'bankSell', 'base', 'bonus', 'buy', 'coupon', 'couponValidate', 'direction', 'quote', 'refresh', 'sell', 'updatedAt'],
})
export class SamiCurrencyConverter {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiSubmit', 'samiRefresh']);
  }
}


import type { ConversionDetail as ISamiCurrencyConverterConversionDetail } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiCurrencyConverter extends Components.SamiCurrencyConverter {
  /**
   * Al cambiar montos u operación.
   */
  samiChange: EventEmitter<CustomEvent<ISamiCurrencyConverterConversionDetail>>;
  /**
   * Al pulsar el botón.
   */
  samiSubmit: EventEmitter<CustomEvent<ISamiCurrencyConverterConversionDetail>>;
  /**
   * Cuando termina la cuenta atrás de `refresh`.
   */
  samiRefresh: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['current', 'expanded', 'heading', 'modules', 'showSummary']
})
@Component({
  selector: 'sami-curriculum',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['current', 'expanded', 'heading', 'modules', 'showSummary'],
})
export class SamiCurriculum {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSelect', 'samiLocked']);
  }
}


import type { Lesson as ISamiCurriculumLesson } from '@jersson-arrivasplata-rojas/sami';
import type { CurriculumModule as ISamiCurriculumCurriculumModule } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiCurriculum extends Components.SamiCurriculum {
  /**
   * Al elegir una clase disponible.
   */
  samiSelect: EventEmitter<CustomEvent<{ lesson: [object Object]; module: [object Object] }>>;
  /**
   * Al pulsar una clase bloqueada.
   */
  samiLocked: EventEmitter<CustomEvent<{ lesson: [object Object]; module: [object Object] }>>;
}


@ProxyCmp({
  inputs: ['bordered', 'caption', 'columnToggle', 'columns', 'currency', 'density', 'emptyDescription', 'emptyHeading', 'hasMore', 'infinite', 'loading', 'pageSize', 'persistKey', 'resizable', 'rowClickable', 'rowKey', 'rows', 'searchPlaceholder', 'searchable', 'selectable', 'selected', 'striped'],
  methods: ['getExportData']
})
@Component({
  selector: 'sami-data-table',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['bordered', 'caption', 'columnToggle', 'columns', 'currency', 'density', 'emptyDescription', 'emptyHeading', 'hasMore', 'infinite', 'loading', 'pageSize', 'persistKey', 'resizable', 'rowClickable', 'rowKey', 'rows', 'searchPlaceholder', 'searchable', 'selectable', 'selected', 'striped'],
})
export class SamiDataTable {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiRowClick', 'samiSort', 'samiSelectionChange', 'samiColumnResize', 'samiColumnsChange', 'samiCellEdit', 'samiLoadMore']);
  }
}


import type { DataTableRow as ISamiDataTableDataTableRow } from '@jersson-arrivasplata-rojas/sami';
import type { DataTableCellEdit as ISamiDataTableDataTableCellEdit } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiDataTable extends Components.SamiDataTable {
  /**
   * Clic o Enter sobre una fila.
   */
  samiRowClick: EventEmitter<CustomEvent<ISamiDataTableDataTableRow>>;
  /**
   * Cambio de orden.
   */
  samiSort: EventEmitter<CustomEvent<{ key: string; direction: 'asc' | 'desc' }>>;
  /**
   * Cambio de selección (con `selectable`); detalle: claves seleccionadas.
   */
  samiSelectionChange: EventEmitter<CustomEvent<Array<string | number>>>;
  /**
   * Se cambió el ancho de una columna.
   */
  samiColumnResize: EventEmitter<CustomEvent<{ key: string; width: number }>>;
  /**
   * Cambió el conjunto de columnas ocultas (con `column-toggle`); detalle: claves ocultas.
   */
  samiColumnsChange: EventEmitter<CustomEvent<string[]>>;
  /**
   * Se guardó una celda editable; detalle: fila, columna, valor nuevo y anterior.
   */
  samiCellEdit: EventEmitter<CustomEvent<ISamiDataTableDataTableCellEdit>>;
  /**
   * Con `infinite` y `has-more`: se mostraron todas las filas cargadas; añade más a `rows`.
   */
  samiLoadMore: EventEmitter<CustomEvent<{ loaded: number }>>;
}


@ProxyCmp({
  inputs: ['disabled', 'error', 'firstDayOfWeek', 'hideLabel', 'hint', 'label', 'max', 'min', 'name', 'placeholder', 'range', 'required', 'size', 'type', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'sami-date-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'error', 'firstDayOfWeek', 'hideLabel', 'hint', 'label', 'max', 'min', 'name', 'placeholder', 'range', 'required', 'size', 'type', 'value'],
})
export class SamiDatePicker {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiDatePicker extends Components.SamiDatePicker {
  /**
   * Se emite al elegir; el detalle es el valor ISO (o `inicio/fin`).
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['disabled', 'hint', 'label', 'maxYear', 'minYear', 'minuteStep', 'name', 'placeholder', 'type', 'value'],
  methods: ['open', 'close']
})
@Component({
  selector: 'sami-datetime-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'hint', 'label', 'maxYear', 'minYear', 'minuteStep', 'name', 'placeholder', 'type', 'value'],
})
export class SamiDatetimeButton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiDatetimeButton extends Components.SamiDatetimeButton {
  /**
   * Se emite al confirmar con «Listo»: el valor ISO.
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['align', 'label', 'orientation', 'spacing']
})
@Component({
  selector: 'sami-divider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['align', 'label', 'orientation', 'spacing'],
})
export class SamiDivider {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiDivider extends Components.SamiDivider {}


@ProxyCmp({
  inputs: ['description', 'heading', 'open', 'persistent', 'side', 'size'],
  methods: ['show', 'close']
})
@Component({
  selector: 'sami-drawer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['description', 'heading', 'open', 'persistent', 'side', 'size'],
})
export class SamiDrawer {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiOpen', 'samiClose']);
  }
}


export declare interface SamiDrawer extends Components.SamiDrawer {
  /**
   * Se emite al abrir.
   */
  samiOpen: EventEmitter<CustomEvent<void>>;
  /**
   * Se emite al cerrar.
   */
  samiClose: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['border', 'data', 'right', 'text', 'width']
})
@Component({
  selector: 'sami-dropdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['border', 'data', 'right', 'text', 'width'],
})
export class SamiDropdown {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiDropdown extends Components.SamiDropdown {}


@ProxyCmp({
  inputs: ['description', 'heading', 'icon', 'size']
})
@Component({
  selector: 'sami-empty-state',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['description', 'heading', 'icon', 'size'],
})
export class SamiEmptyState {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiEmptyState extends Components.SamiEmptyState {}


@ProxyCmp({
  inputs: ['category', 'city', 'currency', 'date', 'heading', 'href', 'image', 'layout', 'moreDates', 'priceFrom', 'status', 'venue']
})
@Component({
  selector: 'sami-event-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['category', 'city', 'currency', 'date', 'heading', 'href', 'image', 'layout', 'moreDates', 'priceFrom', 'status', 'venue'],
})
export class SamiEventCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiEventCard extends Components.SamiEventCard {}


@ProxyCmp({
  inputs: ['defaultDuration', 'people', 'step', 'timeZones', 'value'],
  methods: ['validate', 'getValue', 'submit', 'reset']
})
@Component({
  selector: 'sami-event-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['defaultDuration', 'people', 'step', 'timeZones', 'value'],
})
export class SamiEventForm {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSubmit']);
  }
}


import type { CalendarEvent as ISamiEventFormCalendarEvent } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiEventForm extends Components.SamiEventForm {
  /**
   * Se emite al enviar un formulario válido, con el evento listo para `sami-calendar`.
   */
  samiSubmit: EventEmitter<CustomEvent<ISamiEventFormCalendarEvent>>;
}


@ProxyCmp({
  inputs: ['columns', 'currency', 'description', 'disabled', 'filename', 'formats', 'heading', 'iconOnly', 'label', 'rows', 'separator', 'size', 'target', 'totals', 'variant'],
  methods: ['exportAs']
})
@Component({
  selector: 'sami-export-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['columns', 'currency', 'description', 'disabled', 'filename', 'formats', 'heading', 'iconOnly', 'label', 'rows', 'separator', 'size', 'target', 'totals', 'variant'],
})
export class SamiExportButton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiExport', 'samiExported']);
  }
}


import type { ExportRequest as ISamiExportButtonExportRequest } from '@jersson-arrivasplata-rojas/sami';
import type { ExportFormat as ISamiExportButtonExportFormat } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiExportButton extends Components.SamiExportButton {
  /**
   * Antes de generar el archivo. Cancelable: con `preventDefault()` no se descarga nada.
   */
  samiExport: EventEmitter<CustomEvent<ISamiExportButtonExportRequest>>;
  /**
   * Archivo generado y descargado.
   */
  samiExported: EventEmitter<CustomEvent<{ format: ISamiExportButtonExportFormat; filename: string; size: number; rows: number }>>;
}


@ProxyCmp({
  inputs: ['actions', 'description', 'extended', 'external', 'heading', 'href', 'icon', 'kind', 'label', 'position', 'threshold', 'tone']
})
@Component({
  selector: 'sami-fab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['actions', 'description', 'extended', 'external', 'heading', 'href', 'icon', 'kind', 'label', 'position', 'threshold', 'tone'],
})
export class SamiFab {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiFab extends Components.SamiFab {}


@ProxyCmp({
  inputs: ['collapsed', 'collapsible', 'heading', 'hideCounts', 'icon', 'limit', 'multiple', 'options', 'value'],
  methods: ['clear']
})
@Component({
  selector: 'sami-facet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['collapsed', 'collapsible', 'heading', 'hideCounts', 'icon', 'limit', 'multiple', 'options', 'value'],
})
export class SamiFacet {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiFacet extends Components.SamiFacet {
  /**
   * Al cambiar; detalle: valores elegidos.
   */
  samiChange: EventEmitter<CustomEvent<string[]>>;
}


@ProxyCmp({
  inputs: ['columns', 'items', 'label', 'variant']
})
@Component({
  selector: 'sami-facts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['columns', 'items', 'label', 'variant'],
})
export class SamiFacts {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiFacts extends Components.SamiFacts {}


@ProxyCmp({
  inputs: ['disabled', 'label', 'overlay', 'pressed', 'showLabel', 'size']
})
@Component({
  selector: 'sami-favorite-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'label', 'overlay', 'pressed', 'showLabel', 'size'],
})
export class SamiFavoriteButton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiFavoriteButton extends Components.SamiFavoriteButton {
  /**
   * Al cambiar; detalle: marcado.
   */
  samiChange: EventEmitter<CustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['badge', 'description', 'heading', 'href', 'icon', 'image', 'items', 'level', 'linkLabel', 'number', 'variant']
})
@Component({
  selector: 'sami-feature-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['badge', 'description', 'heading', 'href', 'icon', 'image', 'items', 'level', 'linkLabel', 'number', 'variant'],
})
export class SamiFeatureCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiFeatureCard extends Components.SamiFeatureCard {}


@ProxyCmp({
  inputs: ['issueUrl', 'kind', 'kinds', 'submitLabel', 'topics'],
  methods: ['validate', 'getValue', 'submit', 'reset']
})
@Component({
  selector: 'sami-feedback-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['issueUrl', 'kind', 'kinds', 'submitLabel', 'topics'],
})
export class SamiFeedbackForm {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSubmit']);
  }
}


import type { FeedbackRequest as ISamiFeedbackFormFeedbackRequest } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiFeedbackForm extends Components.SamiFeedbackForm {
  /**
   * Al enviar sin errores. Cancelable: `preventDefault()` para no abrir `issue-url` y enviarla tú.
   */
  samiSubmit: EventEmitter<CustomEvent<ISamiFeedbackFormFeedbackRequest>>;
}


@ProxyCmp({
  inputs: ['accept', 'autoConvert', 'description', 'heading', 'maxFiles', 'maxSizeMb', 'merge', 'pageSize', 'quality', 'target'],
  methods: ['addFiles', 'convertAll', 'getResults', 'clear']
})
@Component({
  selector: 'sami-file-converter',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['accept', 'autoConvert', 'description', 'heading', 'maxFiles', 'maxSizeMb', 'merge', 'pageSize', 'quality', 'target'],
})
export class SamiFileConverter {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiConvert', 'samiError']);
  }
}


import type { ConvertResult as ISamiFileConverterConvertResult } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiFileConverter extends Components.SamiFileConverter {
  /**
   * Al terminar una tanda; el detalle tiene cada archivo y sus resultados.
   */
  samiConvert: EventEmitter<CustomEvent<{ items: Array<{ name: string; to: string; results: ISamiFileConverterConvertResult[] }> }>>;
  /**
   * Cuando un archivo no se puede convertir.
   */
  samiError: EventEmitter<CustomEvent<{ name: string; code: string; message: string }>>;
}


@ProxyCmp({
  inputs: ['accept', 'disabled', 'error', 'hint', 'label', 'maxFiles', 'maxSizeMb', 'multiple', 'name'],
  methods: ['getFiles', 'clear']
})
@Component({
  selector: 'sami-file-upload',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['accept', 'disabled', 'error', 'hint', 'label', 'maxFiles', 'maxSizeMb', 'multiple', 'name'],
})
export class SamiFileUpload {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiFileUpload extends Components.SamiFileUpload {
  /**
   * Se emite al cambiar la lista; el detalle son los archivos aceptados.
   */
  samiChange: EventEmitter<CustomEvent<File[]>>;
}


@ProxyCmp({
  inputs: ['actions', 'active', 'align', 'applyLabel', 'count', 'icon', 'label', 'open', 'panelWidth', 'summary', 'toggle'],
  methods: ['show', 'hide']
})
@Component({
  selector: 'sami-filter-pill',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['actions', 'active', 'align', 'applyLabel', 'count', 'icon', 'label', 'open', 'panelWidth', 'summary', 'toggle'],
})
export class SamiFilterPill {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiOpen', 'samiClose', 'samiApply', 'samiClear', 'samiToggle']);
  }
}


export declare interface SamiFilterPill extends Components.SamiFilterPill {
  /**
   * Abierto o cerrado.
   */
  samiOpen: EventEmitter<CustomEvent<void>>;

  samiClose: EventEmitter<CustomEvent<void>>;
  /**
   * «Aplicar» (y cierra).
   */
  samiApply: EventEmitter<CustomEvent<void>>;
  /**
   * «Borrar».
   */
  samiClear: EventEmitter<CustomEvent<void>>;
  /**
   * Cambió `active` en modo `toggle`; detalle: activo.
   */
  samiToggle: EventEmitter<CustomEvent<boolean>>;
}


@ProxyCmp({
})
@Component({
  selector: 'sami-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
})
export class SamiFooter {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiFooter extends Components.SamiFooter {}


@ProxyCmp({
  inputs: ['validation'],
  methods: ['validate', 'resetValidation', 'getValues']
})
@Component({
  selector: 'sami-form',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['validation'],
})
export class SamiForm {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSubmit', 'samiInvalid']);
  }
}


import type { FormSubmitDetail as ISamiFormFormSubmitDetail } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiForm extends Components.SamiForm {
  /**
   * Al enviar: si es válido y los valores por `name`.
   */
  samiSubmit: EventEmitter<CustomEvent<ISamiFormFormSubmitDetail>>;
  /**
   * Al enviar con errores: cuántos campos no son válidos.
   */
  samiInvalid: EventEmitter<CustomEvent<{ count: number }>>;
}


@ProxyCmp({
  inputs: ['align', 'padding', 'type']
})
@Component({
  selector: 'sami-grid',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['align', 'padding', 'type'],
})
export class SamiGrid {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiGrid extends Components.SamiGrid {}


@ProxyCmp({
  inputs: ['excludeFromTotal', 'label', 'maxTotal', 'note', 'rows', 'value'],
  methods: ['getSummary']
})
@Component({
  selector: 'sami-guest-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['excludeFromTotal', 'label', 'maxTotal', 'note', 'rows', 'value'],
})
export class SamiGuestPicker {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


import type { GuestValue as ISamiGuestPickerGuestValue } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiGuestPicker extends Components.SamiGuestPicker {
  /**
   * Al cambiar; detalle: valor y resumen.
   */
  samiChange: EventEmitter<CustomEvent<{ value: [object Object]; summary: string }>>;
}


@ProxyCmp({
  inputs: ['align', 'desktop', 'display', 'position']
})
@Component({
  selector: 'sami-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['align', 'desktop', 'display', 'position'],
})
export class SamiHeader {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiHeader extends Components.SamiHeader {}


@ProxyCmp({
  inputs: ['position']
})
@Component({
  selector: 'sami-header-mobile',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['position'],
})
export class SamiHeaderMobile {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiHeaderMobile extends Components.SamiHeaderMobile {}


@ProxyCmp({
  inputs: ['description', 'eyebrow', 'heading', 'image', 'imageAlt', 'layout', 'level', 'stats']
})
@Component({
  selector: 'sami-hero',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['description', 'eyebrow', 'heading', 'image', 'imageAlt', 'layout', 'level', 'stats'],
})
export class SamiHero {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiHero extends Components.SamiHero {}


@ProxyCmp({
  inputs: ['background', 'borderStyle', 'borderWidth', 'color', 'decoration', 'hyperlinkType', 'onlyDesktop', 'position']
})
@Component({
  selector: 'sami-hyperlink',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['background', 'borderStyle', 'borderWidth', 'color', 'decoration', 'hyperlinkType', 'onlyDesktop', 'position'],
})
export class SamiHyperlink {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiHyperlink extends Components.SamiHyperlink {}


@ProxyCmp({
  inputs: ['filled', 'label', 'name', 'size', 'strokeWidth']
})
@Component({
  selector: 'sami-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['filled', 'label', 'name', 'size', 'strokeWidth'],
})
export class SamiIcon {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiIcon extends Components.SamiIcon {}


@ProxyCmp({
  inputs: ['alt', 'aspect', 'aspects', 'height', 'minSize', 'outputType', 'outputWidth', 'quality', 'src', 'toolbar'],
  methods: ['rotate', 'flip', 'reset', 'getCropArea', 'getCanvas', 'toBlob', 'toDataURL']
})
@Component({
  selector: 'sami-image-cropper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['alt', 'aspect', 'aspects', 'height', 'minSize', 'outputType', 'outputWidth', 'quality', 'src', 'toolbar'],
})
export class SamiImageCropper {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiLoad']);
  }
}


import type { CropArea as ISamiImageCropperCropArea } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiImageCropper extends Components.SamiImageCropper {
  /**
   * Al soltar el marco, girar o cambiar la proporción.
   */
  samiChange: EventEmitter<CustomEvent<ISamiImageCropperCropArea>>;
  /**
   * Imagen cargada.
   */
  samiLoad: EventEmitter<CustomEvent<{ width: number; height: number }>>;
}


@ProxyCmp({
  inputs: ['alt', 'images', 'index', 'label', 'ratio', 'src', 'thumbs', 'zoom', 'zoomSrc'],
  methods: ['show', 'close', 'setZoom']
})
@Component({
  selector: 'sami-image-zoom',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['alt', 'images', 'index', 'label', 'ratio', 'src', 'thumbs', 'zoom', 'zoomSrc'],
})
export class SamiImageZoom {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiOpen', 'samiClose']);
  }
}


export declare interface SamiImageZoom extends Components.SamiImageZoom {
  /**
   * Cambio de imagen; detalle: índice.
   */
  samiChange: EventEmitter<CustomEvent<number>>;
  /**
   * Visor abierto.
   */
  samiOpen: EventEmitter<CustomEvent<number>>;
  /**
   * Visor cerrado.
   */
  samiClose: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['alt', 'display', 'filterInvert', 'height', 'margin', 'objectFit', 'opacity', 'src', 'width']
})
@Component({
  selector: 'sami-img',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['alt', 'display', 'filterInvert', 'height', 'margin', 'objectFit', 'opacity', 'src', 'width'],
})
export class SamiImg {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiImg extends Components.SamiImg {}


@ProxyCmp({
  inputs: ['disabled', 'endText', 'loadingText', 'threshold'],
  methods: ['complete', 'loadMore']
})
@Component({
  selector: 'sami-infinite-scroll',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'endText', 'loadingText', 'threshold'],
})
export class SamiInfiniteScroll {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInfinite']);
  }
}


import type { InfiniteDetail as ISamiInfiniteScrollInfiniteDetail } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiInfiniteScroll extends Components.SamiInfiniteScroll {
  /**
   * Se emite al acercarse al final. Llama a `detail.complete()` cuando la página nueva esté añadida.
   */
  samiInfinite: EventEmitter<CustomEvent<ISamiInfiniteScrollInfiniteDetail>>;
}


@ProxyCmp({
  inputs: ['align', 'inputType', 'type']
})
@Component({
  selector: 'sami-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['align', 'inputType', 'type'],
})
export class SamiInput {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiInput extends Components.SamiInput {}


@ProxyCmp({
  inputs: ['description', 'heading', 'icon', 'position', 'preview', 'snoozeDays', 'storageKey'],
  methods: ['install', 'dismiss']
})
@Component({
  selector: 'sami-install-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['description', 'heading', 'icon', 'position', 'preview', 'snoozeDays', 'storageKey'],
})
export class SamiInstallBanner {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInstall', 'samiDismiss']);
  }
}


export declare interface SamiInstallBanner extends Components.SamiInstallBanner {
  /**
   * Resultado de instalar: `{ outcome: 'accepted' | 'dismissed' | 'ios' }`.
   */
  samiInstall: EventEmitter<CustomEvent<{ outcome: string }>>;
  /**
   * Se emite al cerrar el banner.
   */
  samiDismiss: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['currency', 'currencyName', 'customer', 'documentTitle', 'dueDate', 'format', 'hash', 'issueDate', 'issuer', 'items', 'legend', 'locale', 'netPrices', 'notes', 'number', 'paymentTerms', 'pricesIncludeTax', 'qrValue', 'status', 'taxLabel', 'taxRate', 'thanks'],
  methods: ['getTotals']
})
@Component({
  selector: 'sami-invoice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['currency', 'currencyName', 'customer', 'documentTitle', 'dueDate', 'format', 'hash', 'issueDate', 'issuer', 'items', 'legend', 'locale', 'netPrices', 'notes', 'number', 'paymentTerms', 'pricesIncludeTax', 'qrValue', 'status', 'taxLabel', 'taxRate', 'thanks'],
})
export class SamiInvoice {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiInvoice extends Components.SamiInvoice {}


@ProxyCmp({
  inputs: ['disabled', 'endActions', 'startActions'],
  methods: ['open', 'close']
})
@Component({
  selector: 'sami-item-sliding',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'endActions', 'startActions'],
})
export class SamiItemSliding {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiAction', 'samiOpenChange']);
  }
}


import type { SlidingSide as ISamiItemSlidingSlidingSide } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiItemSliding extends Components.SamiItemSliding {
  /**
   * Se emite al usar una acción: `{ value, side }`. El elemento se cierra solo.
   */
  samiAction: EventEmitter<CustomEvent<{ value: string; side: [object Object] }>>;
  /**
   * Se emite al abrir (`side`) o cerrar (`side: null`).
   */
  samiOpenChange: EventEmitter<CustomEvent<{ side: [object Object] | null }>>;
}


@ProxyCmp({
  inputs: ['dates', 'days', 'editable', 'emptyText', 'heading', 'hideStats', 'layout']
})
@Component({
  selector: 'sami-itinerary',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['dates', 'days', 'editable', 'emptyText', 'heading', 'hideStats', 'layout'],
})
export class SamiItinerary {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiAdd', 'samiItemAction', 'samiEdit']);
  }
}


import type { ItineraryAction as ISamiItineraryItineraryAction } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiItinerary extends Components.SamiItinerary {
  /**
   * «Agregar actividad»; detalle: índice del día.
   */
  samiAdd: EventEmitter<CustomEvent<{ day: number }>>;
  /**
   * Acción del menú de una actividad.
   */
  samiItemAction: EventEmitter<CustomEvent<ISamiItineraryItineraryAction>>;
  /**
   * Botón de editar el viaje (lápiz).
   */
  samiEdit: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['addable', 'cards', 'columns', 'currency', 'label', 'pressDelay', 'valueFormat']
})
@Component({
  selector: 'sami-kanban',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['addable', 'cards', 'columns', 'currency', 'label', 'pressDelay', 'valueFormat'],
})
export class SamiKanban {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiCardMove', 'samiCardClick', 'samiAddCard']);
  }
}


import type { KanbanMove as ISamiKanbanKanbanMove } from '@jersson-arrivasplata-rojas/sami';
import type { KanbanCard as ISamiKanbanKanbanCard } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiKanban extends Components.SamiKanban {
  /**
   * Se emite al mover una tarjeta.
   */
  samiCardMove: EventEmitter<CustomEvent<ISamiKanbanKanbanMove>>;
  /**
   * Clic o Enter en una tarjeta; detalle: la tarjeta.
   */
  samiCardClick: EventEmitter<CustomEvent<ISamiKanbanKanbanCard>>;
  /**
   * Clic en «Añadir tarjeta»; detalle: id de la columna.
   */
  samiAddCard: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['shortcut']
})
@Component({
  selector: 'sami-kbd',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['shortcut'],
})
export class SamiKbd {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiKbd extends Components.SamiKbd {}


@ProxyCmp({
  inputs: ['apply', 'languages', 'reload', 'showName', 'storageKey', 'value']
})
@Component({
  selector: 'sami-language-switcher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['apply', 'languages', 'reload', 'showName', 'storageKey', 'value'],
})
export class SamiLanguageSwitcher {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiLanguageSwitcher extends Components.SamiLanguageSwitcher {
  /**
   * Al elegir un idioma.
   */
  samiChange: EventEmitter<CustomEvent<{ value: string }>>;
}


@ProxyCmp({
  inputs: ['captions', 'columns', 'images', 'label', 'layout', 'max', 'ratio', 'viewerOnly'],
  methods: ['show', 'close']
})
@Component({
  selector: 'sami-lightbox',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['captions', 'columns', 'images', 'label', 'layout', 'max', 'ratio', 'viewerOnly'],
})
export class SamiLightbox {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiClose']);
  }
}


export declare interface SamiLightbox extends Components.SamiLightbox {
  /**
   * Se emite al cambiar de imagen o abrir; detalle: índice.
   */
  samiChange: EventEmitter<CustomEvent<number>>;
  /**
   * Se emite al cerrar.
   */
  samiClose: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['filterInvert', 'listStyle', 'opacity', 'type']
})
@Component({
  selector: 'sami-list',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['filterInvert', 'listStyle', 'opacity', 'type'],
})
export class SamiList {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiList extends Components.SamiList {}


@ProxyCmp({
  inputs: ['dense', 'flush', 'items', 'label', 'mode', 'name', 'numbered', 'showLabel', 'value']
})
@Component({
  selector: 'sami-list-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['dense', 'flush', 'items', 'label', 'mode', 'name', 'numbered', 'showLabel', 'value'],
})
export class SamiListGroup {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSelect', 'samiChange']);
  }
}


import type { ListGroupItem as ISamiListGroupListGroupItem } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiListGroup extends Components.SamiListGroup {
  /**
   * Fila pulsada en modo `action`; detalle: el elemento.
   */
  samiSelect: EventEmitter<CustomEvent<ISamiListGroupListGroupItem>>;
  /**
   * Cambio de selección en `single`/`multiple`; detalle: id o lista de ids.
   */
  samiChange: EventEmitter<CustomEvent<string | string[]>>;
}


@ProxyCmp({
  inputs: ['type']
})
@Component({
  selector: 'sami-list-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['type'],
})
export class SamiListItem {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiListItem extends Components.SamiListItem {}


@ProxyCmp({
  inputs: ['badge', 'badgeIcon', 'badgeTone', 'currency', 'description', 'eyebrow', 'eyebrowIcon', 'favorite', 'heading', 'hideFavorite', 'href', 'imageTag', 'images', 'layout', 'location', 'meta', 'oldPrice', 'placeholderIcon', 'price', 'priceFrom', 'priceNote', 'priceText', 'priceUnit', 'rating', 'ratio', 'reviews', 'tags', 'unavailable']
})
@Component({
  selector: 'sami-listing-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['badge', 'badgeIcon', 'badgeTone', 'currency', 'description', 'eyebrow', 'eyebrowIcon', 'favorite', 'heading', 'hideFavorite', 'href', 'imageTag', 'images', 'layout', 'location', 'meta', 'oldPrice', 'placeholderIcon', 'price', 'priceFrom', 'priceNote', 'priceText', 'priceUnit', 'rating', 'ratio', 'reviews', 'tags', 'unavailable'],
})
export class SamiListingCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiFavorite', 'samiSlide']);
  }
}


export declare interface SamiListingCard extends Components.SamiListingCard {
  /**
   * Favorito marcado o desmarcado; detalle: marcado.
   */
  samiFavorite: EventEmitter<CustomEvent<boolean>>;
  /**
   * Cambió la foto visible; detalle: índice.
   */
  samiSlide: EventEmitter<CustomEvent<number>>;
}


@ProxyCmp({
  inputs: ['type'],
  methods: ['show', 'close']
})
@Component({
  selector: 'sami-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['type'],
})
export class SamiLoader {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiLoader extends Components.SamiLoader {}


@ProxyCmp({
  inputs: ['duration', 'message', 'open'],
  methods: ['present', 'dismiss']
})
@Component({
  selector: 'sami-loading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['duration', 'message', 'open'],
})
export class SamiLoading {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiClose']);
  }
}


export declare interface SamiLoading extends Components.SamiLoading {
  /**
   * Se emite al cerrarse.
   */
  samiClose: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['currencies', 'currency', 'disclaimer', 'downMax', 'downMin', 'downPayment', 'heading', 'insurance', 'insuranceRate', 'price', 'rate', 'years', 'yearsMax', 'yearsMin'],
  methods: ['getResult']
})
@Component({
  selector: 'sami-loan-calculator',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['currencies', 'currency', 'disclaimer', 'downMax', 'downMin', 'downPayment', 'heading', 'insurance', 'insuranceRate', 'price', 'rate', 'years', 'yearsMax', 'yearsMin'],
})
export class SamiLoanCalculator {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


import type { LoanResult as ISamiLoanCalculatorLoanResult } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiLoanCalculator extends Components.SamiLoanCalculator {
  /**
   * Al cambiar cualquier dato; detalle: el resultado.
   */
  samiChange: EventEmitter<CustomEvent<ISamiLoanCalculatorLoanResult>>;
}


@ProxyCmp({
  inputs: ['align', 'compact', 'countries', 'currencies', 'languages', 'open', 'value']
})
@Component({
  selector: 'sami-locale-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['align', 'compact', 'countries', 'currencies', 'languages', 'open', 'value'],
})
export class SamiLocalePicker {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


import type { LocaleValue as ISamiLocalePickerLocaleValue } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiLocalePicker extends Components.SamiLocalePicker {
  /**
   * Al cambiar cualquiera de los tres.
   */
  samiChange: EventEmitter<CustomEvent<ISamiLocalePickerLocaleValue>>;
}


@ProxyCmp({
  inputs: ['width', 'wordBreak']
})
@Component({
  selector: 'sami-main',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['width', 'wordBreak'],
})
export class SamiMain {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiMain extends Components.SamiMain {}


@ProxyCmp({
  inputs: ['attribution', 'attributionHref', 'center', 'darkTiles', 'expandable', 'fitMarkers', 'geocoder', 'height', 'interactive', 'label', 'labels', 'locate', 'mapStyle', 'markers', 'maxZoom', 'minZoom', 'pinMode', 'popup', 'route', 'routeMode', 'routeSpeed', 'routeTone', 'selected', 'shapes', 'showCoords', 'showScale', 'tileUrl', 'zoom'],
  methods: ['toggleExpand', 'zoomIn', 'zoomOut', 'flyTo', 'fitToMarkers', 'getRoute', 'clearRoute', 'undoRoute']
})
@Component({
  selector: 'sami-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['attribution', 'attributionHref', 'center', 'darkTiles', 'expandable', 'fitMarkers', 'geocoder', 'height', 'interactive', 'label', 'labels', 'locate', 'mapStyle', 'markers', 'maxZoom', 'minZoom', 'pinMode', 'popup', 'route', 'routeMode', 'routeSpeed', 'routeTone', 'selected', 'shapes', 'showCoords', 'showScale', 'tileUrl', 'zoom'],
})
export class SamiMap {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiMarkerClick', 'samiMove', 'samiMapClick', 'samiMarkerMove', 'samiShapeClick', 'samiMarkerDrag', 'samiRouteChange', 'samiExpand']);
  }
}


import type { MapMarker as ISamiMapMapMarker } from '@jersson-arrivasplata-rojas/sami';
import type { MapShape as ISamiMapMapShape } from '@jersson-arrivasplata-rojas/sami';
import type { MapRoute as ISamiMapMapRoute } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiMap extends Components.SamiMap {
  /**
   * Clic o Intro en un marcador; detalle: el marcador.
   */
  samiMarkerClick: EventEmitter<CustomEvent<ISamiMapMapMarker>>;
  /**
   * Fin de un movimiento o zoom; detalle: centro y zoom.
   */
  samiMove: EventEmitter<CustomEvent<{ lat: number; lng: number; zoom: number }>>;
  /**
   * Clic en un hueco del mapa (sin arrastrar); detalle: coordenadas. Úsalo para poner un pin.
   */
  samiMapClick: EventEmitter<CustomEvent<{ lat: number; lng: number }>>;
  /**
   * Un marcador `draggable` se soltó en otro sitio; detalle: el marcador con sus nuevas coordenadas.
   */
  samiMarkerMove: EventEmitter<CustomEvent<ISamiMapMapMarker>>;
  /**
   * Clic en una ruta, zona o radio; detalle: la forma.
   */
  samiShapeClick: EventEmitter<CustomEvent<ISamiMapMapShape>>;
  /**
   * Mientras se arrastra un marcador (en cada movimiento).
   */
  samiMarkerDrag: EventEmitter<CustomEvent<ISamiMapMapMarker>>;
  /**
   * Al añadir, mover o quitar un punto de la ruta.
   */
  samiRouteChange: EventEmitter<CustomEvent<ISamiMapMapRoute>>;
  /**
   * Entra (`true`) o sale (`false`) de pantalla completa.
   */
  samiExpand: EventEmitter<CustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['artwork', 'autoplay', 'captions', 'captionsLang', 'chapters', 'description', 'hasNext', 'hasPrevious', 'heading', 'kind', 'loop', 'muted', 'playbackRates', 'poster', 'ratio', 'src'],
  methods: ['play', 'pause', 'toggle', 'seek']
})
@Component({
  selector: 'sami-media-player',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['artwork', 'autoplay', 'captions', 'captionsLang', 'chapters', 'description', 'hasNext', 'hasPrevious', 'heading', 'kind', 'loop', 'muted', 'playbackRates', 'poster', 'ratio', 'src'],
})
export class SamiMediaPlayer {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiPlay', 'samiPause', 'samiEnded', 'samiTimeUpdate', 'samiPrevious', 'samiNext']);
  }
}


export declare interface SamiMediaPlayer extends Components.SamiMediaPlayer {

  samiPlay: EventEmitter<CustomEvent<void>>;

  samiPause: EventEmitter<CustomEvent<void>>;

  samiEnded: EventEmitter<CustomEvent<void>>;
  /**
   * Cada vez que avanza el tiempo (unas 4 veces por segundo).
   */
  samiTimeUpdate: EventEmitter<CustomEvent<{ currentTime: number; duration: number }>>;

  samiPrevious: EventEmitter<CustomEvent<void>>;

  samiNext: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['checked', 'current', 'description', 'disabled', 'group', 'hint', 'href', 'icon', 'meta', 'target', 'tone', 'type', 'unread', 'value']
})
@Component({
  selector: 'sami-menu-item',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['checked', 'current', 'description', 'disabled', 'group', 'hint', 'href', 'icon', 'meta', 'target', 'tone', 'type', 'unread', 'value'],
})
export class SamiMenuItem {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSelect']);
  }
}


export declare interface SamiMenuItem extends Components.SamiMenuItem {
  /**
   * Se emite al activar el ítem. En opciones marcables incluye el nuevo `checked`.
   */
  samiSelect: EventEmitter<CustomEvent<{ value?: string; checked?: boolean; type?: 'item' | 'checkbox' | 'radio' }>>;
}


@ProxyCmp({
  inputs: ['description', 'fullscreenBelow', 'heading', 'hideClose', 'icon', 'open', 'persistent', 'size', 'tone'],
  methods: ['show', 'close']
})
@Component({
  selector: 'sami-modal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['description', 'fullscreenBelow', 'heading', 'hideClose', 'icon', 'open', 'persistent', 'size', 'tone'],
})
export class SamiModal {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiClose', 'samiOpen', 'samiRequestClose']);
  }
}


export declare interface SamiModal extends Components.SamiModal {
  /**
   * Se emite al cerrar (Esc, fondo, botón X o close()).
   */
  samiClose: EventEmitter<CustomEvent<void>>;
  /**
   * Se emite al abrir.
   */
  samiOpen: EventEmitter<CustomEvent<void>>;
  /**
   * Antes de cerrar por Esc, fondo o X; detalle: el motivo. Cancelable: con
`preventDefault()` el diálogo sigue abierto (p. ej. «¿Descartar cambios?»).
   */
  samiRequestClose: EventEmitter<CustomEvent<'escape' | 'backdrop' | 'close-button'>>;
}


@ProxyCmp({
  inputs: ['collapsed', 'data', 'filterable', 'indicator', 'label', 'remember', 'scrollspy', 'spyOffset', 'variant']
})
@Component({
  selector: 'sami-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['collapsed', 'data', 'filterable', 'indicator', 'label', 'remember', 'scrollspy', 'spyOffset', 'variant'],
})
export class SamiNav {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSpyChange', 'samiNavigate']);
  }
}


import type { NavItem as ISamiNavNavItem } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiNav extends Components.SamiNav {
  /**
   * Con `scrollspy`, al cambiar la sección actual.
   */
  samiSpyChange: EventEmitter<CustomEvent<{ href: string; item: [object Object] }>>;
  /**
   * Se emite al activar un ítem (útil en SPA: haz preventDefault y navega).
   */
  samiNavigate: EventEmitter<CustomEvent<{ item: [object Object]; originalEvent: MouseEvent }>>;
}


@ProxyCmp({
  inputs: ['items', 'label', 'moreLabel', 'value', 'variant']
})
@Component({
  selector: 'sami-nav-overflow',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['items', 'label', 'moreLabel', 'value', 'variant'],
})
export class SamiNavOverflow {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSelect']);
  }
}


import type { NavOverflowItem as ISamiNavOverflowNavOverflowItem } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiNavOverflow extends Components.SamiNavOverflow {
  /**
   * Clic en un elemento; detalle: el elemento. Cancelable para routers (evita la navegación).
   */
  samiSelect: EventEmitter<CustomEvent<ISamiNavOverflowNavOverflowItem>>;
}


@ProxyCmp({
  inputs: ['history', 'root', 'swipeBack'],
  methods: ['push', 'pop', 'popToRoot', 'setRoot', 'canGoBack', 'getStack']
})
@Component({
  selector: 'sami-nav-stack',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['history', 'root', 'swipeBack'],
})
export class SamiNavStack {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiNavChange']);
  }
}


import type { NavChange as ISamiNavStackNavChange } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiNavStack extends Components.SamiNavStack {
  /**
   * Se emite al cambiar de pantalla.
   */
  samiNavChange: EventEmitter<CustomEvent<ISamiNavStackNavChange>>;
}


@ProxyCmp({
  inputs: ['brand', 'brandHref', 'categories', 'categoriesLabel', 'expand', 'items', 'label', 'layout', 'logo', 'sticky', 'translucent', 'variant']
})
@Component({
  selector: 'sami-navbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['brand', 'brandHref', 'categories', 'categoriesLabel', 'expand', 'items', 'label', 'layout', 'logo', 'sticky', 'translucent', 'variant'],
})
export class SamiNavbar {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiNavbar extends Components.SamiNavbar {}


@ProxyCmp({
  inputs: ['currency', 'disabled', 'error', 'hideLabel', 'hint', 'label', 'max', 'min', 'name', 'prefixText', 'readonly', 'required', 'requiredMessage', 'size', 'step', 'suffixText', 'validation', 'value', 'valueFormat'],
  methods: ['checkValidity', 'resetValidation', 'setFocus']
})
@Component({
  selector: 'sami-number-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['currency', 'disabled', 'error', 'hideLabel', 'hint', 'label', 'max', 'min', 'name', 'prefixText', 'readonly', 'required', 'requiredMessage', 'size', 'step', 'suffixText', 'validation', 'value', 'valueFormat'],
})
export class SamiNumberField {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInput', 'samiChange']);
  }
}


export declare interface SamiNumberField extends Components.SamiNumberField {
  /**
   * Al escribir; detalle: el número (o null si no es válido aún).
   */
  samiInput: EventEmitter<CustomEvent<number | null>>;
  /**
   * Al confirmar un valor (botones, flechas o al salir); detalle: el número o null.
   */
  samiChange: EventEmitter<CustomEvent<number | null>>;
}


@ProxyCmp({
  inputs: ['offlineText', 'onlineDuration', 'onlineText', 'position'],
  methods: ['isOnline']
})
@Component({
  selector: 'sami-offline-banner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['offlineText', 'onlineDuration', 'onlineText', 'position'],
})
export class SamiOfflineBanner {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiNetworkChange']);
  }
}


export declare interface SamiOfflineBanner extends Components.SamiOfflineBanner {
  /**
   * Se emite al cambiar: `{ online }`.
   */
  samiNetworkChange: EventEmitter<CustomEvent<{ online: boolean }>>;
}


@ProxyCmp({
  inputs: ['doneLabel', 'open', 'slides', 'storageKey'],
  methods: ['present', 'reset']
})
@Component({
  selector: 'sami-onboarding',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['doneLabel', 'open', 'slides', 'storageKey'],
})
export class SamiOnboarding {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiDone', 'samiSlide']);
  }
}


export declare interface SamiOnboarding extends Components.SamiOnboarding {
  /**
   * Se emite al terminar: `{ skipped }`.
   */
  samiDone: EventEmitter<CustomEvent<{ skipped: boolean }>>;
  /**
   * Se emite al cambiar de diapositiva: `{ index }`.
   */
  samiSlide: EventEmitter<CustomEvent<{ index: number }>>;
}


@ProxyCmp({
  inputs: ['courier', 'current', 'eta', 'etaLabel', 'heading', 'orderId', 'status', 'steps']
})
@Component({
  selector: 'sami-order-tracker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['courier', 'current', 'eta', 'etaLabel', 'heading', 'orderId', 'status', 'steps'],
})
export class SamiOrderTracker {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiContact']);
  }
}


import type { Courier as ISamiOrderTrackerCourier } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiOrderTracker extends Components.SamiOrderTracker {
  /**
   * Al pulsar llamar o escribir al repartidor.
   */
  samiContact: EventEmitter<CustomEvent<{ channel: 'call' | 'chat'; courier: [object Object] }>>;
}


@ProxyCmp({
  inputs: ['disabled', 'error', 'hint', 'label', 'length', 'mask', 'name', 'pattern', 'type', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'sami-otp-input',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'error', 'hint', 'label', 'length', 'mask', 'name', 'pattern', 'type', 'value'],
})
export class SamiOtpInput {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInput', 'samiComplete']);
  }
}


export declare interface SamiOtpInput extends Components.SamiOtpInput {
  /**
   * Cada cambio; detalle: el valor parcial.
   */
  samiInput: EventEmitter<CustomEvent<string>>;
  /**
   * Se emite cuando están todas las casillas; detalle: el código.
   */
  samiComplete: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['description', 'eyebrow', 'eyebrowIcon', 'heading', 'headingId', 'size']
})
@Component({
  selector: 'sami-page-header',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['description', 'eyebrow', 'eyebrowIcon', 'heading', 'headingId', 'size'],
})
export class SamiPageHeader {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiPageHeader extends Components.SamiPageHeader {}


@ProxyCmp({
  inputs: ['contained', 'logo', 'message', 'minDuration', 'open', 'timeout', 'variant', 'waitFor'],
  methods: ['show', 'hide']
})
@Component({
  selector: 'sami-page-loader',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['contained', 'logo', 'message', 'minDuration', 'open', 'timeout', 'variant', 'waitFor'],
})
export class SamiPageLoader {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiLoaded']);
  }
}


export declare interface SamiPageLoader extends Components.SamiPageLoader {
  /**
   * Se emite al quitarse.
   */
  samiLoaded: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['label', 'next', 'nextLabel', 'pages', 'pagesLabel', 'prev', 'prevLabel']
})
@Component({
  selector: 'sami-pager',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['label', 'next', 'nextLabel', 'pages', 'pagesLabel', 'prev', 'prevLabel'],
})
export class SamiPager {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiNavigate']);
  }
}


export declare interface SamiPager extends Components.SamiPager {
  /**
   * Al elegir un enlace. Cancelable: `preventDefault()` para navegar con tu router.
   */
  samiNavigate: EventEmitter<CustomEvent<{ href: string; kind: 'prev' | 'next' | 'page'; originalEvent: MouseEvent }>>;
}


@ProxyCmp({
  inputs: ['page', 'pageSize', 'showRange', 'total']
})
@Component({
  selector: 'sami-pagination',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['page', 'pageSize', 'showRange', 'total'],
})
export class SamiPagination {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiPageChange']);
  }
}


export declare interface SamiPagination extends Components.SamiPagination {
  /**
   * Se emite con la nueva página.
   */
  samiPageChange: EventEmitter<CustomEvent<number>>;
}


@ProxyCmp({
  inputs: ['align', 'color', 'decoration', 'heading', 'transform', 'type', 'weigth']
})
@Component({
  selector: 'sami-paragraph',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['align', 'color', 'decoration', 'heading', 'transform', 'type', 'weigth'],
})
export class SamiParagraph {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiParagraph extends Components.SamiParagraph {}


@ProxyCmp({
  inputs: ['autocomplete', 'disabled', 'error', 'hideLabel', 'hint', 'label', 'maxLength', 'minLength', 'name', 'pattern', 'patternMessage', 'placeholder', 'required', 'requiredMessage', 'rules', 'showStrength', 'validation', 'value'],
  methods: ['checkValidity', 'resetValidation', 'setFocus', 'isValid']
})
@Component({
  selector: 'sami-password-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['autocomplete', 'disabled', 'error', 'hideLabel', 'hint', 'label', 'maxLength', 'minLength', 'name', 'pattern', 'patternMessage', 'placeholder', 'required', 'requiredMessage', 'rules', 'showStrength', 'validation', 'value'],
})
export class SamiPasswordField {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInput', 'samiChange']);
  }
}


export declare interface SamiPasswordField extends Components.SamiPasswordField {
  /**
   * En cada pulsación; detalle: valor actual.
   */
  samiInput: EventEmitter<CustomEvent<string>>;
  /**
   * Al confirmar el valor (salir del campo); detalle: valor.
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['heading', 'holder', 'layout', 'methods', 'note']
})
@Component({
  selector: 'sami-pay-info',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['heading', 'holder', 'layout', 'methods', 'note'],
})
export class SamiPayInfo {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiPayInfo extends Components.SamiPayInfo {}


@ProxyCmp({
  inputs: ['bank', 'brand', 'cvc', 'expiry', 'flipped', 'frozen', 'holder', 'label', 'last4', 'number', 'reveal', 'theme']
})
@Component({
  selector: 'sami-payment-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['bank', 'brand', 'cvc', 'expiry', 'flipped', 'frozen', 'holder', 'label', 'last4', 'number', 'reveal', 'theme'],
})
export class SamiPaymentCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiPaymentCard extends Components.SamiPaymentCard {}


@ProxyCmp({
  inputs: ['autoSubmit', 'description', 'disabled', 'error', 'heading', 'keyboard', 'label', 'length', 'revealable', 'shuffle', 'size', 'submitLabel'],
  methods: ['clear', 'getValue', 'reshuffle']
})
@Component({
  selector: 'sami-pin-pad',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['autoSubmit', 'description', 'disabled', 'error', 'heading', 'keyboard', 'label', 'length', 'revealable', 'shuffle', 'size', 'submitLabel'],
})
export class SamiPinPad {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInput', 'samiComplete']);
  }
}


export declare interface SamiPinPad extends Components.SamiPinPad {
  /**
   * Al escribir o borrar: solo la cantidad de dígitos, nunca la clave.
   */
  samiInput: EventEmitter<CustomEvent<{ length: number; complete: boolean }>>;
  /**
   * Clave completa (con `auto-submit`) o al pulsar «Confirmar».
   */
  samiComplete: EventEmitter<CustomEvent<{ value: string }>>;
}


@ProxyCmp({
  inputs: ['anchor', 'closeOnSelect', 'kind', 'label', 'open', 'placement', 'width'],
  methods: ['show', 'hide']
})
@Component({
  selector: 'sami-popover',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anchor', 'closeOnSelect', 'kind', 'label', 'open', 'placement', 'width'],
})
export class SamiPopover {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiOpen', 'samiClose']);
  }
}


export declare interface SamiPopover extends Components.SamiPopover {
  /**
   * Se abrió el panel.
   */
  samiOpen: EventEmitter<CustomEvent<void>>;
  /**
   * Se cerró el panel.
   */
  samiClose: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['author', 'category', 'date', 'excerpt', 'heading', 'href', 'image', 'layout', 'level', 'readTime', 'tags']
})
@Component({
  selector: 'sami-post-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['author', 'category', 'date', 'excerpt', 'heading', 'href', 'image', 'layout', 'level', 'readTime', 'tags'],
})
export class SamiPostCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiPostCard extends Components.SamiPostCard {}


@ProxyCmp({
  inputs: ['device', 'label', 'minHeight', 'url']
})
@Component({
  selector: 'sami-preview-frame',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['device', 'label', 'minHeight', 'url'],
})
export class SamiPreviewFrame {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiPreviewFrame extends Components.SamiPreviewFrame {}


@ProxyCmp({
  inputs: ['collapsible', 'currency', 'dueAmount', 'dueLabel', 'heading', 'lines', 'total', 'totalLabel']
})
@Component({
  selector: 'sami-price-breakdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['collapsible', 'currency', 'dueAmount', 'dueLabel', 'heading', 'lines', 'total', 'totalLabel'],
})
export class SamiPriceBreakdown {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiPriceBreakdown extends Components.SamiPriceBreakdown {}


@ProxyCmp({
  inputs: ['annualNote', 'billing', 'currency', 'plans', 'showToggle']
})
@Component({
  selector: 'sami-pricing',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['annualNote', 'billing', 'currency', 'plans', 'showToggle'],
})
export class SamiPricing {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSelect', 'samiChange']);
  }
}


import type { PricingPlan as ISamiPricingPricingPlan } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiPricing extends Components.SamiPricing {
  /**
   * Al elegir un plan.
   */
  samiSelect: EventEmitter<CustomEvent<{ plan: [object Object]; billing: 'monthly' | 'annual'; seats?: number; price: number }>>;
  /**
   * Al cambiar la facturación.
   */
  samiChange: EventEmitter<CustomEvent<'monthly' | 'annual'>>;
}


@ProxyCmp({
  inputs: ['connector', 'items', 'label', 'level', 'numbered', 'variant']
})
@Component({
  selector: 'sami-process',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['connector', 'items', 'label', 'level', 'numbered', 'variant'],
})
export class SamiProcess {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiProcess extends Components.SamiProcess {}


@ProxyCmp({
  inputs: ['action', 'actionLabel', 'badge', 'currency', 'description', 'endsAt', 'fulfilment', 'heading', 'href', 'image', 'imageAlt', 'layout', 'maxQuantity', 'merchant', 'notifyLabel', 'oldPrice', 'openable', 'price', 'priceFrom', 'quantity', 'rating', 'ratingCount', 'soldCount', 'soldOut', 'tags']
})
@Component({
  selector: 'sami-product-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['action', 'actionLabel', 'badge', 'currency', 'description', 'endsAt', 'fulfilment', 'heading', 'href', 'image', 'imageAlt', 'layout', 'maxQuantity', 'merchant', 'notifyLabel', 'oldPrice', 'openable', 'price', 'priceFrom', 'quantity', 'rating', 'ratingCount', 'soldCount', 'soldOut', 'tags'],
})
export class SamiProductCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiQuantityChange', 'samiAdd', 'samiOpen', 'samiNotify']);
  }
}


export declare interface SamiProductCard extends Components.SamiProductCard {
  /**
   * Al cambiar la cantidad con el selector.
   */
  samiQuantityChange: EventEmitter<CustomEvent<{ quantity: number }>>;
  /**
   * Al pulsar el botón (`action="button"`).
   */
  samiAdd: EventEmitter<CustomEvent<void>>;
  /**
   * Al pulsar la tarjeta (con `openable`).
   */
  samiOpen: EventEmitter<CustomEvent<void>>;
  /**
   * Al pedir aviso de un producto agotado (`notify-label`).
   */
  samiNotify: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['basePrice', 'currency', 'groups', 'maxQuantity', 'notes', 'quantity', 'showNotes', 'showQuantity', 'showSubmit', 'submitLabel', 'value'],
  methods: ['validate', 'getDetail']
})
@Component({
  selector: 'sami-product-options',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['basePrice', 'currency', 'groups', 'maxQuantity', 'notes', 'quantity', 'showNotes', 'showQuantity', 'showSubmit', 'submitLabel', 'value'],
})
export class SamiProductOptions {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiSubmit']);
  }
}


import type { ProductOptionsDetail as ISamiProductOptionsProductOptionsDetail } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiProductOptions extends Components.SamiProductOptions {
  /**
   * Al cambiar cualquier elección.
   */
  samiChange: EventEmitter<CustomEvent<ISamiProductOptionsProductOptionsDetail>>;
  /**
   * Al enviar con todo lo obligatorio elegido.
   */
  samiSubmit: EventEmitter<CustomEvent<ISamiProductOptionsProductOptionsDetail>>;
}


@ProxyCmp({
  inputs: ['animated', 'indeterminate', 'label', 'max', 'segments', 'showValue', 'size', 'striped', 'tone', 'value', 'valueText']
})
@Component({
  selector: 'sami-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['animated', 'indeterminate', 'label', 'max', 'segments', 'showValue', 'size', 'striped', 'tone', 'value', 'valueText'],
})
export class SamiProgress {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiProgress extends Components.SamiProgress {}


@ProxyCmp({
  inputs: ['applyLabel', 'collapsed', 'label', 'message', 'pattern', 'patternMessage', 'placeholder', 'status', 'uppercase', 'validate', 'value'],
  methods: ['clear']
})
@Component({
  selector: 'sami-promo-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['applyLabel', 'collapsed', 'label', 'message', 'pattern', 'patternMessage', 'placeholder', 'status', 'uppercase', 'validate', 'value'],
})
export class SamiPromoCode {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiApply', 'samiRemove']);
  }
}


export declare interface SamiPromoCode extends Components.SamiPromoCode {
  /**
   * Al aplicar un código válido (o al pulsar «Aplicar» si no hay `validate`).
   */
  samiApply: EventEmitter<CustomEvent<{ code: string }>>;
  /**
   * Al quitar el código aplicado.
   */
  samiRemove: EventEmitter<CustomEvent<{ code: string }>>;
}


@ProxyCmp({
  inputs: ['background', 'color', 'label', 'level', 'margin', 'showValue', 'size', 'value']
})
@Component({
  selector: 'sami-qr-code',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['background', 'color', 'label', 'level', 'margin', 'showValue', 'size', 'value'],
})
export class SamiQrCode {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiQrCode extends Components.SamiQrCode {}


@ProxyCmp({
  inputs: ['addLabel', 'collapsible', 'disabled', 'label', 'max', 'min', 'name', 'size', 'step', 'value', 'variant'],
  methods: ['setFocus']
})
@Component({
  selector: 'sami-quantity-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['addLabel', 'collapsible', 'disabled', 'label', 'max', 'min', 'name', 'size', 'step', 'value', 'variant'],
})
export class SamiQuantityStepper {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiQuantityStepper extends Components.SamiQuantityStepper {
  /**
   * Al cambiar la cantidad.
   */
  samiChange: EventEmitter<CustomEvent<number>>;
}


@ProxyCmp({
  inputs: ['allowRetry', 'feedback', 'heading', 'passScore', 'questions'],
  methods: ['reset', 'getResult']
})
@Component({
  selector: 'sami-quiz',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['allowRetry', 'feedback', 'heading', 'passScore', 'questions'],
})
export class SamiQuiz {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiAnswer', 'samiFinish']);
  }
}


import type { QuizQuestion as ISamiQuizQuizQuestion } from '@jersson-arrivasplata-rojas/sami';
import type { QuizResult as ISamiQuizQuizResult } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiQuiz extends Components.SamiQuiz {
  /**
   * Al responder una pregunta (con `feedback="instant"`, al comprobar).
   */
  samiAnswer: EventEmitter<CustomEvent<{ question: [object Object]; answer: string[]; correct: boolean }>>;
  /**
   * Al terminar.
   */
  samiFinish: EventEmitter<CustomEvent<ISamiQuizQuizResult>>;
}


@ProxyCmp({
  inputs: ['disabled', 'error', 'hideLabel', 'hint', 'label', 'name', 'options', 'orientation', 'required', 'requiredMessage', 'validation', 'value', 'variant'],
  methods: ['checkValidity', 'resetValidation', 'setFocus']
})
@Component({
  selector: 'sami-radio-group',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'error', 'hideLabel', 'hint', 'label', 'name', 'options', 'orientation', 'required', 'requiredMessage', 'validation', 'value', 'variant'],
})
export class SamiRadioGroup {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiRadioGroup extends Components.SamiRadioGroup {
  /**
   * Se emite al elegir una opción; el detalle es su value.
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['currency', 'disabled', 'dual', 'hideLabel', 'hint', 'label', 'max', 'min', 'name', 'showLimits', 'showValue', 'step', 'suffix', 'value', 'valueFormat']
})
@Component({
  selector: 'sami-range',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['currency', 'disabled', 'dual', 'hideLabel', 'hint', 'label', 'max', 'min', 'name', 'showLimits', 'showValue', 'step', 'suffix', 'value', 'valueFormat'],
})
export class SamiRange {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInput', 'samiChange']);
  }
}


export declare interface SamiRange extends Components.SamiRange {
  /**
   * Mientras se arrastra; detalle: número o [desde, hasta].
   */
  samiInput: EventEmitter<CustomEvent<number | number[]>>;
  /**
   * Al soltar; detalle: número o [desde, hasta].
   */
  samiChange: EventEmitter<CustomEvent<number | number[]>>;
}


@ProxyCmp({
  inputs: ['currency', 'disabledDates', 'firstDayOfWeek', 'flexible', 'flexibleOptions', 'label', 'max', 'maxNights', 'min', 'minNights', 'mode', 'month', 'months', 'prices', 'value'],
  methods: ['clear', 'getValue']
})
@Component({
  selector: 'sami-range-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['currency', 'disabledDates', 'firstDayOfWeek', 'flexible', 'flexibleOptions', 'label', 'max', 'maxNights', 'min', 'minNights', 'mode', 'month', 'months', 'prices', 'value'],
})
export class SamiRangeCalendar {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiComplete']);
  }
}


import type { RangeValue as ISamiRangeCalendarRangeValue } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiRangeCalendar extends Components.SamiRangeCalendar {
  /**
   * Al elegir (cada clic); detalle: inicio, fin (vacío hasta elegirlo), noches y flexibilidad.
   */
  samiChange: EventEmitter<CustomEvent<ISamiRangeCalendarRangeValue>>;
  /**
   * Rango completo elegido (las dos fechas).
   */
  samiComplete: EventEmitter<CustomEvent<ISamiRangeCalendarRangeValue>>;
}


@ProxyCmp({
  inputs: ['caption', 'clearable', 'disabled', 'hideLabel', 'hint', 'icon', 'label', 'labels', 'max', 'name', 'precision', 'readonly', 'showValue', 'size', 'value']
})
@Component({
  selector: 'sami-rating',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['caption', 'clearable', 'disabled', 'hideLabel', 'hint', 'icon', 'label', 'labels', 'max', 'name', 'precision', 'readonly', 'showValue', 'size', 'value'],
})
export class SamiRating {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiRating extends Components.SamiRating {
  /**
   * Se emite al cambiar; detalle: el nuevo valor (0 al quitar).
   */
  samiChange: EventEmitter<CustomEvent<number>>;
}


@ProxyCmp({
  inputs: ['average', 'categories', 'distribution', 'heading', 'scale']
})
@Component({
  selector: 'sami-rating-breakdown',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['average', 'categories', 'distribution', 'heading', 'scale'],
})
export class SamiRatingBreakdown {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiRatingBreakdown extends Components.SamiRatingBreakdown {}


@ProxyCmp({
  inputs: ['disabled', 'pullText', 'refreshingText', 'releaseText', 'threshold'],
  methods: ['refresh', 'complete']
})
@Component({
  selector: 'sami-refresher',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'pullText', 'refreshingText', 'releaseText', 'threshold'],
})
export class SamiRefresher {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiRefresh', 'samiPull']);
  }
}


import type { RefreshDetail as ISamiRefresherRefreshDetail } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiRefresher extends Components.SamiRefresher {
  /**
   * Se emite al soltar pasado el umbral (o con `refresh()`). Llama a `detail.complete()` al terminar.
   */
  samiRefresh: EventEmitter<CustomEvent<ISamiRefresherRefreshDetail>>;
  /**
   * Avance del gesto, de 0 a 1 (para animaciones propias).
   */
  samiPull: EventEmitter<CustomEvent<{ progress: number }>>;
}


@ProxyCmp({
  inputs: ['change', 'changeTone', 'chartType', 'data', 'description', 'heading', 'href', 'loading', 'meta', 'reportId', 'schedule', 'stacked', 'starred', 'value', 'valueFormat', 'view']
})
@Component({
  selector: 'sami-report-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['change', 'changeTone', 'chartType', 'data', 'description', 'heading', 'href', 'loading', 'meta', 'reportId', 'schedule', 'stacked', 'starred', 'value', 'valueFormat', 'view'],
})
export class SamiReportCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiAction']);
  }
}


import type { ReportAction as ISamiReportCardReportAction } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiReportCard extends Components.SamiReportCard {
  /**
   * Acción elegida en la tarjeta o en su menú.
   */
  samiAction: EventEmitter<CustomEvent<{ action: [object Object]; id?: string; heading: string }>>;
}


@ProxyCmp({
  inputs: ['hideText', 'layout', 'reviews', 'scale', 'score', 'size', 'text']
})
@Component({
  selector: 'sami-review-score',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['hideText', 'layout', 'reviews', 'scale', 'score', 'size', 'text'],
})
export class SamiReviewScore {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiReviewScore extends Components.SamiReviewScore {}


@ProxyCmp({
  inputs: ['disabled', 'error', 'hideLabel', 'hint', 'label', 'markdownShortcuts', 'maxlength', 'name', 'placeholder', 'readonly', 'required', 'rows', 'toolbar', 'value', 'wordCount']
})
@Component({
  selector: 'sami-rich-text',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'error', 'hideLabel', 'hint', 'label', 'markdownShortcuts', 'maxlength', 'name', 'placeholder', 'readonly', 'required', 'rows', 'toolbar', 'value', 'wordCount'],
})
export class SamiRichText {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInput', 'samiChange']);
  }
}


export declare interface SamiRichText extends Components.SamiRichText {
  /**
   * En cada cambio; detalle: HTML saneado.
   */
  samiInput: EventEmitter<CustomEvent<string>>;
  /**
   * Al salir del editor si el contenido cambió.
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['active', 'headings', 'items', 'label', 'offset', 'sticky', 'target', 'variant']
})
@Component({
  selector: 'sami-scrollspy',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['active', 'headings', 'items', 'label', 'offset', 'sticky', 'target', 'variant'],
})
export class SamiScrollspy {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiActivate']);
  }
}


export declare interface SamiScrollspy extends Components.SamiScrollspy {
  /**
   * Cambio de sección actual; detalle: id.
   */
  samiActivate: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['alt', 'decorative', 'label', 'size', 'spin', 'text', 'variant']
})
@Component({
  selector: 'sami-seal',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['alt', 'decorative', 'label', 'size', 'spin', 'text', 'variant'],
})
export class SamiSeal {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSeal extends Components.SamiSeal {}


@ProxyCmp({
  inputs: ['autoAdvance', 'iconOnly', 'label', 'size', 'submitLabel'],
  methods: ['getValues']
})
@Component({
  selector: 'sami-search-bar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['autoAdvance', 'iconOnly', 'label', 'size', 'submitLabel'],
})
export class SamiSearchBar {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSearch']);
  }
}


export declare interface SamiSearchBar extends Components.SamiSearchBar {
  /**
   * Enviaron la búsqueda; detalle: valores por `name` (y `data` si el segmento la tiene).
   */
  samiSearch: EventEmitter<CustomEvent<Record<string, unknown>>>;
}


@ProxyCmp({
  inputs: ['compact', 'label', 'shortcut']
})
@Component({
  selector: 'sami-search-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['compact', 'label', 'shortcut'],
})
export class SamiSearchButton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSearchOpen']);
  }
}


export declare interface SamiSearchButton extends Components.SamiSearchButton {
  /**
   * Al pulsarlo: pide abrir la búsqueda.
   */
  samiSearchOpen: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['anchor', 'clearable', 'data', 'icon', 'label', 'name', 'open', 'panelWidth', 'placeholder', 'suggestions', 'type', 'value'],
  methods: ['show', 'hide', 'setFocus']
})
@Component({
  selector: 'sami-search-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['anchor', 'clearable', 'data', 'icon', 'label', 'name', 'open', 'panelWidth', 'placeholder', 'suggestions', 'type', 'value'],
})
export class SamiSearchField {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiOpen', 'samiClose', 'samiInput', 'samiFieldChange', 'samiAdvance']);
  }
}


import type { SearchSuggestion as ISamiSearchFieldSearchSuggestion } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiSearchField extends Components.SamiSearchField {
  /**
   * Se abrió el panel o las sugerencias.
   */
  samiOpen: EventEmitter<CustomEvent<void>>;
  /**
   * Se cerró.
   */
  samiClose: EventEmitter<CustomEvent<void>>;
  /**
   * Escribieron en el campo; detalle: texto.
   */
  samiInput: EventEmitter<CustomEvent<string>>;
  /**
   * Eligieron una sugerencia o cambió el valor; detalle: valor y datos.
   */
  samiFieldChange: EventEmitter<CustomEvent<{ value: string; data?: unknown; suggestion?: [object Object] }>>;
  /**
   * Pide pasar al siguiente segmento (al completar un rango, por ejemplo).
   */
  samiAdvance: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['accessible', 'currency', 'hideSummary', 'label', 'max', 'rows', 'stage', 'taken', 'value', 'zones'],
  methods: ['getSelection']
})
@Component({
  selector: 'sami-seat-map',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['accessible', 'currency', 'hideSummary', 'label', 'max', 'rows', 'stage', 'taken', 'value', 'zones'],
})
export class SamiSeatMap {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


import type { SeatInfo as ISamiSeatMapSeatInfo } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiSeatMap extends Components.SamiSeatMap {
  /**
   * Al cambiar la selección.
   */
  samiChange: EventEmitter<CustomEvent<{ value: string[]; seats: [object Object][]; total: number }>>;
}


@ProxyCmp({
  inputs: ['align', 'description', 'eyebrow', 'heading', 'headingId', 'level']
})
@Component({
  selector: 'sami-section-heading',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['align', 'description', 'eyebrow', 'heading', 'headingId', 'level'],
})
export class SamiSectionHeading {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSectionHeading extends Components.SamiSectionHeading {}


@ProxyCmp({
  inputs: ['block', 'iconOnly', 'label', 'options', 'size', 'value']
})
@Component({
  selector: 'sami-segmented',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['block', 'iconOnly', 'label', 'options', 'size', 'value'],
})
export class SamiSegmented {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiSegmented extends Components.SamiSegmented {
  /**
   * Se emite al seleccionar un valor.
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['disabled', 'error', 'hideLabel', 'hint', 'interface', 'label', 'labelPosition', 'name', 'native', 'options', 'placeholder', 'required', 'requiredMessage', 'size', 'validation', 'value'],
  methods: ['checkValidity', 'resetValidation', 'setFocus']
})
@Component({
  selector: 'sami-select',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'error', 'hideLabel', 'hint', 'interface', 'label', 'labelPosition', 'name', 'native', 'options', 'placeholder', 'required', 'requiredMessage', 'size', 'validation', 'value'],
})
export class SamiSelect {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiSelect extends Components.SamiSelect {
  /**
   * Se emite al cambiar la selección.
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['iconOnly', 'label', 'native', 'networks', 'text', 'url', 'variant']
})
@Component({
  selector: 'sami-share',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['iconOnly', 'label', 'native', 'networks', 'text', 'url', 'variant'],
})
export class SamiShare {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiShare']);
  }
}


import type { ShareNetwork as ISamiShareShareNetwork } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiShare extends Components.SamiShare {
  /**
   * Al compartir o copiar.
   */
  samiShare: EventEmitter<CustomEvent<{ network: ISamiShareShareNetwork | 'native' | (string & {}); url: string }>>;
}


@ProxyCmp({
  inputs: ['breakpoints', 'closeButton', 'dismissible', 'handle', 'heading', 'initialBreakpoint', 'open'],
  methods: ['present', 'dismiss', 'setBreakpoint', 'getBreakpoint']
})
@Component({
  selector: 'sami-sheet',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['breakpoints', 'closeButton', 'dismissible', 'handle', 'heading', 'initialBreakpoint', 'open'],
})
export class SamiSheet {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiOpen', 'samiClose', 'samiBreakpoint']);
  }
}


export declare interface SamiSheet extends Components.SamiSheet {
  /**
   * Se emite al abrir.
   */
  samiOpen: EventEmitter<CustomEvent<void>>;
  /**
   * Se emite al cerrar.
   */
  samiClose: EventEmitter<CustomEvent<void>>;
  /**
   * Se emite al cambiar de altura: `{ value }`.
   */
  samiBreakpoint: EventEmitter<CustomEvent<{ value: number }>>;
}


@ProxyCmp({
  methods: ['show']
})
@Component({
  selector: 'sami-sidebar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
})
export class SamiSidebar {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSidebar extends Components.SamiSidebar {}


@ProxyCmp({
  methods: ['show']
})
@Component({
  selector: 'sami-sidebar-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
})
export class SamiSidebarDashboard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSidebarDashboard extends Components.SamiSidebarDashboard {}


@ProxyCmp({
  inputs: ['disabled', 'height', 'hint', 'label', 'name', 'penWidth', 'required', 'requiredMessage', 'validation'],
  methods: ['clear', 'undo', 'isEmpty', 'checkValidity', 'resetValidation', 'toDataUrl', 'toSvg']
})
@Component({
  selector: 'sami-signature-pad',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'height', 'hint', 'label', 'name', 'penWidth', 'required', 'requiredMessage', 'validation'],
})
export class SamiSignaturePad {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiSignaturePad extends Components.SamiSignaturePad {
  /**
   * Se emite al terminar cada trazo, al deshacer o al limpiar: `{ empty }`.
   */
  samiChange: EventEmitter<CustomEvent<{ empty: boolean }>>;
}


@ProxyCmp({
  inputs: ['brand', 'brandHref', 'columns', 'copyright', 'description', 'legal', 'logo', 'social', 'variant']
})
@Component({
  selector: 'sami-site-footer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['brand', 'brandHref', 'columns', 'copyright', 'description', 'legal', 'logo', 'social', 'variant'],
})
export class SamiSiteFooter {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSiteFooter extends Components.SamiSiteFooter {}


@ProxyCmp({
  inputs: ['height', 'lines', 'radius', 'width']
})
@Component({
  selector: 'sami-skeleton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['height', 'lines', 'radius', 'width'],
})
export class SamiSkeleton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSkeleton extends Components.SamiSkeleton {}


@ProxyCmp({
  inputs: ['showStatus']
})
@Component({
  selector: 'sami-slider',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['showStatus'],
})
export class SamiSlider {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSlider extends Components.SamiSlider {}


@ProxyCmp({
  inputs: ['emptyText', 'group', 'handle', 'items', 'label', 'pressDelay'],
  methods: ['receive', 'release']
})
@Component({
  selector: 'sami-sortable',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['emptyText', 'group', 'handle', 'items', 'label', 'pressDelay'],
})
export class SamiSortable {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


import type { SortableChange as ISamiSortableSortableChange } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiSortable extends Components.SamiSortable {
  /**
   * Se emite tras reordenar o recibir un elemento; detalle con la lista nueva.
   */
  samiChange: EventEmitter<CustomEvent<ISamiSortableSortableChange>>;
}


@ProxyCmp({
})
@Component({
  selector: 'sami-span',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
})
export class SamiSpan {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSpan extends Components.SamiSpan {}


@ProxyCmp({
  inputs: ['label', 'showLabel', 'size', 'tone', 'variant']
})
@Component({
  selector: 'sami-spinner',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['label', 'showLabel', 'size', 'tone', 'variant'],
})
export class SamiSpinner {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSpinner extends Components.SamiSpinner {}


@ProxyCmp({
  inputs: ['delta', 'deltaSuffix', 'hint', 'invert', 'label', 'loading', 'period', 'trend', 'value', 'variant']
})
@Component({
  selector: 'sami-stat',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['delta', 'deltaSuffix', 'hint', 'invert', 'label', 'loading', 'period', 'trend', 'value', 'variant'],
})
export class SamiStat {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiStat extends Components.SamiStat {}


@ProxyCmp({
  inputs: ['clickable', 'current', 'label', 'orientation', 'steps']
})
@Component({
  selector: 'sami-stepper',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['clickable', 'current', 'label', 'orientation', 'steps'],
})
export class SamiStepper {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiStepClick']);
  }
}


export declare interface SamiStepper extends Components.SamiStepper {
  /**
   * Se emite al pulsar un paso completado (con `clickable`); el detalle es su índice.
   */
  samiStepClick: EventEmitter<CustomEvent<number>>;
}


@ProxyCmp({
  inputs: ['duration', 'label', 'laps', 'mode', 'presets', 'tenths'],
  methods: ['start', 'pause', 'reset', 'lap']
})
@Component({
  selector: 'sami-stopwatch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['duration', 'label', 'laps', 'mode', 'presets', 'tenths'],
})
export class SamiStopwatch {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiStart', 'samiPause', 'samiReset', 'samiLap', 'samiEnd']);
  }
}


import type { StopwatchLap as ISamiStopwatchStopwatchLap } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiStopwatch extends Components.SamiStopwatch {
  /**
   * Al empezar o seguir.
   */
  samiStart: EventEmitter<CustomEvent<{ elapsed: number }>>;
  /**
   * Al pausar.
   */
  samiPause: EventEmitter<CustomEvent<{ elapsed: number }>>;
  /**
   * Al volver a cero.
   */
  samiReset: EventEmitter<CustomEvent<void>>;
  /**
   * Al marcar una vuelta.
   */
  samiLap: EventEmitter<CustomEvent<ISamiStopwatchStopwatchLap>>;
  /**
   * Temporizador: al llegar a cero.
   */
  samiEnd: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['cuisine', 'currency', 'deliveryFee', 'deliveryTime', 'distance', 'favorite', 'heading', 'hideFavorite', 'href', 'image', 'layout', 'logo', 'minOrder', 'opensAt', 'promo', 'rating', 'ratingCount', 'status']
})
@Component({
  selector: 'sami-store-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['cuisine', 'currency', 'deliveryFee', 'deliveryTime', 'distance', 'favorite', 'heading', 'hideFavorite', 'href', 'image', 'layout', 'logo', 'minOrder', 'opensAt', 'promo', 'rating', 'ratingCount', 'status'],
})
export class SamiStoreCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiFavorite']);
  }
}


export declare interface SamiStoreCard extends Components.SamiStoreCard {
  /**
   * Al marcar o desmarcar favorito.
   */
  samiFavorite: EventEmitter<CustomEvent<{ favorite: boolean }>>;
}


@ProxyCmp({
  inputs: ['toggle'],
  methods: ['show']
})
@Component({
  selector: 'sami-subscriber',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['toggle'],
})
export class SamiSubscriber {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSubscriber extends Components.SamiSubscriber {}


@ProxyCmp({
  inputs: ['checked', 'disabled', 'hint', 'label', 'labelFirst', 'name', 'value'],
  methods: ['setFocus']
})
@Component({
  selector: 'sami-switch',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['checked', 'disabled', 'hint', 'label', 'labelFirst', 'name', 'value'],
})
export class SamiSwitch {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiSwitch extends Components.SamiSwitch {
  /**
   * Se emite al cambiar; el detalle es el nuevo estado.
   */
  samiChange: EventEmitter<CustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['hour12', 'items', 'label']
})
@Component({
  selector: 'sami-system-status',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['hour12', 'items', 'label'],
})
export class SamiSystemStatus {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiSystemStatus extends Components.SamiSystemStatus {}


@ProxyCmp({
})
@Component({
  selector: 'sami-tab',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: [],
})
export class SamiTab {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiTab extends Components.SamiTab {}


@ProxyCmp({
  inputs: ['items', 'label', 'orientation', 'value', 'variant']
})
@Component({
  selector: 'sami-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['items', 'label', 'orientation', 'value', 'variant'],
})
export class SamiTabs {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiTabs extends Components.SamiTabs {
  /**
   * Se emite al cambiar de pestaña; el detalle es su value.
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['align', 'background', 'borderRadius', 'bottom', 'color', 'fontWeight', 'height', 'left', 'lineHeight', 'position', 'right', 'top', 'transition', 'width', 'zIndex']
})
@Component({
  selector: 'sami-tag',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['align', 'background', 'borderRadius', 'bottom', 'color', 'fontWeight', 'height', 'left', 'lineHeight', 'position', 'right', 'top', 'transition', 'width', 'zIndex'],
})
export class SamiTag {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiTag extends Components.SamiTag {}


@ProxyCmp({
  inputs: ['autoFocus', 'autocomplete', 'checkSpelling', 'disabled', 'error', 'floating', 'hideLabel', 'hint', 'icon', 'inputmode', 'label', 'max', 'maxlength', 'min', 'minlength', 'name', 'pattern', 'patternMessage', 'placeholder', 'prefixText', 'readonly', 'required', 'requiredMessage', 'size', 'suffixText', 'type', 'validation', 'value'],
  methods: ['checkValidity', 'resetValidation', 'setFocus', 'selectAll']
})
@Component({
  selector: 'sami-text-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['autoFocus', 'autocomplete', 'checkSpelling', 'disabled', 'error', 'floating', 'hideLabel', 'hint', 'icon', 'inputmode', 'label', 'max', 'maxlength', 'min', 'minlength', 'name', 'pattern', 'patternMessage', 'placeholder', 'prefixText', 'readonly', 'required', 'requiredMessage', 'size', 'suffixText', 'type', 'validation', 'value'],
})
export class SamiTextField {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInput', 'samiChange']);
  }
}


export declare interface SamiTextField extends Components.SamiTextField {
  /**
   * Se emite en cada pulsación.
   */
  samiInput: EventEmitter<CustomEvent<string>>;
  /**
   * Se emite al confirmar el cambio (blur / Enter).
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['autoResize', 'disabled', 'error', 'hideLabel', 'hint', 'label', 'maxRows', 'maxlength', 'name', 'pattern', 'patternMessage', 'placeholder', 'readonly', 'required', 'requiredMessage', 'rows', 'validation', 'value'],
  methods: ['checkValidity', 'resetValidation', 'setFocus']
})
@Component({
  selector: 'sami-textarea',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['autoResize', 'disabled', 'error', 'hideLabel', 'hint', 'label', 'maxRows', 'maxlength', 'name', 'pattern', 'patternMessage', 'placeholder', 'readonly', 'required', 'requiredMessage', 'rows', 'validation', 'value'],
})
export class SamiTextarea {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiInput', 'samiChange']);
  }
}


export declare interface SamiTextarea extends Components.SamiTextarea {
  /**
   * Se emite en cada pulsación.
   */
  samiInput: EventEmitter<CustomEvent<string>>;
  /**
   * Se emite al confirmar el cambio (blur).
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['fileName', 'heading', 'live', 'persist', 'presets', 'preview', 'target', 'value'],
  methods: ['getConfig', 'getCss', 'reset']
})
@Component({
  selector: 'sami-theme-editor',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['fileName', 'heading', 'live', 'persist', 'presets', 'preview', 'target', 'value'],
})
export class SamiThemeEditor {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiThemeChange']);
  }
}


import type { ThemeChangeDetail as ISamiThemeEditorThemeChangeDetail } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiThemeEditor extends Components.SamiThemeEditor {
  /**
   * Cada vez que cambia el tema.
   */
  samiThemeChange: EventEmitter<CustomEvent<ISamiThemeEditorThemeChangeDetail>>;
}


@ProxyCmp({
  inputs: ['size']
})
@Component({
  selector: 'sami-theme-toggle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['size'],
})
export class SamiThemeToggle {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiThemeChange']);
  }
}


export declare interface SamiThemeToggle extends Components.SamiThemeToggle {
  /**
   * Se emite al cambiar el tema.
   */
  samiThemeChange: EventEmitter<CustomEvent<'light' | 'dark'>>;
}


@ProxyCmp({
  inputs: ['code', 'date', 'gate', 'heading', 'holder', 'image', 'kind', 'layout', 'qrValue', 'row', 'seat', 'status', 'venue', 'zone']
})
@Component({
  selector: 'sami-ticket',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['code', 'date', 'gate', 'heading', 'holder', 'image', 'kind', 'layout', 'qrValue', 'row', 'seat', 'status', 'venue', 'zone'],
})
export class SamiTicket {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiTicket extends Components.SamiTicket {}


@ProxyCmp({
  inputs: ['checkoutLabel', 'currency', 'fewThreshold', 'heading', 'maxTotal', 'tickets', 'value']
})
@Component({
  selector: 'sami-ticket-selector',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['checkoutLabel', 'currency', 'fewThreshold', 'heading', 'maxTotal', 'tickets', 'value'],
})
export class SamiTicketSelector {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiCheckout']);
  }
}


import type { TicketLine as ISamiTicketSelectorTicketLine } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiTicketSelector extends Components.SamiTicketSelector {
  /**
   * Al cambiar cantidades.
   */
  samiChange: EventEmitter<CustomEvent<{ value: Record<string, number>; lines: [object Object][]; total: number; count: number }>>;
  /**
   * Al pulsar el botón.
   */
  samiCheckout: EventEmitter<CustomEvent<{ value: Record<string, number>; lines: [object Object][]; total: number; count: number }>>;
}


@ProxyCmp({
  inputs: ['disabled', 'error', 'hideLabel', 'hint', 'hourCycle', 'label', 'max', 'min', 'name', 'placeholder', 'required', 'size', 'step', 'value']
})
@Component({
  selector: 'sami-time-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'error', 'hideLabel', 'hint', 'hourCycle', 'label', 'max', 'min', 'name', 'placeholder', 'required', 'size', 'step', 'value'],
})
export class SamiTimePicker {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiTimePicker extends Components.SamiTimePicker {
  /**
   * Se emite al elegir o escribir una hora válida; detalle "HH:MM" (o "" al borrar).
   */
  samiChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['at', 'decimals', 'label', 'periods']
})
@Component({
  selector: 'sami-time-progress',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['at', 'decimals', 'label', 'periods'],
})
export class SamiTimeProgress {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiTimeProgress extends Components.SamiTimeProgress {}


@ProxyCmp({
  inputs: ['closedDays', 'days', 'disabled', 'error', 'from', 'hideLabel', 'hint', 'hourCycle', 'interval', 'label', 'min', 'name', 'start', 'taken', 'to', 'value']
})
@Component({
  selector: 'sami-time-slots',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['closedDays', 'days', 'disabled', 'error', 'from', 'hideLabel', 'hint', 'hourCycle', 'interval', 'label', 'min', 'name', 'start', 'taken', 'to', 'value'],
})
export class SamiTimeSlots {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange', 'samiDayChange']);
  }
}


export declare interface SamiTimeSlots extends Components.SamiTimeSlots {
  /**
   * Al elegir una hora; detalle: «AAAA-MM-DDTHH:MM».
   */
  samiChange: EventEmitter<CustomEvent<string>>;
  /**
   * Al cambiar de día; detalle: «AAAA-MM-DD».
   */
  samiDayChange: EventEmitter<CustomEvent<string>>;
}


@ProxyCmp({
  inputs: ['compact', 'emptyText', 'items']
})
@Component({
  selector: 'sami-timeline',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['compact', 'emptyText', 'items'],
})
export class SamiTimeline {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiTimeline extends Components.SamiTimeline {}


@ProxyCmp({
  inputs: ['max', 'position'],
  methods: ['present', 'update', 'dismiss']
})
@Component({
  selector: 'sami-toaster',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['max', 'position'],
})
export class SamiToaster {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiToaster extends Components.SamiToaster {}


@ProxyCmp({
  inputs: ['attribute', 'disabled', 'icon', 'iconOnly', 'iconPressed', 'label', 'labelPressed', 'pressed', 'size', 'target', 'value']
})
@Component({
  selector: 'sami-toggle-button',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['attribute', 'disabled', 'icon', 'iconOnly', 'iconPressed', 'label', 'labelPressed', 'pressed', 'size', 'target', 'value'],
})
export class SamiToggleButton {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiToggleButton extends Components.SamiToggleButton {
  /**
   * Cambio de estado; detalle: pulsado.
   */
  samiChange: EventEmitter<CustomEvent<boolean>>;
}


@ProxyCmp({
  inputs: ['kind', 'label', 'sample', 'tokens']
})
@Component({
  selector: 'sami-token-scale',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['kind', 'label', 'sample', 'tokens'],
})
export class SamiTokenScale {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiTokenScale extends Components.SamiTokenScale {}


@ProxyCmp({
  inputs: ['heading', 'themes', 'tokens'],
  methods: ['refresh']
})
@Component({
  selector: 'sami-token-swatches',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['heading', 'themes', 'tokens'],
})
export class SamiTokenSwatches {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiTokenSwatches extends Components.SamiTokenSwatches {}


@ProxyCmp({
  inputs: ['back', 'backHref', 'backLabel', 'heading', 'headingLevel', 'sticky']
})
@Component({
  selector: 'sami-toolbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['back', 'backHref', 'backLabel', 'heading', 'headingLevel', 'sticky'],
})
export class SamiToolbar {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiBack']);
  }
}


export declare interface SamiToolbar extends Components.SamiToolbar {
  /**
   * Pulsar atrás. Cancelable: con `preventDefault()` no se navega.
   */
  samiBack: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['delay', 'describe', 'placement', 'text']
})
@Component({
  selector: 'sami-tooltip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['delay', 'describe', 'placement', 'text'],
})
export class SamiTooltip {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiTooltip extends Components.SamiTooltip {}


@ProxyCmp({
  inputs: ['menuLabel', 'menuPlacement', 'mobileOnly', 'searchLabel', 'searchPlacement']
})
@Component({
  selector: 'sami-topbar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['menuLabel', 'menuPlacement', 'mobileOnly', 'searchLabel', 'searchPlacement'],
})
export class SamiTopbar {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiToggleSidebar', 'samiOpenCommand']);
  }
}


export declare interface SamiTopbar extends Components.SamiTopbar {
  /**
   * Pide abrir/cerrar la navegación lateral (lo escucha sami-app-shell).
   */
  samiToggleSidebar: EventEmitter<CustomEvent<void>>;
  /**
   * Pide abrir la paleta de comandos (lo escucha sami-command-palette).
   */
  samiOpenCommand: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['autoStart', 'dismissLabel', 'doneLabel', 'hideBack', 'index', 'open', 'spotlight', 'steps', 'storageKey', 'variant', 'width'],
  methods: ['start', 'next', 'prev', 'close', 'resetSeen']
})
@Component({
  selector: 'sami-tour',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['autoStart', 'dismissLabel', 'doneLabel', 'hideBack', 'index', 'open', 'spotlight', 'steps', 'storageKey', 'variant', 'width'],
})
export class SamiTour {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiStepChange', 'samiFinish', 'samiDismiss', 'samiAction', 'samiOpen', 'samiClose']);
  }
}


import type { TourStep as ISamiTourTourStep } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiTour extends Components.SamiTour {
  /**
   * Cambio de paso; detalle: índice y paso.
   */
  samiStepChange: EventEmitter<CustomEvent<{ index: number; step: [object Object] }>>;
  /**
   * Se completó (último paso).
   */
  samiFinish: EventEmitter<CustomEvent<void>>;
  /**
   * Se descartó («Ahora no», X o Esc); detalle: paso en el que estaba.
   */
  samiDismiss: EventEmitter<CustomEvent<{ index: number }>>;
  /**
   * Botón principal de un paso con `actionLabel`; detalle: índice y paso.
   */
  samiAction: EventEmitter<CustomEvent<{ index: number; step: [object Object] }>>;
  /**
   * Abierto o cerrado (como los demás diálogos de SAMI).
   */
  samiOpen: EventEmitter<CustomEvent<void>>;

  samiClose: EventEmitter<CustomEvent<void>>;
}


@ProxyCmp({
  inputs: ['disabled', 'error', 'filterable', 'height', 'hint', 'label', 'name', 'options', 'sourceLabel', 'targetLabel', 'value']
})
@Component({
  selector: 'sami-transfer',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['disabled', 'error', 'filterable', 'height', 'hint', 'label', 'name', 'options', 'sourceLabel', 'targetLabel', 'value'],
})
export class SamiTransfer {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiTransfer extends Components.SamiTransfer {
  /**
   * Se emite al pasar elementos: la lista de la derecha completa.
   */
  samiChange: EventEmitter<CustomEvent<string[]>>;
}


@ProxyCmp({
  inputs: ['checkable', 'checked', 'expanded', 'filterPlaceholder', 'filterable', 'guides', 'items', 'label', 'selected', 'variant']
})
@Component({
  selector: 'sami-tree',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['checkable', 'checked', 'expanded', 'filterPlaceholder', 'filterable', 'guides', 'items', 'label', 'selected', 'variant'],
})
export class SamiTree {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiSelect', 'samiToggle', 'samiCheck', 'samiLoad']);
  }
}


import type { TreeItem as ISamiTreeTreeItem } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiTree extends Components.SamiTree {
  /**
   * Se eligió un nodo.
   */
  samiSelect: EventEmitter<CustomEvent<ISamiTreeTreeItem>>;
  /**
   * Se abrió o cerró un nodo.
   */
  samiToggle: EventEmitter<CustomEvent<{ id: string; expanded: boolean }>>;
  /**
   * Cambió la selección por casillas; detalle: ids de las hojas marcadas.
   */
  samiCheck: EventEmitter<CustomEvent<string[]>>;
  /**
   * Se abrió un nodo `lazy` sin hijos: cárgalos y asígnalos en `items`.
   */
  samiLoad: EventEmitter<CustomEvent<ISamiTreeTreeItem>>;
}


@ProxyCmp({
  inputs: ['compact', 'description', 'heading', 'href', 'label', 'linkLabel', 'max', 'tone', 'value', 'valueText']
})
@Component({
  selector: 'sami-usage-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['compact', 'description', 'heading', 'href', 'label', 'linkLabel', 'max', 'tone', 'value', 'valueText'],
})
export class SamiUsageCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiUsageCard extends Components.SamiUsageCard {}


@ProxyCmp({
  inputs: ['badge', 'channel', 'channelAvatar', 'duration', 'heading', 'href', 'layout', 'live', 'progress', 'published', 'thumbnail', 'verified', 'views']
})
@Component({
  selector: 'sami-video-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['badge', 'channel', 'channelAvatar', 'duration', 'heading', 'href', 'layout', 'live', 'progress', 'published', 'thumbnail', 'verified', 'views'],
})
export class SamiVideoCard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiVideoCard extends Components.SamiVideoCard {}


@ProxyCmp({
  inputs: ['decimal', 'disabled', 'enterKey', 'heading', 'label', 'layout', 'masked', 'maxlength', 'shuffle', 'size', 'target', 'value'],
  methods: ['clear', 'getValue', 'reshuffle']
})
@Component({
  selector: 'sami-virtual-keyboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['decimal', 'disabled', 'enterKey', 'heading', 'label', 'layout', 'masked', 'maxlength', 'shuffle', 'size', 'target', 'value'],
})
export class SamiVirtualKeyboard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiKey', 'samiInput', 'samiEnter']);
  }
}


export declare interface SamiVirtualKeyboard extends Components.SamiVirtualKeyboard {
  /**
   * Cada tecla pulsada: el carácter o `Backspace`, `Enter`.
   */
  samiKey: EventEmitter<CustomEvent<{ key: string }>>;
  /**
   * El texto cambió.
   */
  samiInput: EventEmitter<CustomEvent<{ value: string }>>;
  /**
   * Se pulsó Intro (en un `textarea` además escribe un salto de línea).
   */
  samiEnter: EventEmitter<CustomEvent<{ value: string }>>;
}


@ProxyCmp({
  inputs: ['defaultRange', 'disabled', 'hideLabel', 'hint', 'label', 'maxRanges', 'name', 'step', 'value']
})
@Component({
  selector: 'sami-weekly-hours',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['defaultRange', 'disabled', 'hideLabel', 'hint', 'label', 'maxRanges', 'name', 'step', 'value'],
})
export class SamiWeeklyHours {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


import type { WeeklyHoursValue as ISamiWeeklyHoursWeeklyHoursValue } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiWeeklyHours extends Components.SamiWeeklyHours {
  /**
   * Al cambiar cualquier día; detalle: el horario completo.
   */
  samiChange: EventEmitter<CustomEvent<ISamiWeeklyHoursWeeklyHoursValue>>;
}


@ProxyCmp({
  inputs: ['columns', 'label', 'visibleRows'],
  methods: ['getValues', 'setValue']
})
@Component({
  selector: 'sami-wheel-picker',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['columns', 'label', 'visibleRows'],
})
export class SamiWheelPicker {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


export declare interface SamiWheelPicker extends Components.SamiWheelPicker {
  /**
   * Se emite al detenerse en otra opción: `{ name, value, values }`.
   */
  samiChange: EventEmitter<CustomEvent<{ name: string; value: string; values: Record<string, string> }>>;
}


@ProxyCmp({
  inputs: ['filename', 'grid', 'height', 'label', 'minimap', 'readonly', 'snap', 'storageKey', 'value'],
  methods: ['getElements', 'setElements', 'clear', 'zoomToFit', 'insertTemplate', 'exportSvg', 'exportPng', 'exportPdf', 'exportHtml', 'exportDrawio', 'exportMermaid', 'importFile', 'importText']
})
@Component({
  selector: 'sami-whiteboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['filename', 'grid', 'height', 'label', 'minimap', 'readonly', 'snap', 'storageKey', 'value'],
})
export class SamiWhiteboard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiChange']);
  }
}


import type { WbElement as ISamiWhiteboardWbElement } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiWhiteboard extends Components.SamiWhiteboard {
  /**
   * Al cambiar el dibujo.
   */
  samiChange: EventEmitter<CustomEvent<{ elements: [object Object][] }>>;
}


@ProxyCmp({
  inputs: ['backLabel', 'current', 'label', 'linear', 'nextLabel', 'submitLabel'],
  methods: ['validateStep', 'goTo', 'next', 'back', 'getData', 'submit']
})
@Component({
  selector: 'sami-wizard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['backLabel', 'current', 'label', 'linear', 'nextLabel', 'submitLabel'],
})
export class SamiWizard {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
    proxyOutputs(this, this.el, ['samiStepChange', 'samiSubmit']);
  }
}


import type { WizardStepChange as ISamiWizardWizardStepChange } from '@jersson-arrivasplata-rojas/sami';
import type { WizardSubmit as ISamiWizardWizardSubmit } from '@jersson-arrivasplata-rojas/sami';

export declare interface SamiWizard extends Components.SamiWizard {
  /**
   * Al cambiar de paso.
   */
  samiStepChange: EventEmitter<CustomEvent<ISamiWizardWizardStepChange>>;
  /**
   * Al pulsar «Enviar» con el último paso válido.
   */
  samiSubmit: EventEmitter<CustomEvent<ISamiWizardWizardSubmit>>;
}


@ProxyCmp({
  inputs: ['at', 'hour12', 'label', 'seconds', 'showLocal', 'zones']
})
@Component({
  selector: 'sami-world-clock',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: '<ng-content></ng-content>',
  // eslint-disable-next-line @angular-eslint/no-inputs-metadata-property
  inputs: ['at', 'hour12', 'label', 'seconds', 'showLocal', 'zones'],
})
export class SamiWorldClock {
  protected el: HTMLElement;
  constructor(c: ChangeDetectorRef, r: ElementRef, protected z: NgZone) {
    c.detach();
    this.el = r.nativeElement;
  }
}


export declare interface SamiWorldClock extends Components.SamiWorldClock {}


