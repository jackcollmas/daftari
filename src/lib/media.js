import { MEDIA, ROLES } from '../config/app.js';

/**
 * Resolve a user's DP photo.
 *  1. `user.avatar` wins when set — a full URL/path, or a filename inside the
 *     folder for that user's role: /public/admin for admins, otherwise
 *     /public/salesperson (e.g. salesperson1.webp).
 * Returns null when there's no photo, so callers fall back to initials.
 */
export function avatarUrl(user) {
  const file = user?.avatar;
  if (!file) return null;
  if (/^(https?:)?\/\//.test(file) || file.startsWith('/')) return file;
  const folder = user.role === ROLES.ADMIN ? MEDIA.admins : MEDIA.avatars;
  return `${folder}/${file}`;
}
