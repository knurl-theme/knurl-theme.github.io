export const accents = ['poster', 'brass', 'enamel', 'patina'] as const;
export const modes = ['light', 'dark'] as const;
export type Accent = (typeof accents)[number];
export type Mode = (typeof modes)[number];
export type Theme = { accent: Accent; mode: Mode };

/** Every theme in lightbox order: each accent in light, then dark. */
export const themes: Theme[] = accents.flatMap((accent) => modes.map((mode) => ({ accent, mode })));

export const swatch: Record<Accent, string> = { poster: '#ca5000', brass: '#a16812', enamel: '#3f6bec', patina: '#04873d' };
export const name = (s: string) => s[0].toUpperCase() + s.slice(1);
export const themeName = ({ accent, mode }: Theme) => `${name(accent)} ${name(mode)}`;

/** The reader's theme: the accent and mode they picked, or Poster in the system's mode. */
export function storedTheme(): Theme {
  const accent = accents.find((a) => a === localStorage.accent) ?? 'poster';
  const mode = modes.find((m) => m === localStorage.mode) ?? (matchMedia('(prefers-color-scheme:dark)').matches ? 'dark' : 'light');
  return { accent, mode };
}
