import about from 'virtual:sizes/about';
import type { Picture } from './Gallery';
import { apps, fullSize } from './home/apps';
import { caption, tiles } from './about/bakeoff';
import { era, four, nine } from './about/figures';
import { themeName, themes, type Accent, type Theme } from './theme';

/** An app's -full capture: the window at its native size, with its exact half for 1x screens. */
const capture = (app: string, title: string, theme: Theme, id: string): Picture => {
  const [width, height] = fullSize(app);
  const base = `/${app}/${theme.accent}-${theme.mode}`;
  return { id, src: `${base}-full.webp`, half: `${base}.avif`, alt: `${title} in Knurl ${themeName(theme)}`, width, height };
};

/** What each figure's lightbox shows in the reader's theme. Item ids match the figure's Triggers. */
export const pictures = {
  /** A home card: its app in all eight themes. */
  app: (id: string) => () => {
    const app = apps.find((a) => a.id === id)!;
    return themes.map((t) => capture(app.id, app.shown ?? app.name, t, `${t.accent}-${t.mode}`));
  },
  nine: (theme: Theme) => nine.map(([app, title]) => capture(app, title, theme, app)),
  four: (theme: Theme) => four.map((accent: Accent) => capture('vscode', 'Visual Studio Code', { accent, mode: theme.mode }, accent)),
  bakeoff: (theme: Theme) =>
    tiles.map((tile) => {
      const [width, height] = about[`about/${tile.base}-light-1120.webp`];
      return { id: tile.base, src: `/about/${tile.base}-${theme.mode}-1120.webp`, alt: caption(tile, theme.mode), width, height };
    }),
  braun: (theme: Theme) => {
    const [width, height] = about['about/braun-light.webp'];
    return [{ id: 'braun', src: `/about/braun-${theme.mode}.webp`, alt: era.label, width, height }];
  },
};
