import type { CSSProperties } from 'react';
import { Mark } from '../Mark';
import { accents, modes, name, swatch } from '../theme';
import { Island } from '../islands';
import { apps, type App } from './apps';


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
          <form>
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
        {apps.map((app) => (
          <Card key={app.id} app={app} />
        ))}
      </main>
    </>
  );
}

function Card({ app }: { app: App }) {
  return (
    <article id={app.id}>
      <Island id={app.id} />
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
