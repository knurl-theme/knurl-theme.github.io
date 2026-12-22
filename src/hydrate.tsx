import { hydrateRoot } from 'react-dom/client';
import { islands } from './islands';

/**
 * Brings every figure on the page to life, so its shots open Ramka's lightbox. Resolves once
 * the figures' effects have run (after the next paint), when a Trigger can open its Item.
 */
export function hydrate() {
  for (const el of document.querySelectorAll<HTMLElement>('[data-island]')) {
    const Figure = islands[el.dataset.island!];
    hydrateRoot(el, <Figure />);
  }
  return new Promise<void>((done) => requestAnimationFrame(() => setTimeout(done)));
}
