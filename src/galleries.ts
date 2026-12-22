import about from 'virtual:sizes/about';
import { apps, fullSize } from './home/apps';
import type { Picture } from './Lightbox';
import { tiles } from './about/bakeoff';
import { era, four, nine } from './about/figures';
import { themeName, themes, type Accent, type Theme } from './theme';

/** An app's -full capture: the window at its native size, with its exact half for 1x screens. */
const capture = (app: string, title: string, theme: Theme, id: string): Picture => {
  const [width, height] = fullSize(app);
  const base = `/${app}/${theme.accent}-${theme.mode}`;
  return { id, src: `${base}-full.webp`, half: `${base}.avif`, alt: `${title} in Knurl ${themeName(theme)}`, width, height };
};

/**
 * What each figure's lightbox shows, by the shots' data-gallery, and where it opens: at the
 * clicked shot, or for a home card, at the reader's theme.
 */
export function gallery(id: string, at: number, theme: Theme): { pictures: Picture[]; start: number } {
  const app = apps.find((a) => a.id === id);
  if (app)
    return {
      pictures: themes.map((t) => capture(app.id, app.shown ?? app.name, t, `${t.accent}-${t.mode}`)),
      start: themes.findIndex((t) => t.accent === theme.accent && t.mode === theme.mode),
    };
  const pictures: Record<string, () => Picture[]> = {
    nine: () => nine.map(([app, title]) => capture(app, title, theme, app)),
    four: () => four.map((accent: Accent) => capture('vscode', 'Visual Studio Code', { accent, mode: theme.mode }, accent)),
    bakeoff: () =>
      tiles.map((tile) => {
        const [width, height] = about[`about/${tile.base}-light-1120.webp`];
        return { id: tile.base, src: `/about/${tile.base}-${theme.mode}-1120.webp`, alt: tile.title, width, height };
      }),
    braun: () => {
      const [width, height] = about['about/braun-light.webp'];
      return [{ id: 'braun', src: `/about/braun-${theme.mode}.webp`, alt: era.label, width, height }];
    },
  };
  return { pictures: pictures[id](), start: at };
}
