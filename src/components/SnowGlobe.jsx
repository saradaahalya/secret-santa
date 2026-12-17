import './SnowGlobe.css';

export default function SnowGlobe() {
  return (
    <div className="globe-scene" role="img" aria-label="A glowing snow globe with a fir tree and a little house">
      <svg viewBox="0 0 380 430" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <defs>
          <radialGradient id="globe-glass" cx="42%" cy="28%" r="75%">
            <stop offset="0%" stopColor="#f77670" stopOpacity=".88" />
            <stop offset="54%" stopColor="#b81018" stopOpacity=".82" />
            <stop offset="100%" stopColor="#51060d" stopOpacity=".98" />
          </radialGradient>
          <linearGradient id="globe-base" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#561019" />
            <stop offset="100%" stopColor="#16070b" />
          </linearGradient>
          <linearGradient id="snowbank" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#fff5df" />
            <stop offset="100%" stopColor="#dcc9a7" />
          </linearGradient>
          <filter id="window-glow" x="-100%" y="-100%" width="300%" height="300%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="globe-interior">
            <circle cx="190" cy="183" r="143" />
          </clipPath>
        </defs>

        <ellipse cx="190" cy="379" rx="125" ry="25" fill="#c4161c" opacity=".23" />
        <circle cx="190" cy="183" r="151" fill="url(#globe-glass)" stroke="#f6e9cf" strokeOpacity=".7" strokeWidth="2" />
        <g clipPath="url(#globe-interior)">
          <circle cx="190" cy="183" r="143" fill="url(#globe-glass)" />
          <circle className="globe-flake" cx="88" cy="118" r="2.4" style={{ animationDelay: '-1.5s' }} />
          <circle className="globe-flake" cx="253" cy="102" r="1.8" style={{ animationDelay: '-4s' }} />
          <circle className="globe-flake" cx="282" cy="173" r="2.2" style={{ animationDelay: '-2.7s' }} />
          <circle className="globe-flake" cx="118" cy="183" r="1.6" style={{ animationDelay: '-5.1s' }} />
          <circle className="globe-flake" cx="237" cy="147" r="1.5" style={{ animationDelay: '-3.3s' }} />
          <circle className="globe-flake" cx="75" cy="208" r="1.8" style={{ animationDelay: '-.8s' }} />

          <path d="M91 278 122 232 111 232 140 194 129 194 159 151 190 194 178 194 208 232 196 232 226 278Z" fill="#164b3d" />
          <path d="m108 249 14-17h-11l29-38-11 0 30-43 4 98Z" fill="#276b50" opacity=".9" />
          <rect x="151" y="270" width="17" height="27" rx="3" fill="#62412c" />
          <path d="M222 239 253 213 284 239Z" fill="#68202a" />
          <rect x="228" y="238" width="50" height="45" rx="3" fill="#9e271e" />
          <rect x="235" y="249" width="13" height="16" rx="2" fill="#ffd47b" filter="url(#window-glow)" />
          <rect x="258" y="249" width="13" height="16" rx="2" fill="#ffd47b" filter="url(#window-glow)" />
          <rect x="248" y="263" width="12" height="20" rx="5" fill="#49151a" />
          <path d="M205 240 253 206 291 239 283 242 253 218 221 244Z" fill="#f2d9ad" />
          <path d="M218 282c22-14 40-12 57-3 16-14 32-14 48-3 10-10 26-9 40 0v55H59v-49c18-9 32-8 47 0 16-14 34-15 51-3 20-12 41-9 61 3Z" fill="url(#snowbank)" />
          <circle cx="133" cy="118" r="2" fill="#f6e9cf" />
          <circle cx="217" cy="133" r="2" fill="#f6e9cf" />
          <path d="m202 113 2.2 4.6 5 .7-3.6 3.5.8 5-4.4-2.4-4.5 2.4.9-5-3.7-3.5 5.1-.7Z" fill="#d4af6a" />
        </g>
        <path d="M89 119c13-41 51-69 99-69 29 0 53 10 72 27" fill="none" stroke="#fff8e9" strokeOpacity=".72" strokeWidth="8" strokeLinecap="round" />
        <path d="M82 150c8-17 18-31 31-42" fill="none" stroke="#fff8e9" strokeOpacity=".35" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="190" cy="325" rx="113" ry="19" fill="#f4e3c3" opacity=".95" />
        <path d="M78 321c25 15 62 22 112 22s87-7 112-22l-13 48c-22 12-57 18-99 18s-77-6-99-18Z" fill="url(#globe-base)" stroke="#d4af6a" strokeOpacity=".72" strokeWidth="2" />
        <path d="M110 370c23 7 50 10 80 10s57-3 80-10l-8 18c-18 7-43 11-72 11s-54-4-72-11Z" fill="#1a080b" />
        <path d="M127 331c17 4 39 6 63 6s46-2 63-6" fill="none" stroke="#f6e9cf" strokeOpacity=".55" strokeWidth="2" />
      </svg>
    </div>
  );
}
