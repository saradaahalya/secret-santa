import './Paper.css';

export default function Paper({ children, className = '' }) {
  return (
    <section className={`santa-paper ${className}`}>
      <div className="santa-paper__surface">{children}</div>
    </section>
  );
}
