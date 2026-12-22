/** The knurled disc: a crosshatch with one diamond in the theme's color. Drawn like logo.py's large mark. */
const starts = Array.from({ length: 36 }, (_, i) => -282 + 17 * i);

export function Mark() {
  return (
    <svg className="mark" viewBox="6 6 88 88" aria-hidden="true">
      <defs>
        <clipPath id="m">
          <circle cx="50" cy="50" r="44" />
        </clipPath>
      </defs>
      <circle cx="50" cy="50" r="44" style={{ fill: 'var(--face)' }} />
      <g clipPath="url(#m)" stroke="currentColor" strokeWidth="3.2">
        {starts.map((x) => [<line key={`${x}a`} x1={x} y1="-10" x2={x + 170} y2="110" />, <line key={`${x}b`} x1={x + 170} y1="-10" x2={x} y2="110" />])}
      </g>
      <circle cx="50" cy="50" r="42.4" fill="none" stroke="currentColor" strokeWidth="3.2" />
      <path d="M66.5 23.5L75 32L66.5 40.5L58 32Z" style={{ fill: 'var(--mark)' }} />
    </svg>
  );
}
