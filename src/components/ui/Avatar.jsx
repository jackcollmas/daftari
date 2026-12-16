import { useEffect, useState } from 'react';
import { initials } from '../../lib/format.js';
import { avatarUrl } from '../../lib/media.js';

/**
 * Circular avatar. Shows the person's DP when they have one, otherwise their
 * initials. Pass either `user` (with `name` + optional `avatar`) or `name`.
 */
export default function Avatar({
  name,
  user,
  size = 'md',
  variant = 'brand',
  className = '',
}) {
  const label = name ?? user?.name ?? '';
  const src = avatarUrl(user);
  const [failed, setFailed] = useState(false);

  // Re-try the image when the source changes (e.g. switching staff).
  useEffect(() => setFailed(false), [src]);

  const sizeCls = size === 'sm' ? 'avatar--sm' : size === 'lg' ? 'avatar--lg' : '';
  const variantCls = variant === 'gold' ? 'avatar--gold' : '';

  return (
    <span
      className={`avatar ${sizeCls} ${variantCls} ${className}`.trim()}
      title={label}
    >
      {src && !failed ? (
        <img
          className="avatar__img"
          src={src}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        initials(label)
      )}
    </span>
  );
}
