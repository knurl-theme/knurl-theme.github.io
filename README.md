# Knurl website

The page at [knurl-theme.github.io](https://knurl-theme.github.io). It shows [Knurl](https://github.com/knurl-theme) in different apps, with a link to install each one.

The site is built with [Vite](https://vite.dev), React (as Preact's compat layer) and TypeScript, and every page is prerendered to plain HTML: it reads fine without JavaScript. The pages are components in `src/`: the home page in `src/home/`, the About page in `src/about/`. A small script, `src/theme-script.ts`, runs the theme picker and is inlined in each page. The figures whose pictures open the lightbox ([Ramka](https://ramka.dev)) are islands, in `src/islands.tsx`: they load and hydrate when the pointer, a finger or the keyboard first reaches one, so a page ships about 2 kB of JavaScript until then.

`screenshots.py` makes every app picture, and `logo.py` makes the logo. The app pictures aren't kept here or in the app repositories, which keep only their sources: the [deploy workflow](.github/workflows/deploy.yml) builds them from those sources and publishes the site on every push to `main`.

To work on the site, clone the app repositories next to this one, then:

```sh
uv run --with pillow screenshots.py   # the app pictures, into public/
npm install
npm run dev       # a live preview
npm run build     # the site, in dist/
npm run preview   # serves dist/
```

## Screenshots

Each app has eight, one for each accent in light and dark: a real window, centered on a quiet photo of a mid-century object. Their sources are in the app's repository, in `docs/screenshots/source`:

- `<accent>-<light|dark>.webp`, eight captures of the window, lossless, in sRGB with the profile embedded
- `background.jpg`, the photo

Clone the app repositories next to this one and run `uv run --with pillow screenshots.py`, or name the apps to build. It stops if a capture isn't in sRGB, is in the wrong mode or repeats another one, and otherwise writes into `public/<app>/`, which the site publishes at `https://knurl-theme.github.io/<app>/`:

- `<accent>-<light|dark>-full.webp`, the window at its captured pixels on a 16:10 picture built around it, lossless, for the lightbox; `.avif` and `-quarter.avif`, its exact half and quarter, for the grid
- `readme.webp`, Poster light and dark side by side at half size, for the app's README
- `social.jpg`, 1280×640, for the app repository's social preview; Visual Studio Code's is also this site's `public/social.jpg`
- `screenshot.png`, for Obsidian and Thymer only: their theme directories read it from the top of the app's repository, so that's the one picture an app repository commits

It writes nothing into the app repositories.

Text stays sharp because no window pixel is ever resampled by an odd factor: the lightbox shows `-full` one pixel per screen pixel, and the smaller sizes average whole 2×2 and 4×4 blocks. Nothing with text uses 4:2:0 chroma, which smears colored glyph edges: `-full` is lossless and the AVIFs are 4:4:4.

## Add an app

1. Capture the app's own window in all eight themes, at retina size, without its shadow. Show the same content each time and nothing personal. If the window is see-through, put a plain white or `#1d1d1f` sheet behind it.
2. Pick an [Unsplash](https://unsplash.com) photo of a mid-century object that no other app uses. Blur it and give it a fine texture in [ASCII Magic](https://www.ascii-magic.com), so that the window stands out. Add its credit below.
3. Save both as sources in the app's repository. A Mac captures a window in its display's own colors, so convert the captures from the profile in the PNG to sRGB first. Then add the app to `APPS` in `screenshots.py` and run it to check the pictures. Commit only the sources; neither repository keeps what it builds.
4. Add the app to `src/home/apps.ts` and to the [organization page](https://github.com/knurl-theme/.github/blob/main/profile/README.md). Every list of apps on the site is sorted by name for you, so the new one can go anywhere in `apps.ts`; the organization page's list has to be in alphabetical order, which its checks enforce. Pushing to `main` publishes it.
5. In the app's repository, show `https://knurl-theme.github.io/<app>/readme.webp` in the README with a link to `https://knurl-theme.github.io/#<app>`, set the website to this page, and, once the site is published, download `https://knurl-theme.github.io/<app>/social.jpg` and upload it under **Settings**, **Social preview**. Do the same whenever the app's sources change. For Obsidian and Thymer, also copy `public/<app>/screenshot.png` to the top of the app's repository then.

## Logo

A knurled disc: a crosshatch with one diamond in the theme's main color. Poster is the main logo; each app can use its own theme's. The hatch opens up as the mark shrinks, so there are three drawings: `large` from 48 px, `medium` for 24 and 32 px, and `small` for 16 px.

Clone the [palette](https://github.com/knurl-theme/palette) next to this repository and run `uv run --with pillow --with fonttools logo.py`. It takes every color from `palette.json`, outlines the name in Geist Medium, and writes, for each theme in light and dark, into `logo/` (kept here, not published):

- `logo/mark/`, the mark in all three drawings, as SVG
- `logo/icon/`, the mark on a transparent background at 1024, 512 and 180 px, for app icons and avatars
- `logo/favicon/`, an `.ico`, and an SVG that follows the system's light or dark mode
- `logo/lockup/`, the mark beside the name, as SVG
- `logo/social/`, a 1280×640 card

The site publishes only what it and the organization page use, in Poster: `public/favicon.svg`, `favicon.ico`, `icon.png` and `public/logo/lockup/`.

## Credits

Photos from Unsplash by [Clay Banks](https://unsplash.com/photos/leather-lounge-chair-in-cozy-room-qnYCGP8Xd0g), [Patrick Robert Doyle](https://unsplash.com/photos/white-light-bulb-turned-on-in-a-dark-room-6oGtzpT6-W0), [Steffen Petermann](https://unsplash.com/photos/a-black-lamp-on-a-white-table-next-to-a-green-wall-cGcFrQTQ3Jo), [John Schaidler](https://unsplash.com/photos/yellow-plastic-chair-DgQGKKLaVhY), [Galih Jelih](https://unsplash.com/photos/desk-with-lamp-clock-and-teddy-bear-CpSLo20JAnI), [Luca Onniboni](https://unsplash.com/photos/teal-and-black-typewriter-machine-4v9Kk01mEbY), [Xiangkun ZHU](https://unsplash.com/photos/a-starburst-chandelier-with-colorful-accents-cNmnF5jxOVs), [Bernd Dittrich](https://unsplash.com/photos/vintage-record-player-with-wooden-accents-and-grilles-zmfYr3x_WG0), [Alexandr Popadin](https://unsplash.com/photos/vintage-wooden-radio-with-fabric-speaker-grille-fkwQqNci3Z8), [Julian Hochgesang](https://unsplash.com/photos/black-and-white-analog-desk-clock-SRXx3jFexHw), [John Cameron](https://unsplash.com/photos/a-group-of-three-chairs-sitting-next-to-each-other-Csq8SCnWZ9M), [Quino Al](https://unsplash.com/photos/black-rotary-dial-phone-on-white-surface-8gWEAAXJjtI), styled with [ASCII Magic](https://www.ascii-magic.com).

## License

[MIT](LICENSE). The photos are under the [Unsplash license](https://unsplash.com/license).
