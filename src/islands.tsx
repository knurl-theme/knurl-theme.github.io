import type { CSSProperties, Ref } from 'react';
import { Gallery, Shot, ThemeShot } from './Gallery';
import { pictures } from './galleries';
import { apps, fullSize } from './home/apps';
import { caption, tiles } from './about/bakeoff';
import { era, four, nine } from './about/figures';
import { name } from './theme';

/**
 * The figures whose shots open the lightbox. Each is an island: prerendered with the page, and
 * hydrated in the browser (src/hydrate.tsx) once the reader reaches for one. An island's element
 * carries `data-island`, the key here, and holds what its function renders.
 */
export const islands: Record<string, () => React.JSX.Element> = {
  nine: Nine,
  four: Four,
  bakeoff: Bakeoff,
  braun: Braun,
  ...Object.fromEntries(apps.map((app, i) => [app.id, () => <AppShot id={app.id} lazy={i > 2} />])),
};

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

/**
 * A figure picture, cut to its displayed widths at 1x, 2x and 3x (see team/launch/bakeoff-grid)
 * so text is never rescaled. `base` is its path without the mode and width, in Poster light.
 */
type PictureProps = {
  base: string;
  follow: string;
  widths: number[];
  sizes: string;
  width: number;
  height: number;
  alt: string;
  lazy?: boolean;
  low?: boolean;
};

function Picture(p: PictureProps & { imageRef: Ref<HTMLImageElement> }) {
  const srcset = (mode: string) => p.widths.map((w) => `${p.base}-${mode}-${w}.webp ${w}w`).join(', ');
  const src = p.widths.length > 1 ? p.widths.at(-2) : p.widths[0];
  return (
    <picture data-follow={p.follow}>
      <source media="(prefers-color-scheme:dark)" srcSet={srcset('dark')} sizes={p.sizes} />
      <img
        ref={p.imageRef}
        src={`${p.base}-light-${src}.webp`}
        srcSet={srcset('light')}
        sizes={p.sizes}
        width={p.width}
        height={p.height}
        alt={p.alt}
        loading={p.lazy ? 'lazy' : undefined}
        decoding={p.low !== undefined ? 'async' : undefined}
        fetchPriority={p.low ? 'low' : undefined}
      />
    </picture>
  );
}

/** The app figure, in the reader's accent. */
function Nine() {
  return (
    <Gallery label="Knurl in different apps" pictures={pictures.nine}>
      {nine.map(([app, title]) => (
        <Shot key={app} itemId={app}>
          {(imageRef) => (
            <Picture
              imageRef={imageRef}
              base={`/about/nine/${app}/poster`}
              follow="accent mode alt"
              widths={[224, 336, 364, 728, 1092]}
              sizes="(min-width:1200px) 364px, (max-width:430px) 112px, 30vw"
              width={364}
              height={228}
              alt={`${title} in Knurl Poster`}
            />
          )}
        </Shot>
      ))}
    </Gallery>
  );
}

/** Visual Studio Code in all four accents. */
function Four() {
  return (
    <Gallery label="Visual Studio Code in each theme" pictures={pictures.four}>
      {four.map((accent) => (
        <Shot key={accent} itemId={accent}>
          {(imageRef) => (
            <Picture
              imageRef={imageRef}
              base={`/about/four/vscode/${accent}`}
              follow="mode alt"
              widths={[342, 513, 552, 1104, 1656]}
              sizes="(min-width:1200px) 552px, (max-width:430px) 171px, 46vw"
              width={552}
              height={381}
              alt={`Visual Studio Code in Knurl ${name(accent)}`}
              lazy
            />
          )}
        </Shot>
      ))}
    </Gallery>
  );
}

/** The bakeoff's tiles, on the fishbowl (see bakeoff.ts and about.css). */
function Bakeoff() {
  return (
    <Gallery label="The bakeoff" pictures={pictures.bakeoff}>
      {tiles.map((tile) => (
        <Shot key={tile.base} itemId={tile.base} className={tile.kind ? `shot tile ${tile.kind}` : 'shot tile'} style={css(tile.style)}>
          {(imageRef) => (
            <Picture
              imageRef={imageRef}
              base={`/about/${tile.base}`}
              follow="mode"
              widths={tile.widths}
              sizes={tile.sizes}
              width={tile.width}
              height={tile.height}
              alt={caption(tile)}
              low={tile.low}
            />
          )}
        </Shot>
      ))}
    </Gallery>
  );
}

/** The era's colors next to Knurl's: the whole sheet opens a render of it, crossfading since the sheet isn't a picture. */
function Braun() {
  return (
    <Gallery label={era.label} pictures={pictures.braun}>
      <Shot itemId="braun" className="shot cover" label={era.label} crossfade="both" />
    </Gallery>
  );
}

const sizesAttr = '(min-width:1671px) 33vw, (min-width:1100px) 50vw, 100vw';
/** The grid shows exact halves and quarters of the native -full picture (see screenshots.py). */
const appSrcset = (base: string, width: number) => `${base}-quarter.avif ${width / 4}w, ${base}.avif ${width / 2}w`;

/** A home card's picture: it opens its app in all eight themes, at the reader's theme. */
export function AppShot({ id, lazy }: { id: string; lazy?: boolean }) {
  const app = apps.find((a) => a.id === id)!;
  const [width, height] = fullSize(id);
  return (
    <Gallery label={app.name} pictures={pictures.app(id)} morphTo="origin">
      <ThemeShot>
        {(imageRef) => (
          <picture data-follow="accent mode alt">
            <source media="(prefers-color-scheme:dark)" srcSet={appSrcset(`${id}/poster-dark`, width)} sizes={sizesAttr} />
            <img
              ref={imageRef}
              src={`${id}/poster-light.avif`}
              srcSet={appSrcset(`${id}/poster-light`, width)}
              sizes={sizesAttr}
              width={width / 2}
              height={height / 2}
              alt={`${app.shown ?? app.name} in Knurl Poster`}
              loading={lazy ? 'lazy' : undefined}
            />
          </picture>
        )}
      </ThemeShot>
    </Gallery>
  );
}

/** An island's element on the page: what hydrate.tsx finds and fills. */
export function Island({ id, className }: { id: string; className?: string }) {
  const Figure = islands[id];
  return (
    <div className={className} data-island={id}>
      <Figure />
    </div>
  );
}
