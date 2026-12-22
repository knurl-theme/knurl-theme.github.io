import type { CSSProperties } from 'react';
import { Mark } from '../Mark';
import { accents, modes, name, swatch } from '../theme';
import { tiles } from './bakeoff';
import { era, four, nine } from './figures';

const css = (vars: Record<string, string | number>) => vars as CSSProperties;

/**
 * The About page as prerendered: Poster, with pictures that follow the system's mode. The theme
 * script (src/theme-script.ts) applies the reader's theme before the first paint.
 */
export function About() {
  return (
    <>
      <div className="bar">
        <a className="home" href="/">
          <Mark />
          Knurl
        </a>
        <div className="tools">
          <Picker />
          <a className="about" href="/about/" aria-current="page">
            About
          </a>
        </div>
      </div>
      <article>
        <header className="head">
          <h1>Mid-century modernism for the working desk</h1>
          <p className="lede">
            I have a habit of changing themes. I’ve cycled my editor through more of them than I’d like to admit, and each one promised that this time the
            screen would finally feel finished. Most of them were good in their own way, but none of them added up to a calm desk, because each app went its own
            way and the color always asked for a little more attention than I wanted to give.
          </p>
          <p className="lede">
            I wanted the feeling of a Dieter Rams radio. It’s gray and white, with one orange switch that tells you where to put your finger, and after a week
            of living with it you stop noticing it at all because it does its job and leaves you to do yours. That’s all I ask of the tools on my desk.
          </p>
        </header>
        <div className="knurl wide" role="presentation" />
        <Nine />
        <p>
          Knurl is my go at that. Most of the window is gray, and the theme’s one color marks what you act on, like keywords and links. I named the four themes
          after mid-century materials and borrowed their colors along with the names. Poster takes the vermilion of a two-color travel poster, Brass the warm
          gold of a handle worn bright by hands, Enamel the deep blue of a street sign, and Patina the green that copper turns after a few decades in the rain.
          Each comes in light and dark, and each looks the same in the editor as it does in the terminal and my notes.
        </p>
        <p>
          The type follows the same idea. I set the interface in Geist and the code in Geist Mono, plain grotesques in the Swiss tradition, drawn as one family.
          The labels around your code and the code itself end up feeling like they came from the same hand.
        </p>
        <h2>Measuring my own taste</h2>
        <p>
          I don’t entirely trust my eye. Give me an hour with two grays and I’ll find reasons to love both, usually in favor of whichever one I made last. So I
          hid the labels.
        </p>
        <p>
          Each round put the same code on screen twice, side by side, with one small difference between them, and sometimes the rival was a popular modern
          theme. I picked whichever read better, and the next pair came up. I did that six hundred times, over evenings that ran well past when I meant to stop,
          squinting at grays that were nearly identical and trying to put into words why one pairing of keyword and string felt right while another set my teeth
          on edge.
        </p>
        <Bakeoff />
        <p>
          Some rounds went my way and some didn’t. I was sure a warm gray would feel more mid-century, and it lost to plain neutral gray almost every time. Teal
          was the one I just hated. Patina started out teal, and I spent a lot of those evenings trying to figure out why it bothered me so much, until green
          came along and won nearly every round against it.
        </p>
        <h2>The era I was borrowing from</h2>
        <p>
          When the palette settled, I went back to the people I’d been borrowing from all along. Rams kept his radios white and gray and saved a little orange
          for the one switch he wanted you to press. The Swiss poster designers sold whole cities with two colors and a grotesque, and Le Corbusier spent his
          later years firing bright enamels onto steel, right up to the great painted door at Ronchamp. They all used color where it did a job and let
          everything else step back.
        </p>
        <p>
          Afterward I put photos of the era’s objects next to Knurl on my screen, from the colored buttons on Braun’s radios to Le Corbusier’s enamels, just to
          see them side by side.
        </p>
        <Swatches />
        <h2>The same calm everywhere</h2>
        <p>
          The editor was only ever half the problem. I wanted the terminal to look like the editor and my notes to look like both, so that a string is the same
          color wherever I meet it and a link always looks like a link. Underneath, every app reads one shared palette, worked out in{' '}
          <a href="https://oklch.com">OKLCH</a> so that no color shouts over the others, and bringing Knurl to a new app is mostly a matter of teaching it to
          read that file.
        </p>
        <Four />
        <p>
          Knurl is free and MIT licensed. <a href="/">The site</a> has install steps for each app, and{' '}
          <a href="https://github.com/knurl-theme/palette">the palette</a> is on GitHub if you’d like to take it somewhere new.
        </p>
        <div className="knurl end wide" role="presentation" />
      </article>
    </>
  );
}

