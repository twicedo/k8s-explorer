/**
 * Unified Design System for K8s Explorer
 * Single source of truth for all UI styling
 */

// Spacing scale (based on 4px base unit)
export const spacing = {
  0: '0',
  1: '0.125rem',  // 2px
  2: '0.25rem',   // 4px
  3: '0.375rem',  // 6px
  4: '0.5rem',    // 8px
  5: '0.625rem',  // 10px
  6: '0.75rem',   // 12px
  8: '1rem',      // 16px
  10: '1.25rem',  // 20px
  12: '1.5rem',   // 24px
  16: '2rem',     // 32px
  20: '2.5rem',   // 40px
  24: '3rem',     // 48px
} as const;

// Border radius scale
export const radius = {
  none: '0',
  sm: '0.25rem',   // 4px
  md: '0.375rem',  // 6px
  lg: '0.5rem',    // 8px
  xl: '0.75rem',   // 12px
  '2xl': '1rem',   // 16px
  full: '9999px',
} as const;

// Typography scale
export const typography = {
  // Display
  display: { fontSize: '1.25rem', lineHeight: '1.3', fontWeight: '500' },  // 20px
  // Headings
  h1: { fontSize: '1rem', lineHeight: '1.4', fontWeight: '600' },           // 16px
  h2: { fontSize: '0.875rem', lineHeight: '1.4', fontWeight: '600' },       // 14px
  h3: { fontSize: '0.75rem', lineHeight: '1.5', fontWeight: '600' },        // 12px
  // Body
  bodyLg: { fontSize: '0.875rem', lineHeight: '1.6', fontWeight: '400' },   // 14px
  body: { fontSize: '0.8125rem', lineHeight: '1.6', fontWeight: '400' },    // 13px
  bodySm: { fontSize: '0.75rem', lineHeight: '1.5', fontWeight: '400' },    // 12px
  // Mono
  monoLg: { fontSize: '0.8125rem', lineHeight: '1.6', fontWeight: '400', fontFamily: 'var(--font-mono)' },
  mono: { fontSize: '0.75rem', lineHeight: '1.6', fontWeight: '400', fontFamily: 'var(--font-mono)' },
  monoSm: { fontSize: '0.6875rem', lineHeight: '1.5', fontWeight: '400', fontFamily: 'var(--font-mono)' },
  // Label
  label: { fontSize: '0.6875rem', lineHeight: '1.4', fontWeight: '500', letterSpacing: '0.05em', textTransform: 'uppercase' },
} as const;

// Shadow scale
export const shadows = {
  none: 'none',
  sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
  md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
  xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
  '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  inner: 'inset 0 2px 4px 0 rgb(0 0 0 / 0.05)',
  glow: '0 0 20px var(--accent-blue), 0 0 40px var(--accent-blue) / 30',
  'glow-sm': '0 0 10px var(--accent-blue) / 50',
  'glow-green': '0 0 20px var(--accent-green), 0 0 40px var(--accent-green) / 30',
  'glow-red': '0 0 20px var(--accent-red), 0 0 40px var(--accent-red) / 30',
} as const;

// Animation durations
export const duration = {
  instant: '0ms',
  fast: '120ms',
  normal: '200ms',
  slow: '350ms',
  layout: '600ms',
} as const;

// Easing functions
export const easing = {
  'ease-out-expo': 'cubic-bezier(0.19, 1, 0.22, 1)',
  'ease-spring': 'cubic-bezier(0.34, 1.56, 0.64, 1)',
  'ease-standard': 'cubic-bezier(0.4, 0, 0.2, 1)',
  'ease-sharp': 'cubic-bezier(0.4, 0, 1, 1)',
} as const;

// Z-index scale
export const zIndex = {
  hide: -1,
  base: 0,
  dropdown: 100,
  sticky: 200,
  sidebar: 300,
  header: 300,
  modal: 400,
  popover: 500,
  tooltip: 600,
  toast: 700,
} as const;

// Breakpoints
export const breakpoints = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
} as const;

