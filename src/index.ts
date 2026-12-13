export { Components, JSX } from './components';

/* API pública de utilidades */
export { toast, showToast } from './utils/toast';
export { confirmDialog, alertDialog } from './utils/dialogs';
export type { ConfirmOptions } from './utils/dialogs';
export { passwordStrength } from './utils/password';
export type { ToastOptions, ToastTone } from './utils/toast';
export { registerIcons, iconNames } from './utils/icons';
export { formatValue, formatDelta, initials, plural, relativeTime } from './utils/format';
export type { ValueFormat } from './utils/format';
export type { ChartData, ChartSeries } from './utils/chart';
export type { NavGroup, NavItem } from './components/organims/nav/nav';
export type { PinPadShuffle } from './components/organims/pin-pad/pin-pad';
export type { VirtualKeyboardLayout, VirtualKeyboardShuffle } from './components/organims/virtual-keyboard/virtual-keyboard';
export type { SidebarVariant, SidebarWidth, SidebarMenuItem, SidebarWorkspace, SidebarState } from './components/organims/app-sidebar/app-sidebar';
export type { DataTableColumn, DataTableRow } from './components/organims/data-table/data-table';
export type { CommandItem } from './components/organims/command-palette/command-palette';
export type { SelectOption } from './components/atoms/fields/select/select';
export type { SegmentedOption } from './components/molecules/segmented/segmented';
export type { RadioOption } from './components/atoms/fields/radio-group/radio-group';
export type { TabItem } from './components/molecules/tabs-nav/tabs-nav';
export type { BreadcrumbItem } from './components/molecules/breadcrumbs/breadcrumbs';
export type { StepItem } from './components/molecules/stepper/stepper';
export type { TimelineItem } from './components/molecules/timeline/timeline';
export type { ComboboxOption } from './components/atoms/fields/combobox/combobox';
export type { ChipOption } from './components/molecules/chip-group/chip-group';
export type { AvatarGroupItem } from './components/molecules/avatar-group/avatar-group';
export type { SortableItem, SortableChange } from './components/molecules/sortable/sortable';
export type { KanbanColumn, KanbanCard, KanbanMove } from './components/organims/kanban/kanban';
export type { CalendarEvent, CalendarChange } from './components/organims/calendar/calendar';
export type { LightboxImage } from './components/organims/lightbox/lightbox';
export type { ChatMessage } from './components/organims/chat/chat';
export type { BottomNavItem } from './components/organims/bottom-nav/bottom-nav';
export type { ColorSwatch } from './components/atoms/fields/color-picker/color-picker';
export type { TreeItem } from './components/molecules/tree/tree';
export type { ListGroupItem } from './components/molecules/list-group/list-group';
export type { NavOverflowItem } from './components/molecules/nav-overflow/nav-overflow';
export type { ScrollspyItem } from './components/molecules/scrollspy/scrollspy';
export type { NavbarLink, NavbarSublink } from './components/organims/navbar/navbar';
export type { HeroStat } from './components/organims/hero/hero';
export type { ProcessStep } from './components/organims/process/process';
export type { FooterLink, FooterColumn } from './components/organims/site-footer/site-footer';
export type { WizardStepChange, WizardSubmit } from './components/organims/wizard/wizard';
export type { MapMarker } from './components/organims/map/map';
export { sanitizeHtml, safeUrl, relFor } from './utils/sanitize';
/* Idiomas: es, en y pt de serie; registerDictionary() añade otros */
export { t, getLocale, setLocale, registerDictionary, availableLocales, LOCALES, LOCALE_NAMES } from './utils/i18n';
export { parseTime } from './utils/time';
export { amountInWords, numberToWords } from './utils/words';

