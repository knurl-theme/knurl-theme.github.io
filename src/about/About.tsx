import type { CSSProperties } from 'react';
import { Mark } from '../Mark';
import { accents, modes, name, swatch } from '../theme';
import { Island } from '../islands';
import { era } from './figures';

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
        <Rule />
        <Nine />
        <p>
          Knurl is my go at that. Most of the window is gray, and the theme’s one color marks what you act on, like keywords and links. I named the four themes
          after mid-century materials and borrowed their colors along with the names. Poster takes the vermilion of a two-color travel poster, Brass the warm
          gold of a handle worn bright by hands, Enamel the deep blue of a street sign, and Patina the green that copper turns after a few decades in the rain.
          Each comes in light and dark, and each looks the same in the editor as it does in the terminal and my notes.
        </p>
        <p>
          The type follows the same idea. I set the interface in Geist and the code in Geist Mono, two plain grotesques in the Swiss tradition that belong to one
          family. The menus around your code and the code itself end up looking like parts of the same thing.
        </p>
        <h2>Measuring my own taste</h2>
        <p>
          I don’t entirely trust my eye. Give me an hour with two grays and I’ll find reasons to love both, usually in favor of whichever one I made last. After a
          while I started comparing them with their names hidden.
        </p>
        <p>
          Each round put the same code on screen twice, side by side, with one small difference between them, and sometimes the rival was a popular modern
          theme. I picked whichever read better, and the next pair came up. I did that six hundred times, over evenings that ran well past when I meant to stop,
          squinting at grays that were nearly identical and trying to put into words why one pair of colors felt right while another set my teeth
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
        <h2>Beyond the editor</h2>
        <p>
          The editor was only ever half the problem. I wanted the terminal to look like the editor and my notes to look like both, so that a string is the same
          color wherever I meet it and a link always looks like a link. Underneath, every app reads one shared palette, worked out in{' '}
          <a href="https://oklch.com">OKLCH</a> so that no color shouts over the others, and bringing Knurl to a new app is mostly a matter of teaching it to
          read that file.
        </p>
        <Four />
        <p>
          Knurl is free and open source. <a href="/">The site</a> has install steps for each app, and{' '}
          <a href="https://github.com/knurl-theme/palette">the palette</a> is on GitHub if you’d like to take it somewhere new.
        </p>
        <Rule diamond />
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
            <input type="radio" name="accent" id={accent} defaultChecked={accent === 'poster'} aria-label={name(accent)} />
            <span>
              <i style={css({ '--c': swatch[accent] })} />
              <b>{name(accent)}</b>
            </span>
          </label>
        ))}
      </fieldset>
      <fieldset className="mode">
        <legend>Mode</legend>
        {modes.map((mode) => (
          <label key={mode} title={name(mode)}>
            <input type="radio" name="mode" id={mode} aria-label={name(mode)} />
            <span>
              <i />
              <b>{name(mode)}</b>
            </span>
          </label>
        ))}
      </fieldset>
    </form>
  );
}

/** The app figure, in the reader's accent. */
function Nine() {
  return (
    <figure className="wide">
      <Island id="nine" className="nine" />
    </figure>
  );
}

/** Visual Studio Code in all four accents. */
function Four() {
  return (
    <figure className="wide">
      <Island id="four" className="four" />
    </figure>
  );
}

/** The bakeoff: every accent in each round, on a fishbowl that runs edge to edge (see bakeoff.ts). */
function Bakeoff() {
  return (
    <figure className="field-fig bleed" aria-label="The bakeoff">
      <div className="bowl">
        <Island id="bakeoff" className="bulge" />
      </div>
    </figure>
  );
}

/** The era's colors next to Knurl's. The whole sheet opens a render of it in the lightbox. */
function Swatches() {
  return (
    <figure className="wide">
      <div className="cover-wrap">
        <Island id="braun" />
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

/**
 * The knurled rule: the logo's crosshatch, as one SVG. Its lines cross every 10px along the
 * middle, and the diamond sits on the crossing at the rule's center like the logo's, its corners
 * in the middle of the four cells around it and its edges parallel to the lines. The SVG is
 * wider than any screen and its center is placed on a whole pixel (see about.css), so the
 * lattice runs out evenly at both ends.
 */
function Rule({ diamond }: { diamond?: boolean }) {
  return (
    <div className={diamond ? 'knurl end' : 'knurl'} role="presentation">
      <svg width="4000" height="16" viewBox="0 0 4000 16" aria-hidden="true">
        <defs>
          <pattern id={diamond ? 'hatch-end' : 'hatch'} x="1995" y="3" width="10" height="10" patternUnits="userSpaceOnUse">
            <path d="M-1-1L11 11M11-1L-1 11" stroke="var(--rule)" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="4000" height="16" fill={`url(#${diamond ? 'hatch-end' : 'hatch'})`} />
        {diamond && <path d="M2000 3L2005 8L2000 13L1995 8Z" fill="var(--fill)" />}
      </svg>
    </div>
  );
}
