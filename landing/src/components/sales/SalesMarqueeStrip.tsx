const items = [
  '2847 familias',
  '21 expertos',
  '$17 USD',
  'Garantia 7 dias',
  '5 min/dia',
  'Acceso inmediato',
  'Pago unico',
];

function Diamond() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 10 10"
      fill="none"
      className="inline-block mx-6 align-middle flex-shrink-0 opacity-50"
      aria-hidden="true"
    >
      <path d="M5 0L10 5L5 10L0 5Z" fill="#D4A853" />
    </svg>
  );
}

export default function SalesMarqueeStrip() {
  const repeated = [...items, ...items];

  return (
    <div className="marquee-band-dark relative overflow-hidden select-none">
      {/* Top border — gold tones */}
      <div className="h-[1px] bg-gradient-to-r from-transparent via-gold/30 to-transparent" />

      <div className="py-3 overflow-hidden">
        <div className="marquee-track" style={{ animationDuration: '30s' }}>
          {repeated.map((text, i) => (
            <span
              key={i}
              className="font-display text-lg sm:text-xl tracking-wide text-gold/80 whitespace-nowrap"
            >
              {text}
              <Diamond />
            </span>
          ))}
        </div>
      </div>

      {/* Bottom border */}
      <div className="h-[1px] bg-gradient-to-r from-transparent via-gold/20 to-transparent" />

      {/* Edge fades — inherit from marquee-band-dark */}
      <div className="marquee-band-fade-left" />
      <div className="marquee-band-fade-right" />
    </div>
  );
}