/* Utilidades del navegador (portapapeles, dispositivo, DOM, descargas, compartir, código): úsalas en vez de reescribirlas */
export { copyText, copyFrom, readCopySource, readClipboard } from './utils/clipboard';
export type { CopyOptions } from './utils/clipboard';
export { isMobile, isTouch, isIOS, isAndroid, isApple, isStandalone, prefersReducedMotion, prefersDark, matches, onMedia, deviceInfo, registerDeviceCheck, registerMobilePattern, browserName, osName } from './utils/device';
export type { DeviceInfo } from './utils/device';
export { byId, qs, qsa, cssEscape, normalizeText, filterElements } from './utils/dom';
export type { FilterOptions, FilterResult, FilterSource, FilterTarget, FilterMatch } from './utils/dom';
export { downloadBlob, downloadText, downloadDataUrl, dataUrlToBlob, canvasToBlob, downloadCanvas, timestampName, captureElement, downloadElementImage, registerCaptureRenderer, hasCaptureRenderer } from './utils/download';
export type { ImageOptions, CaptureOptions, CaptureRenderer } from './utils/download';
export { shareUrl, whatsappUrl, maskPhone, openShare, nativeShare, canNativeShare, registerShareNetwork, shareNetworks } from './utils/links';
export type { ShareNetwork, ShareNetworkDef, OpenShareOptions, NativeShareData } from './utils/links';
export { tokenize, dedent, formatHtml, highlight, highlightElement, highlightAll, registerLanguage } from './utils/code';
export type { CodeToken, CodeTokenType } from './utils/code';

/* Marca: un color → todos los tokens de acento (claro y oscuro), global o por bloque */
export { applyBrand, resetBrand, brandCss, brandTokens } from './utils/brand';
export type { BrandTokens, BrandTokenMap, BrandCssOptions, ApplyBrandOptions } from './utils/brand';
export { normalizeHex, contrastRatio, readableInk } from './utils/color';
/* Tema completo (UI theme): marca, neutros, estados, tipografía, radios, bordes, sombras y densidad; lo edita sami-theme-editor */
export { applyTheme, resetTheme, themeCss, themeJs, themeTokens, inkTokens, THEME_INKS, diffTheme, normalizeTheme, saveTheme, loadTheme, restoreTheme, THEME_DEFAULTS, THEME_PRESETS, THEME_FONTS } from './utils/theme';
export type { ThemeConfig, ThemeTokens, ThemeCssOptions, ApplyThemeOptions, ThemeNeutral, ThemeShadow, ThemeMotion, TokenMap } from './utils/theme';
export { BASE_TONES, STATUS_CATEGORIES, statusDef, isStatus, resolveTone, statusIcon, statusLabel, statusUrgent, statusBusy, statusList, registerStatus } from './utils/status';
export type { BaseTone, SamiStatus, SeverityStatus, OperationStatus, InteractionStatus, AvailabilityStatus, NoveltyStatus, SecurityStatus, StatusCategory, StatusDef, ToneOrStatus } from './utils/status';
export type { ThemeChangeDetail, ThemeExportScope, ThemeExportFormat } from './components/organims/theme-editor/theme-editor';
/* Microfrontends: bus de eventos entre apps, pestañas e iframes */
export { createBus } from './utils/bus';
export type { SamiBus, SamiBusApi, BusHandler, BusMeta, BusOptions, OnOptions, RequestOptions, ReplyHandler } from './utils/bus';
export { syncDocument, LANG_TOPIC, THEME_TOPIC, DOCUMENT_TOPIC } from './utils/sync-document';
export type { SyncDocumentOptions } from './utils/sync-document';
/* Validación con pattern y patrones listos */
export { matchesPattern, patternError, PATTERNS } from './utils/pattern';
export { fieldError, invalidFields, validateFields, validationMode, shouldValidate } from './utils/validation';
export type { ValidationMode, FieldRules } from './utils/validation';
/* Calculadora (motor puro, también sin el componente) */
export { evaluate as calcEvaluate, press as calcPress } from './utils/calc';
export type { CalcToken } from './utils/calc';
export type { CalculatorDetail, CalculatorShuffle } from './components/organims/calculator/calculator';

