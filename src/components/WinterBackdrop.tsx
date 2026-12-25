const SNOWFLAKES = [
  { left: '4%', size: 6, duration: '14s', delay: '-2s' },
  { left: '11%', size: 4, duration: '18s', delay: '-9s' },
  { left: '19%', size: 7, duration: '15s', delay: '-5s' },
  { left: '28%', size: 5, duration: '21s', delay: '-11s' },
  { left: '37%', size: 4, duration: '16s', delay: '-3s' },
  { left: '46%', size: 6, duration: '19s', delay: '-14s' },
  { left: '54%', size: 5, duration: '13s', delay: '-7s' },
  { left: '63%', size: 7, duration: '17s', delay: '-1s' },
  { left: '72%', size: 4, duration: '20s', delay: '-12s' },
  { left: '81%', size: 6, duration: '15s', delay: '-6s' },
  { left: '89%', size: 5, duration: '18s', delay: '-4s' },
  { left: '95%', size: 6, duration: '16s', delay: '-10s' },
];

export function WinterBackdrop() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
    >
      {SNOWFLAKES.map((flake, idx) => (
        <span
          key={idx}
          className="snowflake-particle absolute -top-4 rounded-full bg-white shadow-[0_0_6px_rgba(6,184,190,0.35)]"
          style={{
            left: flake.left,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        />
      ))}
    </div>
  );
}

export function FestiveTreeMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 36 36" fill="none" className={className} aria-hidden="true">
      <rect width="36" height="36" rx="9" fill="#182834" />
      <path d="M18 5L24.5 14H11.5L18 5Z" fill="#06B8BE" />
      <path d="M18 11L26.5 21.5H9.5L18 11Z" fill="#059CA1" />
      <path d="M18 17.5L28.5 28H7.5L18 17.5Z" fill="#048085" />
      <rect x="16" y="28" width="4" height="3.5" rx="1" fill="#F4C914" />
      <circle cx="18" cy="5.5" r="2" fill="#F4C914" />
      <circle cx="15" cy="18.5" r="1.4" fill="#F4C914" />
      <circle cx="21" cy="23.5" r="1.4" fill="#FFFFFF" />
    </svg>
  );
}

const GARLAND_COLORS = ['#06B8BE', '#F4C914', '#FFFFFF', '#06B8BE', '#F4C914', '#FFFFFF', '#06B8BE', '#F4C914'];

export function FestiveGarlandLine() {
  return (
    <div
      aria-hidden="true"
      className="w-full h-2.5 bg-[#182834] flex items-center justify-around px-6 overflow-hidden"
    >
      {GARLAND_COLORS.map((color, idx) => (
        <span
          key={idx}
          className="garland-bulb h-1.5 w-1.5 rounded-full"
          style={{
            backgroundColor: color,
            animationDelay: `${idx * 0.32}s`,
          }}
        />
      ))}
    </div>
  );
}
