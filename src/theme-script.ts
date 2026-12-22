// The theme picker. scripts/prerender.ts inlines this at the end of each page, so the reader's theme is on the
// page before its first paint, with no framework. Pictures marked data-follow change with the theme:
// "accent" swaps their accent, "mode" their light or dark version, "alt" rewrites their alt text to match.
// It stands alone: no imports, so it can be inlined as is.
{
  const accents = ['poster', 'brass', 'enamel', 'patina'];
  const modes = ['light', 'dark'];
  const root = document.documentElement;
  const dark = matchMedia('(prefers-color-scheme:dark)');
  const form = document.querySelector('form')!;
  const name = (s: string) => s[0].toUpperCase() + s.slice(1);
  const stored = () => ({
    accent: accents.find((a) => a === localStorage.accent) ?? 'poster',
    mode: modes.find((m) => m === localStorage.mode) ?? (dark.matches ? 'dark' : 'light'),
  });
  type Theme = ReturnType<typeof stored>;

  const rewrite = (follow: string, url: string, { accent, mode }: Theme) => {
    if (follow.includes('accent')) url = url.replace(/(poster|brass|enamel|patina)-(light|dark)/g, `${accent}-$2`);
    return follow.includes('mode') ? url.replace(/-(light|dark)([-.])/g, `-${mode}$2`) : url;
  };

  const apply = (theme: Theme) => {
    root.dataset.mode = theme.mode;
    document.querySelector<HTMLMetaElement>('meta[name=theme-color]')!.content = theme.mode === 'dark' ? '#202020' : '#ffffff';
    (document.getElementById(theme.accent) as HTMLInputElement).checked = true;
    (document.getElementById(theme.mode) as HTMLInputElement).checked = true;
    for (const picture of document.querySelectorAll<HTMLElement>('[data-follow]')) {
      const follow = picture.dataset.follow!;
      for (const el of picture.querySelectorAll('img, source'))
        for (const key of ['src', 'srcset']) {
          const url = el.getAttribute(key);
          if (url) el.setAttribute(key, rewrite(follow, url, theme));
        }
      const img = picture.querySelector('img')!;
      if (follow.includes('alt')) {
        let alt = img.alt.replace(/ (Light|Dark)$/, '');
        if (follow.includes('accent')) alt = alt.replace(/(Poster|Brass|Enamel|Patina)$/, name(theme.accent));
        img.alt = `${alt} ${name(theme.mode)}`;
      }
    }
  };

  apply(stored());
  dark.addEventListener('change', () => apply(stored()));
  // A new accent or mode crossfades in (the CSS is in each page's stylesheet, under data-vt).
  // The browser has already checked the new radio, so it is put back for the old picture, and the
  // crossfade waits briefly for the new pictures in view, so it never shows the old theme's.
  // A choice made during a crossfade cuts it short rather than queueing behind it.
  const still = matchMedia('(prefers-reduced-motion:reduce)');
  const inView = () =>
    [...document.querySelectorAll<HTMLImageElement>('[data-follow] img')].filter((img) => {
      const r = img.getBoundingClientRect();
      return r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth;
    });
  let latest: ViewTransition | undefined;
  form.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    const choose = () => {
      localStorage[input.name] = input.id;
      apply(stored());
    };
    if (!document.startViewTransition || still.matches) return choose();
    (document.getElementById(stored()[input.name as 'accent' | 'mode']) as HTMLInputElement).checked = true;
    root.dataset.vt = input.name;
    const crossfade = document.startViewTransition(async () => {
      choose();
      input.focus();
      await Promise.race([Promise.all(inView().map((img) => img.decode().catch(() => {}))), new Promise((r) => setTimeout(r, 300))]);
    });
    latest = crossfade;
    crossfade.finished.finally(() => {
      if (latest === crossfade) delete root.dataset.vt;
    });
  });
  // Fetch the pictures a choice would show while the pointer is over it.
  form.addEventListener('pointerover', (e) => {
    const input = (e.target as Element).closest('label')?.control as HTMLInputElement | undefined;
    if (!input || input.checked) return;
    const next = { ...stored(), [input.name]: input.id };
    for (const picture of document.querySelectorAll<HTMLElement>('[data-follow]'))
      new Image().src = rewrite(picture.dataset.follow!, picture.querySelector('img')!.getAttribute('src')!, next);
  });
}
