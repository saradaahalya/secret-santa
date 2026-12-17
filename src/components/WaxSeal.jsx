export default function WaxSeal({ className = '' }) {
  return (
    <span className={`santa-wax-seal ${className}`} aria-hidden="true">
      <svg viewBox="0 0 48 48" fill="none">
        <circle cx="24" cy="24" r="20" stroke="rgb(255 240 223 / 70%)" strokeWidth="1.5" />
        <path
          d="M23 23 14 16c-4-3-7 2-3 5l8 6-5 5c-2 3 2 5 4 2l6-6 6 6c2 3 6 1 4-2l-5-5 8-6c4-3 1-8-3-5l-9 7-2-2 6-5c3-3-1-6-4-4l-4 4-5-4c-3-2-7 1-4 4l6 5Z"
          stroke="#fff0df"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.8"
        />
      </svg>
    </span>
  );
}