// Component variants
export const variants = {
  // Button variants
  button: {
    primary: {
      base: 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-accent-blue focus:ring-offset-2 focus:ring-offset-bg-primary disabled:opacity-50 disabled:cursor-not-allowed',
      default: 'bg-accent-blue text-bg-primary hover:bg-accent-blue/90 active:bg-accent-blue',
      sm: 'px-2.5 py-1 text-body-sm rounded-md',
      md: 'px-3 py-1.5 text-body-sm rounded-md',
      lg: 'px-4 py-2 text-body rounded-lg',
    },
    secondary: {
      base: 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-border-emphasis focus:ring-offset-2 focus:ring-offset-bg-primary disabled:opacity-50 disabled:cursor-not-allowed',
      default: 'bg-bg-tertiary text-fg-primary hover:bg-bg-tertiary/80 active:bg-bg-tertiary border border-border-subtle',
      sm: 'px-2.5 py-1 text-body-sm rounded-md',
      md: 'px-3 py-1.5 text-body-sm rounded-md',
      lg: 'px-4 py-2 text-body rounded-lg',
    },
    ghost: {
      base: 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-border-emphasis focus:ring-offset-2 focus:ring-offset-bg-primary disabled:opacity-50 disabled:cursor-not-allowed',
      default: 'text-fg-secondary hover:text-fg-primary hover:bg-bg-tertiary active:bg-bg-tertiary',
      sm: 'px-2.5 py-1 text-body-sm rounded-md',
      md: 'px-3 py-1.5 text-body-sm rounded-md',
      lg: 'px-4 py-2 text-body rounded-lg',
    },
    icon: {
      base: 'inline-flex items-center justify-center transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-border-emphasis focus:ring-offset-2 focus:ring-offset-bg-primary disabled:opacity-50 disabled:cursor-not-allowed',
      default: 'text-fg-secondary hover:text-fg-primary hover:bg-bg-tertiary active:bg-bg-tertiary rounded-lg',
      sm: 'p-1',
      md: 'p-1.5',
      lg: 'p-2',
    },
    danger: {
      base: 'inline-flex items-center justify-center gap-2 font-medium transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-accent-red focus:ring-offset-2 focus:ring-offset-bg-primary disabled:opacity-50 disabled:cursor-not-allowed',
      default: 'bg-accent-red text-bg-primary hover:bg-accent-red/90 active:bg-accent-red',
      sm: 'px-2.5 py-1 text-body-sm rounded-md',
      md: 'px-3 py-1.5 text-body-sm rounded-md',
      lg: 'px-4 py-2 text-body rounded-lg',
    },
  },

  // Panel variants
  panel: {
    default: 'glass rounded-xl shadow-xl border border-border-subtle',
    elevated: 'glass rounded-xl shadow-2xl border border-border-emphasis',
    flush: 'bg-bg-secondary rounded-xl border border-border-subtle',
    card: 'bg-bg-tertiary rounded-lg border border-border-subtle shadow-md',
  },

  // Input variants
  input: {
    default: 'w-full px-3 py-2 text-body bg-bg-tertiary border border-border-subtle rounded-lg placeholder-fg-muted transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-accent-blue focus:border-transparent',
    sm: 'w-full px-2.5 py-1.5 text-body-sm bg-bg-tertiary border border-border-subtle rounded-md placeholder-fg-muted transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-accent-blue focus:border-transparent',
    lg: 'w-full px-4 py-2.5 text-body-lg bg-bg-tertiary border border-border-subtle rounded-xl placeholder-fg-muted transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-accent-blue focus:border-transparent',
    search: 'w-full pl-10 pr-10 py-2.5 text-body bg-bg-tertiary border border-border-subtle rounded-lg placeholder-fg-muted transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-accent-blue focus:border-transparent',
  },

  // Badge variants
  badge: {
    default: 'inline-flex items-center gap-1 px-2 py-0.5 text-label rounded-full font-medium',
    primary: 'bg-accent-blue/20 text-accent-blue',
    success: 'bg-accent-green/20 text-accent-green',
    warning: 'bg-accent-yellow/20 text-accent-yellow',
    danger: 'bg-accent-red/20 text-accent-red',
    neutral: 'bg-bg-tertiary text-fg-secondary',
    outline: 'bg-transparent border border-border-subtle text-fg-secondary',
  },

  // Tab variants
  tab: {
    default: 'flex items-center gap-1.5 px-3 py-2 text-body-sm font-medium border-b-2 transition-colors whitespace-nowrap',
    active: 'border-accent-blue text-accent-blue',
    inactive: 'border-transparent text-fg-secondary hover:text-fg-primary hover:bg-bg-tertiary',
  },

  // Dropdown/menu variants
  dropdown: {
    container: 'glass rounded-lg border border-border-subtle shadow-xl py-1 z-50',
    header: 'px-3 py-2 border-b border-border-subtle flex items-center justify-between',
    item: 'flex items-center gap-2 px-2 py-1.5 rounded hover:bg-bg-tertiary cursor-pointer transition-colors',
    divider: 'border-t border-border-subtle my-1',
  },

  // Tooltip
  tooltip: 'absolute z-50 px-3 py-2 text-body-sm bg-bg-tertiary border border-border-emphasis rounded-md shadow-xl glass',

  // Scrollbar
  scrollbar: 'scrollbar-thin scrollbar-track-bg-primary scrollbar-thumb-border-subtle scrollbar-thumb-hover:border-emphasis',

  // Glass effect
  glass: 'bg-bg-secondary/80 backdrop-blur-sm border border-border-subtle',
  glassStrong: 'bg-bg-secondary/90 backdrop-blur-md border border-border-emphasis',

  // Layout
  layout: {
    sidebarWidth: '18rem', // 288px
    headerHeight: '3.5rem', // 56px
    panelMinWidth: '7rem', // 112px
    panelMaxWidth: '15rem', // 240px
  },
} as const;

