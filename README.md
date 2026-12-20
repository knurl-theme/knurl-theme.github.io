# Knurl website

The page at [knurl-theme.github.io](https://knurl-theme.github.io). It shows [Knurl](https://github.com/knurl-theme) in different apps, with a link to install each one.

The page is one file, `index.html`. `screenshots.py` makes its pictures, and the ones in every app's repository.

## Screenshots

Each app has eight, one for each accent in light and dark: a real window, centered on a quiet photo of a mid-century object. Their sources are in the app's repository, in `docs/screenshots/source`:

- `<accent>-<light|dark>.webp`, eight captures of the window
- `background.jpg`, the photo

Clone the app repositories next to this one and run `uv run --with pillow screenshots.py`, or name the apps to build. It stops if a capture is in the wrong mode or repeats another one, and otherwise writes:

- `docs/screenshots/<accent>-<light|dark>.webp` in the app's repository, for its README
- `docs/screenshots/social.jpg`, for its social preview
- `<app>/` here, for this page

## Add an app

1. Capture the app's own window in all eight themes, at retina size, without its shadow. Show the same content each time and nothing personal. If the window is see-through, put a plain white or `#1d1d1f` sheet behind it.
2. Pick an [Unsplash](https://unsplash.com) photo of a mid-century object that no other app uses. Blur it and give it a fine texture in [ASCII Magic](https://www.ascii-magic.com), so that the window stands out. Add its credit below.
3. Save both as sources, add the app to `APPS` in `screenshots.py` and run it.
4. Add the app to `index.html` and to the [organization page](https://github.com/knurl-theme/.github/blob/main/profile/README.md).
5. In the app's repository, show `cobalt-light.webp` and `cobalt-dark.webp` in the README, set the website to this page, and upload `social.jpg` under **Settings**, **Social preview**.

## Credits

Photos from Unsplash by [Clay Banks](https://unsplash.com/photos/leather-lounge-chair-in-cozy-room-qnYCGP8Xd0g), [Patrick Robert Doyle](https://unsplash.com/photos/white-light-bulb-turned-on-in-a-dark-room-6oGtzpT6-W0), [Steffen Petermann](https://unsplash.com/photos/a-black-lamp-on-a-white-table-next-to-a-green-wall-cGcFrQTQ3Jo), [John Schaidler](https://unsplash.com/photos/yellow-plastic-chair-DgQGKKLaVhY), [Galih Jelih](https://unsplash.com/photos/desk-with-lamp-clock-and-teddy-bear-CpSLo20JAnI), [Luca Onniboni](https://unsplash.com/photos/teal-and-black-typewriter-machine-4v9Kk01mEbY), [Xiangkun ZHU](https://unsplash.com/photos/a-starburst-chandelier-with-colorful-accents-cNmnF5jxOVs), styled with [ASCII Magic](https://www.ascii-magic.com).

## License

[MIT](LICENSE). The photos are under the [Unsplash license](https://unsplash.com/license).
