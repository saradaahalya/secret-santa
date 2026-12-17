import { useState } from 'react';
import './Snow.css';

export default function Snow() {
  const [flakes] = useState(() =>
    Array.from({ length: 40 }, (_, index) => ({
      id: index,
      left: Math.random() * 100,
      size: Math.random() * 2.5 + 1,
      duration: Math.random() * 18 + 14,
      delay: Math.random() * -28,
      drift: (Math.random() - 0.5) * 70,
      opacity: Math.random() * 0.55 + 0.25,
    })),
  );

  return (
    <div className="snow-layer" aria-hidden="true">
      {flakes.map((flake) => (
        <span
          key={flake.id}
          className="snowflake"
          style={{
            left: `${flake.left}%`,
            width: `${flake.size}px`,
            height: `${flake.size}px`,
            opacity: flake.opacity,
            animationDuration: `${flake.duration}s`,
            animationDelay: `${flake.delay}s`,
            '--snow-drift': `${flake.drift}px`,
          }}
        />
      ))}
    </div>
  );
}
