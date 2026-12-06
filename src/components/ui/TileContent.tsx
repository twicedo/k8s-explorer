import { memo, forwardRef, type HTMLAttributes, type ForwardRefExoticComponent, type RefAttributes } from 'react';
import { cn } from '../../utils/helpers';
import { ChevronRight } from 'lucide-react';

export interface TileProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'outlined' | 'ghost' | 'interactive';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  radius?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
  shadow?: 'none' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  hover?: boolean;
  pressable?: boolean;
  selected?: boolean;
  asChild?: boolean;
}

const paddingStyles = {
  none: '',
  sm: 'p-3',
  md: 'p-4',
  lg: 'p-6',
  xl: 'p-8',
};

const radiusStyles = {
  none: 'rounded-none',
  sm: 'rounded-sm',
  md: 'rounded-md',
  lg: 'rounded-lg',
  xl: 'rounded-xl',
  full: 'rounded-full',
};

const shadowStyles = {
  none: '',
  sm: 'shadow-sm',
  md: 'shadow-md',
  lg: 'shadow-lg',
  xl: 'shadow-xl',
  '2xl': 'shadow-2xl',
};

const variantStyles = {
  default: 'bg-bg-secondary border border-border-subtle',
  elevated: 'bg-bg-secondary/95 backdrop-blur-sm border border-border-emphasis shadow-xl',
  outlined: 'bg-transparent border-2 border-border-emphasis',
  ghost: 'bg-transparent border-none',
  interactive: 'bg-bg-secondary border border-border-subtle hover:border-accent-blue/50 hover:bg-bg-hover transition-all duration-fast',
};

export const Tile = memo(
  forwardRef<HTMLDivElement, TileProps>(
    (
      {
        className,
        variant = 'default',
        padding = 'md',
        radius = 'lg',
        shadow = 'none',
        hover = false,
        pressable = false,
        selected = false,
        asChild = false,
        children,
        style,
        ...props
      },
      ref
    ) => {
      const isInteractive = hover || pressable || selected;

      return (
        <div
          ref={ref}
          className={cn(
            'relative flex flex-col',
            variantStyles[variant],
            paddingStyles[padding],
            radiusStyles[radius],
            shadowStyles[shadow],
            isInteractive && 'transition-all duration-fast cursor-pointer',
            hover && 'hover:shadow-lg hover:-translate-y-0.5 hover:border-accent-blue/30',
            pressable && 'active:scale-[0.98] active:shadow-sm',
            selected && 'border-accent-blue ring-2 ring-accent-blue/20 bg-accent-blue/5',
            className
          )}
          style={style}
          {...props}
        >
          {children}
        </div>
      );
    }
  )
) as ForwardRefExoticComponent<TileProps & RefAttributes<HTMLDivElement>>;

Tile.displayName = 'Tile';

export interface TileHeaderProps extends HTMLAttributes<HTMLDivElement> {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  badge?: React.ReactNode;
}

