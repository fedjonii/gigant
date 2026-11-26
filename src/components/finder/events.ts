/** Open the Gigant property finder from anywhere (hero CTA, menus, search page). */
export const FINDER_EVENT = 'gigant:open-finder';

export function openFinder() {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(FINDER_EVENT));
}
