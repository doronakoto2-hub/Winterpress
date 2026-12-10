import { WAX_SEAL_COLORS, WaxSealColorId } from '../types/card';

export function WaxSeal({
  color,
  monogram,
  size = 64,
  className = '',
}: {
  color: WaxSealColorId;
  monogram: string;
  size?: number;
  className?: string;
}) {
  const palette = WAX_SEAL_COLORS[color];
  const letter = (monogram || 'W').trim().slice(0, 2).toUpperCase() || 'W';

  return (
    <div
      className={`relative inline-flex items-center justify-center select-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full drop-shadow-[0_6px_12px_rgba(20,16,14,0.28)]"
      >
        {/* Organic pressed wax perimeter */}
        <path
          d="M50 4 C61 3, 72 7, 81 14 C90 22, 95 33, 95 46 C96 58, 92 71, 83 80 C75 90, 62 96, 49 95 C36 96, 23 91, 15 82 C6 72, 4 59, 5 46 C5 33, 11 21, 20 13 C29 6, 39 5, 50 4 Z"
          fill={palette.hex}
        />
        <circle cx="50" cy="50" r="35" fill="none" stroke={palette.rimHex} strokeWidth="2.5" />
        <circle
          cx="50"
          cy="50"
          r="31"
          fill="none"
          stroke="rgba(255,248,236,0.22)"
          strokeWidth="1"
        />
        <circle cx="50" cy="50" r="29" fill={palette.rimHex} opacity="0.22" />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center font-display font-semibold tracking-wider text-[#FAF4E8]"
        style={{ fontSize: size * 0.34 }}
      >
        {letter}
      </span>
    </div>
  );
}

export function NorthStarEngraving({ isDark = true }: { isDark?: boolean }) {
  const stroke = isDark ? '#D9B872' : '#143328';
  const softStroke = isDark ? 'rgba(217,184,114,0.35)' : 'rgba(20,51,40,0.25)';

  return (
    <svg
      viewBox="0 0 360 440"
      className="w-full h-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {/* Fine geometric arch frame */}
      <rect x="20" y="20" width="320" height="400" stroke={softStroke} strokeWidth="1" />
      <rect x="28" y="28" width="304" height="384" stroke={softStroke} strokeWidth="0.75" />

      {/* Celestial rings */}
      <circle cx="180" cy="175" r="102" stroke={softStroke} strokeWidth="0.85" strokeDasharray="3 4" />
      <circle cx="180" cy="175" r="72" stroke={stroke} strokeWidth="0.9" opacity="0.55" />

      {/* Radiant rays */}
      {Array.from({ length: 16 }).map((_, idx) => {
        const angle = (idx * Math.PI) / 8;
        const inner = idx % 2 === 0 ? 22 : 34;
        const outer = idx % 2 === 0 ? 116 : 82;
        const x1 = 180 + Math.cos(angle) * inner;
        const y1 = 175 + Math.sin(angle) * inner;
        const x2 = 180 + Math.cos(angle) * outer;
        const y2 = 175 + Math.sin(angle) * outer;
        return (
          <line
            key={idx}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={stroke}
            strokeWidth={idx % 2 === 0 ? '1' : '0.6'}
            opacity={idx % 2 === 0 ? '0.6' : '0.35'}
          />
        );
      })}

      {/* Central North Star */}
      <path
        d="M180 78 L193 162 L277 175 L193 188 L180 272 L167 188 L83 175 L167 162 Z"
        stroke={stroke}
        strokeWidth="1.5"
        fill={isDark ? 'rgba(217,184,114,0.12)' : 'rgba(20,51,40,0.08)'}
      />
      <circle cx="180" cy="175" r="6" fill={stroke} />

      {/* Minimal pine silhouettes at horizon */}
      <path
        d="M52 382 L70 330 L88 382 M96 382 L118 312 L140 382 M156 382 L180 302 L204 382 M220 382 L242 316 L264 382 M272 382 L290 336 L308 382"
        stroke={stroke}
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.7"
      />
      <line x1="42" y1="382" x2="318" y2="382" stroke={softStroke} strokeWidth="1" />
    </svg>
  );
}

export function EvergreenCrestEngraving({ isDark = false }: { isDark?: boolean }) {
  const stroke = isDark ? '#D9B872' : '#143328';
  const accent = isDark ? '#E8C984' : '#8C1D24';
  const soft = isDark ? 'rgba(217,184,114,0.35)' : 'rgba(20,51,40,0.22)';

  return (
    <svg
      viewBox="0 0 360 440"
      className="w-full h-full"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <rect x="24" y="24" width="312" height="392" stroke={soft} strokeWidth="1" />
      <path
        d="M180 80 C240 80, 280 128, 280 190 C280 252, 240 300, 180 300 C120 300, 80 252, 80 190 C80 128, 120 80, 180 80 Z"
        stroke={soft}
        strokeWidth="1"
      />
      {/* Botanical pine boughs forming open oval */}
      <path
        d="M180 296 C140 274, 114 236, 112 188 C110 146, 134 108, 166 94"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <path
        d="M180 296 C220 274, 246 236, 248 188 C250 146, 226 108, 194 94"
        stroke={stroke}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Symmetrical needles */}
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const y = 122 + i * 28;
        const spread = 56 - Math.abs(i - 2.5) * 10;
        return (
          <g key={i}>
            <path
              d={`M${180 - spread} ${y} L${180 - spread - 16} ${y - 12} M${180 - spread} ${y} L${180 - spread + 14} ${y - 14}`}
              stroke={stroke}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d={`M${180 + spread} ${y} L${180 + spread + 16} ${y - 12} M${180 + spread} ${y} L${180 + spread - 14} ${y - 14}`}
              stroke={stroke}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
          </g>
        );
      })}
      {/* Berry accents */}
      <circle cx="180" cy="296" r="4" fill={accent} />
      <circle cx="171" cy="291" r="3" fill={accent} />
      <circle cx="189" cy="291" r="3" fill={accent} />
      <circle cx="180" cy="88" r="3.5" fill={accent} />

      {/* Center tree motif */}
      <path
        d="M180 135 L154 185 L168 185 L146 225 L166 225 L142 260 L218 260 L194 225 L214 225 L192 185 L206 185 Z"
        stroke={stroke}
        strokeWidth="1.35"
        strokeLinejoin="round"
        fill={isDark ? 'rgba(217,184,114,0.08)' : 'rgba(20,51,40,0.06)'}
      />
    </svg>
  );
}

export function InnerSpreadSprig({ isDark = false }: { isDark?: boolean }) {
  const stroke = isDark ? '#D9B872' : '#143328';
  const berry = isDark ? '#E09A9E' : '#8C1D24';
  return (
    <svg
      viewBox="0 0 120 120"
      className="w-20 h-20 opacity-85"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path
        d="M24 92 C44 74, 68 50, 94 26"
        stroke={stroke}
        strokeWidth="1.3"
        strokeLinecap="round"
      />
      <path
        d="M46 72 C36 62, 34 48, 40 38 M46 72 C58 76, 70 72, 78 64 M68 50 C58 40, 56 28, 62 20 M68 50 C80 54, 90 50, 96 42"
        stroke={stroke}
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <circle cx="52" cy="66" r="3.2" fill={berry} />
      <circle cx="60" cy="68" r="2.8" fill={berry} />
      <circle cx="74" cy="44" r="2.8" fill={berry} />
    </svg>
  );
}