// CSS-in-JS helper for consistent styles
export const css = {
  // Flex utilities
  flexCenter: { display: 'flex', alignItems: 'center', justifyContent: 'center' },
  flexBetween: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  flexStart: { display: 'flex', alignItems: 'center', justifyContent: 'flex-start' },
  flexCol: { display: 'flex', flexDirection: 'column' },
  flexColCenter: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' },

  // Text utilities
  truncate: { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  textBalance: { textWrap: 'balance' },

  // Position
  absoluteCenter: { position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)' },
  absoluteTopRight: { position: 'absolute', top: 0, right: 0 },
  absoluteBottomLeft: { position: 'absolute', bottom: 0, left: 0 },

  // Glass panels
  glassPanel: {
    backgroundColor: 'var(--bg-secondary)',
    opacity: 0.8,
    backdropFilter: 'blur(8px)',
    WebkitBackdropFilter: 'blur(8px)',
    border: '1px solid var(--border-subtle)',
    borderRadius: '0.75rem',
    boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  },
  glassPanelStrong: {
    backgroundColor: 'var(--bg-secondary)',
    opacity: 0.9,
    backdropFilter: 'blur(12px)',
    WebkitBackdropFilter: 'blur(12px)',
    border: '1px solid var(--border-emphasis)',
    borderRadius: '0.75rem',
    boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  },

  // Scrollbar
  scrollbarThin: {
    scrollbarWidth: 'thin',
    scrollbarColor: 'var(--border-subtle) var(--bg-primary)',
  } as React.CSSProperties,

  // Focus visible
  focusVisible: {
    outline: 'none',
    ringWidth: '2px',
    ringColor: 'var(--accent-blue)',
    ringOffsetWidth: '2px',
    ringOffsetColor: 'var(--bg-primary)',
  },

  // Animations
  animateIn: { animation: 'fade-in 120ms ease-out-expo' },
  animateOut: { animation: 'fade-out 100ms ease-sharp' },

  // Selection
  selection: {
    backgroundColor: 'var(--accent-blue)',
    opacity: 0.3,
  },
} as const;

// Type exports for consumers
export type Spacing = keyof typeof spacing;
export type Radius = keyof typeof radius;
export type Typography = keyof typeof typography;
export type Shadow = keyof typeof shadows;
export type Duration = keyof typeof duration;
export type Easing = keyof typeof easing;
export type ZIndex = keyof typeof zIndex;
export type Breakpoint = keyof typeof breakpoints;
export type ButtonVariant = keyof typeof variants.button;
export type ButtonSize = 'sm' | 'md' | 'lg';
export type PanelVariant = keyof typeof variants.panel;
export type InputVariant = keyof typeof variants.input;
export type BadgeVariant = keyof typeof variants.badge;
export type TabVariant = 'active' | 'inactive';