function Picker() {
  return (
    <form aria-label="Theme">
      <fieldset className="accent">
        <legend>Theme</legend>
        {accents.map((accent) => (
          <label key={accent} title={name(accent)}>
            <input type="radio" name="accent" id={accent} defaultChecked={accent === 'poster'} />
            <span>
              <i style={css({ '--c': swatch[accent] })} />
              <b>{name(accent)}</b>
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>Mode</legend>
        {modes.map((mode) => (
          <label key={mode}>
            <input type="radio" name="mode" id={mode} />
            <span>{name(mode)}</span>
          </label>
        ))}
      </fieldset>
    </form>
  );
}

/**
 * A figure picture that opens the lightbox, cut to its displayed widths at 1x, 2x and 3x
 * (see team/launch/bakeoff-grid) so text is never rescaled. `base` is its path without
 * the mode and width, in Poster light.
 */
type ShotProps = {
  gallery: string;
  base: string;
  follow: string;
  widths: number[];
  sizes: string;
  width: number;
  height: number;
  alt: string;
  lazy?: boolean;
  low?: boolean;
  className?: string;
  style?: CSSProperties;
};

function Shot(s: ShotProps) {
  const srcset = (mode: string) => s.widths.map((w) => `${s.base}-${mode}-${w}.webp ${w}w`).join(', ');
  const src = s.widths.length > 1 ? s.widths.at(-2) : s.widths[0];
  return (
    <button className={s.className ?? 'shot'} type="button" aria-haspopup="dialog" data-gallery={s.gallery} style={s.style}>
      <picture data-follow={s.follow}>
        <source media="(prefers-color-scheme:dark)" srcSet={srcset('dark')} sizes={s.sizes} />
        <img
          src={`${s.base}-light-${src}.webp`}
          srcSet={srcset('light')}
          sizes={s.sizes}
          width={s.width}
          height={s.height}
          alt={s.alt}
          loading={s.lazy ? 'lazy' : undefined}
          decoding={s.low !== undefined ? 'async' : undefined}
          fetchPriority={s.low ? 'low' : undefined}
        />
      </picture>
    </button>
  );
}

/** Every app, in the reader's accent. */
function Nine() {
  return (
    <figure className="wide">
      <div className="nine">
        {nine.map(([app, title]) => (
          <Shot
            key={app}
            gallery="nine"
            base={`/about/nine/${app}/poster`}
            follow="accent mode alt"
            widths={[224, 336, 364, 728, 1092]}
            sizes="(min-width:1200px) 364px, (max-width:430px) 112px, 30vw"
            width={364}
            height={228}
            alt={`${title} in Knurl Poster`}
          />
        ))}
      </div>
    </figure>
  );
}

/** Visual Studio Code in all four accents. */
function Four() {
  return (
    <figure className="wide">
      <div className="four">
        {four.map((accent) => (
          <Shot
            key={accent}
            gallery="four"
            base={`/about/four/vscode/${accent}`}
            follow="mode alt"
            widths={[342, 513, 552, 1104, 1656]}
            sizes="(min-width:1200px) 552px, (max-width:430px) 171px, 46vw"
            width={552}
            height={381}
            alt={`Visual Studio Code in Knurl ${name(accent)}`}
            lazy
          />
        ))}
      </div>
    </figure>
  );
}

/** The bakeoff: every accent in each round, on a fishbowl that runs edge to edge (see bakeoff.ts). */
function Bakeoff() {
  return (
    <figure className="field-fig bleed" aria-label="The bakeoff">
      <div className="bowl">
        <div className="bulge">
          {tiles.map((tile) => (
            <Shot
              key={tile.base}
              gallery="bakeoff"
              base={`/about/${tile.base}`}
              follow="mode"
              widths={tile.widths}
              sizes={tile.sizes}
              width={tile.width}
              height={tile.height}
              alt={tile.title}
              low={tile.low}
              className={tile.kind ? `shot tile ${tile.kind}` : 'shot tile'}
              style={css(tile.style)}
            />
          ))}
        </div>
      </div>
    </figure>
  );
}

/** The era's colors next to Knurl's. The whole sheet opens a render of it in the lightbox. */
function Swatches() {
  return (
    <figure className="wide">
      <div className="cover-wrap">
        <button className="shot cover" type="button" aria-haspopup="dialog" data-gallery="braun" aria-label={era.label} />
        <ul className="swatches" aria-label={era.label}>
          {era.colors.map(([a, b, from, knurl]) => (
            <li key={from}>
              <span className="chip" style={css({ '--a': a, '--b': b })} />
              <b>{from}</b>
              <span>{knurl}</span>
            </li>
          ))}
        </ul>
      </div>
    </figure>
  );
}