export const TileHeader = memo(function TileHeader({
  className,
  title,
  subtitle,
  icon,
  action,
  badge,
  ...props
}: TileHeaderProps) {
  return (
    <div
      className={cn(
        'flex items-start justify-between gap-4 mb-4',
        className
      )}
      {...props}
    >
      <div className="flex items-start gap-3 flex-1 min-w-0">
        {icon && (
          <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-accent-blue/10 flex items-center justify-center text-accent-blue">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <h3 className="text-h2 font-semibold text-fg-primary truncate">{title}</h3>
          {subtitle && <p className="text-body-sm text-fg-muted mt-0.5">{subtitle}</p>}
          {badge && <div className="mt-2">{badge}</div>}
        </div>
      </div>
      {action && <div className="flex-shrink-0">{action}</div>}
    </div>
  );
});

TileHeader.displayName = 'TileHeader';

export interface TileSectionProps extends HTMLAttributes<HTMLDivElement> {
  title?: string;
  divided?: boolean;
}

export const TileSection = memo(function TileSection({
  className,
  title,
  divided = false,
  children,
  ...props
}: TileSectionProps) {
  return (
    <div className={cn('space-y-3', divided && 'divide-y divide-border-subtle', className)} {...props}>
      {title && (
        <h4 className="text-label text-fg-muted uppercase tracking-wider px-1">
          {title}
        </h4>
      )}
      <div className="space-y-2">{children}</div>
    </div>
  );
});

TileSection.displayName = 'TileSection';

export interface TileRowProps extends HTMLAttributes<HTMLDivElement> {
  justify?: 'start' | 'center' | 'end' | 'between' | 'around';
  align?: 'start' | 'center' | 'end' | 'stretch';
  gap?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  wrap?: boolean;
}

const gapStyles = {
  none: 'gap-0',
  sm: 'gap-2',
  md: 'gap-3',
  lg: 'gap-4',
  xl: 'gap-6',
};

export const TileRow = memo(function TileRow({
  className,
  justify = 'start',
  align = 'center',
  gap = 'md',
  wrap = true,
  children,
  ...props
}: TileRowProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap',
        `justify-${justify}`,
        `items-${align}`,
        gapStyles[gap],
        !wrap && 'flex-nowrap',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

TileRow.displayName = 'TileRow';

export interface TileGridProps extends HTMLAttributes<HTMLDivElement> {
  columns?: 1 | 2 | 3 | 4 | 'auto';
  gap?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
}

const gridColumns = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 sm:grid-cols-2',
  3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
  4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  auto: 'grid-cols-[repeat(auto-fill,minmax(280px,1fr))]',
};

export const TileGrid = memo(function TileGrid({
  className,
  columns = 'auto',
  gap = 'md',
  children,
  ...props
}: TileGridProps) {
  return (
    <div
      className={cn(
        'grid',
        gridColumns[columns],
        gapStyles[gap],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

TileGrid.displayName = 'TileGrid';

export interface TileContentProps {
  children: React.ReactNode;
  className?: string;
}

export const TileContent = memo(function TileContent({
  children,
  className,
}: TileContentProps) {
  return (
    <div className={cn('flex-1 min-h-0', className)}>
      {children}
    </div>
  );
});

TileContent.displayName = 'TileContent';

export interface TileFooterProps extends HTMLAttributes<HTMLDivElement> {
  divided?: boolean;
}

export const TileFooter = memo(function TileFooter({
  className,
  divided = true,
  children,
  ...props
}: TileFooterProps) {
  return (
    <div
      className={cn(
        'flex items-center justify-between gap-4 mt-4 pt-4',
        divided && 'border-t border-border-subtle',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

TileFooter.displayName = 'TileFooter';

export interface TileActionProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  icon?: React.ReactNode;
  iconRight?: React.ReactNode;
  loading?: boolean;
}

export const TileAction = memo(function TileAction({
  className,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  loading,
  disabled,
  children,
  ...props
}: TileActionProps) {
  const variants = {
    primary: 'bg-accent-blue text-bg-primary hover:bg-accent-blue/90 focus:ring-accent-blue',
    secondary: 'bg-bg-tertiary text-fg-primary border border-border-subtle hover:bg-bg-hover focus:ring-border-emphasis',
    ghost: 'text-fg-secondary hover:text-fg-primary hover:bg-bg-tertiary focus:ring-border-emphasis',
    danger: 'bg-accent-red text-bg-primary hover:bg-accent-red/90 focus:ring-accent-red',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-body-sm rounded-md',
    md: 'px-4 py-2 text-body rounded-lg',
    lg: 'px-6 py-3 text-body-lg rounded-xl',
  };

  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 font-medium transition-all duration-fast focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-bg-primary disabled:opacity-50 disabled:cursor-not-allowed',
        variants[variant],
        sizes[size],
        className
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? (
        <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" fill="none" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      ) : icon ? (
        <span>{icon}</span>
      ) : null}
      {children}
      {iconRight && !loading && <span>{iconRight}</span>}
    </button>
  );
});

TileAction.displayName = 'TileAction';

export interface TileLinkProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: 'default' | 'subtle';
  icon?: React.ReactNode;
  external?: boolean;
}

export const TileLink = memo(function TileLink({
  className,
  variant = 'default',
  icon,
  external = false,
  children,
  ...props
}: TileLinkProps) {
  return (
    <a
      className={cn(
        'inline-flex items-center gap-1.5 text-body-sm font-medium transition-colors',
        variant === 'default' ? 'text-accent-blue hover:text-accent-blue/80' : 'text-fg-secondary hover:text-fg-primary',
        className
      )}
      {...props}
    >
      {children}
      {icon || (external && <ChevronRight className="w-4 h-4" />)}
    </a>
  );
});

TileLink.displayName = 'TileLink';

export interface TileBadgeProps extends HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'neutral';
  dot?: boolean;
  size?: 'sm' | 'md';
}

export const TileBadge = memo(function TileBadge({
  className,
  variant = 'default',
  dot = false,
  size = 'md',
  children,
  ...props
}: TileBadgeProps) {
  const variants = {
    default: dot ? 'bg-accent-blue/10 text-accent-blue' : 'bg-accent-blue/20 text-accent-blue',
    success: dot ? 'bg-accent-green/10 text-accent-green' : 'bg-accent-green/20 text-accent-green',
    warning: dot ? 'bg-accent-yellow/10 text-accent-yellow' : 'bg-accent-yellow/20 text-accent-yellow',
    danger: dot ? 'bg-accent-red/10 text-accent-red' : 'bg-accent-red/20 text-accent-red',
    info: dot ? 'bg-accent-cyan/10 text-accent-cyan' : 'bg-accent-cyan/20 text-accent-cyan',
    neutral: dot ? 'bg-bg-tertiary text-fg-secondary' : 'bg-bg-tertiary text-fg-secondary',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-caption gap-1',
    md: 'px-2.5 py-1 text-label gap-1.5',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center font-medium rounded-full',
        variants[variant],
        sizes[size],
        className
      )}
      {...props}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
});

TileBadge.displayName = 'TileBadge';

export interface TileListProps extends HTMLAttributes<HTMLDivElement> {
  divided?: boolean;
  dense?: boolean;
}

export const TileList = memo(function TileList({
  className,
  divided = true,
  dense = false,
  children,
  ...props
}: TileListProps) {
  return (
    <div
      className={cn(
        'space-y-1',
        divided && 'divide-y divide-border-subtle/50',
        dense && 'divide-y divide-border-subtle/30',
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
});

TileList.displayName = 'TileList';

export interface TileListItemProps extends HTMLAttributes<HTMLDivElement> {
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  action?: React.ReactNode;
  clickable?: boolean;
  selected?: boolean;
}

export const TileListItem = memo(function TileListItem({
  className,
  icon,
  badge,
  action,
  clickable = false,
  selected = false,
  children,
  ...props
}: TileListItemProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-3 px-2 py-2 rounded-lg transition-colors',
        clickable && 'cursor-pointer hover:bg-bg-tertiary',
        selected && 'bg-accent-blue/10 text-accent-blue',
        className
      )}
      {...props}
    >
      {icon && <span className="flex-shrink-0 w-8 h-8 rounded-lg bg-bg-tertiary flex items-center justify-center text-fg-secondary">{icon}</span>}
      <div className="flex-1 min-w-0 text-body-sm">{children}</div>
      {badge && <span className="flex-shrink-0">{badge}</span>}
      {action && <span className="flex-shrink-0">{action}</span>}
      {clickable && !action && <ChevronRight className="w-4 h-4 text-fg-muted flex-shrink-0" />}
    </div>
  );
});

TileListItem.displayName = 'TileListItem';

export interface TileStatProps {
  label: string;
  value: string | number;
  trend?: { value: number; label: string } | null;
  icon?: React.ReactNode;
  variant?: 'default' | 'highlight';
}

export const TileStat = memo(function TileStat({
  label,
  value,
  trend,
  icon,
  variant = 'default',
}: TileStatProps) {
  return (
    <div className={cn('flex flex-col gap-1', variant === 'highlight' && 'bg-accent-blue/5 p-3 rounded-lg')}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-label text-fg-muted">{label}</span>
        {icon && <span className="text-fg-muted">{icon}</span>}
      </div>
      <div className="text-h1 font-semibold text-fg-primary">{value}</div>
      {trend && (
        <div className={cn('flex items-center gap-1 text-body-sm', trend.value >= 0 ? 'text-accent-green' : 'text-accent-red')}>
          <span>{trend.value >= 0 ? '↑' : '↓'}</span>
          <span>{Math.abs(trend.value)}%</span>
          <span className="text-fg-muted">{trend.label}</span>
        </div>
      )}
    </div>
  );
});

TileStat.displayName = 'TileStat';