/* Conversión de archivos (la usa sami-file-converter; también sirve sin el componente) */
export { convertFile, detectKind, targetsFor, registerConverter, registerPdfEngine, hasPdfEngine, imagesToPdf, mergeImagesToPdf, ConvertError } from './utils/convert';
export type { FileKind, TargetFormat, ConvertOptions, ConvertResult } from './utils/convert';
export type { CartItem, CartTotals } from './components/organims/cart/cart';
export type { ProductOptionGroup, ProductOption, ProductOptionsDetail } from './components/organims/product-options/product-options';
export type { PromoResult } from './components/molecules/promo-code/promo-code';
export type { TrackerStep, Courier } from './components/organims/order-tracker/order-tracker';
export type { PricingPlan, PlanFeature } from './components/organims/pricing/pricing';
export type { FactItem } from './components/molecules/facts/facts';
export type { FabAction } from './components/molecules/fab/fab';
export type { CookieCategory, CookieConsentValue } from './components/molecules/cookie-consent/cookie-consent';
export type { LoanResult } from './components/organims/loan-calculator/loan-calculator';
export type { ConversionDetail } from './components/organims/currency-converter/currency-converter';
export type { CurriculumModule, Lesson } from './components/organims/curriculum/curriculum';
export type { QuizQuestion, QuizResult } from './components/organims/quiz/quiz';
export type { CommentItem, CommentUser } from './components/organims/comments/comments';
export type { SeatZone, SeatRow } from './components/organims/seat-map/seat-map';
export type { TicketType } from './components/organims/ticket-selector/ticket-selector';
export type { WbElement, WbExportFormat, WbRoute, WbSide } from './components/organims/whiteboard/whiteboard';
export type { WorldClockZone } from './components/molecules/world-clock/world-clock';
export type { StopwatchLap } from './components/molecules/stopwatch/stopwatch';
export type { SystemStatusItem } from './components/molecules/system-status/system-status';
// Hora y fechas para widgets: zonas horarias, semanas ISO, avance del día/año, duraciones
export { onTick, isTimeZone, localTimeZone, zoneParts, zoneOffset, zoneDiff, formatZoneDiff, zoneName, zoneCity, zoneTime, zoneDate, isNight, isoWeek, dayOfYear, isLeapYear, daysInMonth, periodProgress, formatDuration } from './utils/clock';
export type { TimeFormatOptions, TimePeriod } from './utils/clock';
// Diagramas: Mermaid → pizarra, draw.io / Excalidraw ida y vuelta, pizarra guardada dentro de PNG/SVG
export { MermaidError, extractMermaid, looksLikeMermaid, parseMermaid, mermaidToElements } from './utils/mermaid';
export type { MermaidDirection, MermaidOptions } from './utils/mermaid';
export { wbDocument, embedInSvg, readSvgState, embedInPng, readPngState, toDrawio, fromDrawio, parseDrawioStyle, looksLikeDrawio, looksLikeExcalidraw, fromExcalidraw, toMermaid } from './utils/diagram-io';
export type { WbDocument, DrawioExportOptions } from './utils/diagram-io';
// Móvil e híbridas: modo iOS/Material, áreas seguras, hápticos, botón atrás y teclado (Capacitor, Cordova, PWA)
export { applyPlatform, platformInfo, detectMode, nativePlatform, isNativeApp, nativePlugin, haptic, onBackButton, handleBackButton, watchKeyboard, resetPlatform } from './utils/platform';
export type { SamiMode, SamiPlatform, HapticKind, PlatformInfo } from './utils/platform';
export { actionSheet } from './utils/action-sheet';
export type { ActionSheetOptions } from './utils/action-sheet';
export type { ActionSheetButton, ActionSheetResult } from './components/mobile/action-sheet/action-sheet';
export type { SlidingAction, SlidingSide } from './components/mobile/item-sliding/item-sliding';
export { loading } from './utils/loading';
// Barra lateral en sitios de varias páginas: conserva scroll y foco al cambiar de página
export { rememberNav, scrollContainer } from './utils/nav-memory';
export type { RememberNavOptions, NavMemory } from './utils/nav-memory';
export type { LoadingController } from './utils/loading';
export type { WheelColumn, WheelOption } from './components/mobile/wheel-picker/wheel-picker';
export type { NavChange } from './components/mobile/nav-stack/nav-stack';
export type { ScanResult } from './components/mobile/barcode-scanner/barcode-scanner';
export type { OnboardingSlide } from './components/mobile/onboarding/onboarding';
