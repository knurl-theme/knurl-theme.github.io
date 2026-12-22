import type { CSSProperties } from 'react';
import { Mark } from '../Mark';
import { accents, modes, name, swatch } from '../theme';
import { apps, fullSize, type App } from './apps';

const sizesAttr = '(min-width:1671px) 33vw, (min-width:1100px) 50vw, 100vw';
/** The grid shows exact halves and quarters of the native -full picture (see screenshots.py). */
const srcset = (base: string, width: number) => `${base}-quarter.avif ${width / 4}w, ${base}.avif ${width / 2}w`;

/**
 * The home page as prerendered: Poster, with pictures that follow the system's mode. The theme
 * script (src/theme-script.ts) applies the reader's theme before the first paint.
 */
export function Home() {
  return (
    <>
      <header>
        <div>
          <h1>
            <Mark />
            Knurl
          </h1>
          <p>Mid-century modernism for the working desk. A light and dark theme for your favorite apps.</p>
        </div>
        <div className="tools">
          <form data-preload="">
            <fieldset>
              <legend>Theme</legend>
              <div>
                {accents.map((accent) => (
                  <label key={accent}>
                    <input type="radio" name="accent" id={accent} defaultChecked={accent === 'poster'} />
                    <span>
                      <i style={{ '--c': swatch[accent] } as CSSProperties} />
                      {name(accent)}
                    </span>
                  </label>
                ))}
              </div>
            </fieldset>
            <fieldset className="mode">
              <legend>Mode</legend>
              <div>
                {modes.map((mode) => (
                  <label key={mode}>
                    <input type="radio" name="mode" id={mode} />
                    <span>{name(mode)}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          </form>
          <a className="about" href="/about/">
            About
          </a>
        </div>
      </header>
      <main>
        {apps.map((app, i) => (
          <Card key={app.id} app={app} lazy={i > 2} />
        ))}
      </main>
    </>
  );
}

function Card({ app, lazy }: { app: App; lazy: boolean }) {
  const [width, height] = fullSize(app.id);
  return (
    <article id={app.id}>
      <button className="shot" type="button" aria-haspopup="dialog" data-gallery={app.id}>
        <picture data-follow="accent mode alt">
          <source media="(prefers-color-scheme:dark)" srcSet={srcset(`${app.id}/poster-dark`, width)} sizes={sizesAttr} />
          <img
            src={`${app.id}/poster-light.avif`}
            srcSet={srcset(`${app.id}/poster-light`, width)}
            sizes={sizesAttr}
            width={width / 2}
            height={height / 2}
            alt={`${app.shown ?? app.name} in Knurl Poster`}
            loading={lazy ? 'lazy' : undefined}
          />
        </picture>
      </button>
      <h2>{app.name}</h2>
      <p>{app.about}</p>
      <div className="links">
        <a className="install" href={app.install} aria-label={`Install ${app.label ?? app.name}`}>
          Install
        </a>
        <a className="source" href={`https://github.com/knurl-theme/${app.id}`} aria-label={`${app.name} source`}>
          Source
        </a>
      </div>
    </article>
  );
}
