import type { CSSProperties } from 'react';

interface P {
  size?: number;
  color?: string;
  style?: CSSProperties;
}

const stroke = (size: number, color: string, style?: CSSProperties) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: color,
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  style: { flex: 'none' as const, ...style },
  'aria-hidden': true,
});

/** Auto-rickshaw, side view */
export const AutoIcon = ({ size = 32, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <path d="M3 16V10.5C3 7.5 5.5 5 8.5 5H14l3.5 5.5H20a1 1 0 0 1 1 1V16" />
    <path d="M8 5v5.5h9.5" />
    <path d="M3 16h2.2M9.2 16h7.6M20.8 16H21" />
    <circle cx="7.2" cy="16.5" r="2" />
    <circle cx="18.8" cy="16.5" r="2" />
  </svg>
);

export const BusIcon = ({ size = 32, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <rect x="4" y="3" width="16" height="15" rx="3" />
    <path d="M4 11h16M8 3v8M16 3v8" />
    <path d="M6.5 18v2.5M17.5 18v2.5" />
    <circle cx="8" cy="14.5" r="1" fill={color} />
    <circle cx="16" cy="14.5" r="1" fill={color} />
  </svg>
);

export const BikeIcon = ({ size = 32, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <circle cx="5.5" cy="16" r="3.5" />
    <circle cx="18.5" cy="16" r="3.5" />
    <path d="M5.5 16l4-7h5l4 7M9.5 9L8 6H5.5M14.5 9l1.5-3h2.5M12 16l2.5-7" />
  </svg>
);

export const CabIcon = ({ size = 32, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <path d="M3 16v-3.5l2-5A2 2 0 0 1 6.9 6h10.2a2 2 0 0 1 1.9 1.5l2 5V16" />
    <path d="M3 12.5h18M3 16h18" />
    <circle cx="7" cy="16.5" r="2" />
    <circle cx="17" cy="16.5" r="2" />
    <path d="M10 6V4h4v2" />
  </svg>
);

export const WalkIcon = ({ size = 32, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <circle cx="13" cy="4" r="2" />
    <path d="M9 21l2.5-6.5M15 21l-1.8-4.4-2.7-2.6.8-4.5L15 12l3 1.5M11.8 9.5L8 11l-1 3.5" />
  </svg>
);

export const ClockIcon = ({ size = 32, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const WalletIcon = ({ size = 32, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <path d="M4 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a1 1 0 0 1-1-1z" />
    <path d="M4 7l11-3v3M15.5 13.5h.01" />
  </svg>
);

export const PinIcon = ({ size = 32, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </svg>
);

export const RouteIcon = ({ size = 32, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <circle cx="6" cy="18" r="2.5" />
    <circle cx="18" cy="6" r="2.5" />
    <path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5" />
  </svg>
);

export const CheckIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)} strokeWidth={2.4}>
    <path d="M5 12.5l4.5 4.5L19 7.5" />
  </svg>
);

export const CrossIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)} strokeWidth={2.4}>
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);

export const AlertIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <path d="M12 3l9.5 17h-19z" />
    <path d="M12 10v4.5M12 17.5h.01" />
  </svg>
);

export const ArrowUpIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)} strokeWidth={2.4}>
    <path d="M12 19V5M5.5 11.5L12 5l6.5 6.5" />
  </svg>
);

export const ArrowDownIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)} strokeWidth={2.4}>
    <path d="M12 5v14M5.5 12.5L12 19l6.5-6.5" />
  </svg>
);

export const TableIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 9h18M3 14.5h18M9 9v11" />
  </svg>
);

export const DatabaseIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <ellipse cx="12" cy="5.5" rx="8" ry="3" />
    <path d="M4 5.5v13c0 1.7 3.6 3 8 3s8-1.3 8-3v-13M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
  </svg>
);

export const CalendarIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <rect x="3" y="5" width="18" height="16" rx="2" />
    <path d="M3 10h18M8 3v4M16 3v4" />
  </svg>
);

export const MailIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3.5 6.5L12 13l8.5-6.5" />
  </svg>
);

export const UserIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg {...stroke(size, color, style)}>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </svg>
);

export const StarIcon = ({ size = 24, color = 'currentColor', style }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden style={{ flex: 'none', ...style }}>
    <path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill={color} />
  </svg>
);

export const VEHICLE_ICON = { Bike: BikeIcon, Auto: AutoIcon, Cab: CabIcon } as const;
