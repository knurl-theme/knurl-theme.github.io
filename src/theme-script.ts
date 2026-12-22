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
  form.addEventListener('change', (e) => {
    const input = e.target as HTMLInputElement;
    localStorage[input.name] = input.id;
    apply(stored());
  });
  // Fetch the pictures a choice would show while the pointer is over it.
  if (form.dataset.preload !== undefined)
    form.addEventListener('pointerover', (e) => {
      const input = (e.target as Element).closest('label')?.control as HTMLInputElement | undefined;
      if (!input || input.checked) return;
      const next = { ...stored(), [input.name]: input.id };
      for (const img of document.querySelectorAll<HTMLImageElement>('[data-follow] img'))
        new Image().src = rewrite('accent mode', img.getAttribute('src')!, next);
    });
}
