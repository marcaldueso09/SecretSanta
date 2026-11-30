/** Original illustration: a wrapped gift with a ribbon and a gift tag. Palette only, no external art. */
export function GiftIllustration({ className, width, height }: { className?: string; width?: number; height?: number }) {
  return (
    <svg viewBox="0 0 320 260" width={width} height={height} role="img" aria-label="A wrapped gift with a name tag" className={className}>
      <ellipse cx="160" cy="236" rx="110" ry="12" fill="#1F4D3A" opacity="0.12" />
      {/* box */}
      <rect x="70" y="120" width="180" height="110" rx="14" fill="#1F4D3A" />
      <rect x="60" y="92" width="200" height="40" rx="12" fill="#2B6650" />
      {/* ribbon */}
      <rect x="146" y="92" width="28" height="138" fill="#C8374B" />
      <rect x="60" y="102" width="200" height="0" fill="#C8374B" />
      {/* bow */}
      <path d="M160 92 C120 40 70 60 100 92 C120 108 150 98 160 92Z" fill="#C8374B" />
      <path d="M160 92 C200 40 250 60 220 92 C200 108 170 98 160 92Z" fill="#C8374B" />
      <path d="M160 92 C140 70 118 70 112 84 C130 92 150 94 160 92Z" fill="#A82B3D" opacity="0.55" />
      <circle cx="160" cy="92" r="11" fill="#E9B44C" />
      {/* gift tag on a string */}
      <path d="M174 96 C200 120 214 140 208 162" fill="none" stroke="#E9B44C" strokeWidth="3" strokeLinecap="round" />
      <g transform="rotate(10 208 186)">
        <path d="M188 168 h40 l8 10 v34 a6 6 0 0 1 -6 6 h-36 a6 6 0 0 1 -6 -6 v-38 a6 6 0 0 1 6 -6z" fill="#FBF7F0" stroke="#E9B44C" strokeWidth="3" />
        <circle cx="208" cy="178" r="3.5" fill="#1F4D3A" />
        <rect x="192" y="192" width="32" height="4" rx="2" fill="#1F4D3A" opacity="0.35" />
        <rect x="192" y="202" width="22" height="4" rx="2" fill="#1F4D3A" opacity="0.35" />
      </g>
      {/* sparkles */}
      <path d="M36 70 l4 10 10 4 -10 4 -4 10 -4 -10 -10 -4 10 -4z" fill="#E9B44C" />
      <path d="M278 40 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3z" fill="#E9B44C" />
      <circle cx="286" cy="120" r="4" fill="#C8374B" opacity="0.7" />
      <circle cx="30" cy="150" r="3" fill="#1F4D3A" opacity="0.5" />
    </svg>
  );
}
