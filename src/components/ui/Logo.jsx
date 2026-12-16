import { APP, MEDIA } from '../../config/app.js';

/**
 * The Daftari logo mark — the same artwork as the favicon.
 * `size` sets the square box; the image always fills it.
 */
export default function Logo({ size = 38, className = '' }) {
  return (
    <span
      className={`brand__mark ${className}`.trim()}
      style={{ width: size, height: size }}
    >
      <img
        className="brand__img"
        src={MEDIA.logo}
        alt={`${APP.name} logo`}
        width={size}
        height={size}
      />
    </span>
  );
}
