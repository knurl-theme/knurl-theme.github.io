import sizes from 'virtual:sizes/home';

/** The apps. `id` is the folder of its pictures in public/ and the page anchor. */
export type App = {
  id: string;
  name: string;
  /** The app's window in the picture, if it isn't named after the app. */
  shown?: string;
  about: string;
  install: string;
  label?: string;
};

const list: App[] = [
  {
    id: 'vscode',
    name: 'Visual Studio Code',
    about: 'A code editor for almost any language.',
    install: 'https://marketplace.visualstudio.com/items?itemName=knurl-theme.knurl',
  },
  { id: 'ghostty', name: 'Ghostty', about: 'A terminal for Mac and Linux.', install: 'https://github.com/knurl-theme/ghostty#install' },
  { id: 'obsidian', name: 'Obsidian', about: 'A notes app for linked Markdown files.', install: 'https://community.obsidian.md/themes/knurl' },
  { id: 'zed', name: 'Zed', about: 'A code editor for writing code together.', install: 'https://github.com/knurl-theme/zed#install' },
  { id: 'thymer', name: 'Thymer', about: 'A planner for notes and tasks.', install: 'https://github.com/knurl-theme/thymer#install' },
  { id: 'neovim', name: 'Neovim', about: 'A text editor for the terminal.', install: 'https://github.com/knurl-theme/neovim#install' },
  { id: 'raycast', name: 'Raycast', about: 'A launcher for Mac and Windows.', install: 'https://github.com/knurl-theme/raycast#install' },
  {
    id: 'sublime',
    name: 'Sublime Text',
    about: 'A code editor that opens fast. The same themes work in bat and delta.',
    install: 'https://github.com/knurl-theme/sublime#sublime-text',
  },
  {
    id: 'jetbrains',
    name: 'JetBrains IDEs',
    shown: 'IntelliJ IDEA',
    about: 'IntelliJ IDEA, PyCharm, WebStorm and the rest of the family.',
    install: 'https://github.com/knurl-theme/jetbrains#install',
    label: 'for JetBrains IDEs',
  },
  { id: 'pi', name: 'pi', about: 'A coding agent for the terminal.', install: 'https://github.com/knurl-theme/pi#install' },
  { id: 'helix', name: 'Helix', about: 'A text editor for the terminal, with selections first.', install: 'https://github.com/knurl-theme/helix#install' },
  { id: 'kitty', name: 'kitty', about: 'A terminal for Mac and Linux, with tabs and split windows.', install: 'https://github.com/knurl-theme/kitty#install' },
];

/** The apps in the order every list on the site shows them: by name, alphabetically, so a new app needs no placing. */
export const apps = list.toSorted((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));

/** The size of an app's native -full picture; all eight themes share it. */
export const fullSize = (app: string) => sizes[`${app}/poster-light-full.webp`];
