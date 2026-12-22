// Each page's only module. React and the lightbox load on the first click on a picture,
// and start loading as soon as the pointer comes near one.
const lightbox = () => import('./Lightbox');
const shot = (e: Event) => (e.target as Element).closest<HTMLElement>('[data-gallery]');

document.addEventListener('pointerover', (e) => shot(e) && lightbox(), { passive: true });
document.addEventListener('click', async (e) => {
  const target = shot(e);
  if (target) (await lightbox()).open(target);
});
