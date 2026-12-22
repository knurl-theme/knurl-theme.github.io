// Each page's only module. The figures are prerendered islands (src/islands.tsx): React and
// the lightbox load and hydrate them when the pointer, a finger or the focus first reaches
// one. A click that comes sooner waits for them, then opens its picture.
let hydrated = false;
let loading: Promise<void> | undefined;
const hydrate = () =>
  (loading ??= import('./hydrate')
    .then((m) => m.hydrate())
    .then(() => {
      hydrated = true;
    }));
const island = (e: Event) => (e.target as Element).closest?.('[data-island]');

for (const type of ['pointerover', 'touchstart', 'focusin'])
  document.addEventListener(type, (e) => island(e) && hydrate(), { capture: true, passive: true });
document.addEventListener(
  'click',
  (e) => {
    const shot = hydrated ? null : (e.target as Element).closest<HTMLElement>('[data-island] button');
    if (!shot) return;
    e.preventDefault();
    e.stopPropagation();
    hydrate().then(() => shot.click());
  },
  { capture: true },
);

// Sharp under pinch-zoom. The pictures are cut for the page at rest; once the reader zooms the
// page past 1.25x, the ones in view switch, once, to their native-size lossless files, at the
// same layout size, and keep them.
const view = window.visualViewport;
const full = (url: string) =>
  url
    .replace(/^\/about\/(?:nine\/([a-z]+)|four\/(vscode))\/([a-z]+-(?:light|dark))-\d+\.webp$/, (_, app, vscode, theme) => `/${app ?? vscode}/${theme}-full.webp`)
    .replace(/^(\/about\/bakeoff\/[a-z]+-\d-(?:light|dark))-\d+\.webp$/, '$1-1120.webp')
    .replace(/^([a-z]+\/[a-z]+-(?:light|dark))(?:-quarter)?\.avif$/, '$1-full.webp');
const first = (el: Element) => (el.getAttribute('srcset') ?? el.getAttribute('src') ?? '').split(',')[0].trim().split(' ')[0];

function sharpen() {
  if (!view || view.scale <= 1.25) return;
  for (const img of document.querySelectorAll<HTMLImageElement>('[data-follow] img:not([data-full])')) {
    const r = img.getBoundingClientRect();
    if (!r.width || r.right < view.offsetLeft || r.left > view.offsetLeft + view.width || r.bottom < view.offsetTop || r.top > view.offsetTop + view.height) continue;
    img.dataset.full = '';
    img.style.aspectRatio = `${r.width} / ${r.height}`;
    img.style.objectFit = 'cover';
    for (const el of img.parentElement!.querySelectorAll('source, img')) el.setAttribute('srcset', full(first(el)));
    img.src = full(first(img));
    img.loading = 'eager';
  }
}
view?.addEventListener('resize', sharpen);
view?.addEventListener('scroll', sharpen);
