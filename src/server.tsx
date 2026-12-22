import { renderToString } from 'react-dom/server';
import { Home } from './home/Home';
import { About } from './about/About';

/** The prerendered body of each page, keyed by its path in dist/. */
export const pages = {
  'index.html': () => renderToString(<Home />),
  'about/index.html': () => renderToString(<About />),
};
