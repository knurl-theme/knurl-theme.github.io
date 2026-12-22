"""Builds every Knurl screenshot from the sources in each app's repository. See README.md."""
import math
from concurrent.futures import ProcessPoolExecutor
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageStat

HERE = Path(__file__).resolve().parent
PUBLIC = HERE / 'public'
APPS = 'vscode ghostty obsidian zed thymer neovim raycast sublime jetbrains'.split()
ACCENTS = 'poster brass enamel patina'.split()
MODES = {'light': ('#e1e1e6', .8, (0, 0, 0, 80)), 'dark': ('#0f0f10', .55, (255, 255, 255, 80))}
SQUARE = {}  # captures with square corners, and the radius to round them to
SHARE = .78  # the window's height on its 16:10 picture
STEP = (96, 60)  # native pictures are whole steps of 16:10, so a half, a quarter and a third are whole pixels


def window(app, source, theme, height=None):
    """The app's window as captured, or resized to height pixels."""
    im = Image.open(source / f'{theme}.webp')
    if app in SQUARE:
        mask = Image.new('L', (im.width * 4, im.height * 4))
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, mask.width - 1, mask.height - 1), SQUARE[app] * 4, 255)
        im = im.convert('RGB')
        im.putalpha(mask.resize(im.size, Image.LANCZOS))
    im = im.convert('RGBA')
    return im if height is None else im.resize((round(im.width * height / im.height), height), Image.LANCZOS)


def check(source):
    """Stops on a capture that is in the wrong mode or repeats another one."""
    seen = {}
    for theme in (f'{accent}-{mode}' for accent in ACCENTS for mode in MODES):
        im = Image.open(source / f'{theme}.webp').convert('RGB')
        if (ImageStat.Stat(im.convert('L')).median[0] > 128) != theme.endswith('light'):
            sys.exit(f'{source / theme}.webp is in the wrong mode')
        if twin := seen.get(im.tobytes()):
            sys.exit(f'{source / theme}.webp is the same picture as {twin}')
        seen[im.tobytes()] = theme


def picture(app, theme, size, share=SHARE):
    """The app's window resized to fit a picture of a fixed size, for previews that need one."""
    front = window(app, HERE.parent / app / 'docs/screenshots/source', theme, round(size[1] * share))
    return compose(app, theme, size, front, ((size[0] - front.width) // 2, (size[1] - front.height) // 2))


def native(app, theme):
    """The window pixel for pixel, on a 16:10 picture built around it: no pixel of it is resampled.
    It sits on a multiple of 4 pixels, so the half and quarter sizes average whole 2x2 and 4x4 blocks."""
    front = window(app, HERE.parent / app / 'docs/screenshots/source', theme)
    k = math.ceil(max(front.height / SHARE / STEP[1], front.width / .9 / STEP[0]))
    size = (STEP[0] * k, STEP[1] * k)
    return compose(app, theme, size, front, ((size[0] - front.width) // 8 * 4, (size[1] - front.height) // 8 * 4))


def compose(app, theme, size, front, at):
    """front at position at on the app's photo, with a soft shadow and a fine edge."""
    source = HERE.parent / app / 'docs/screenshots/source'
    base, strength, edge = MODES[theme.split('-')[1]]
    (w, h), photo = size, Image.open(source / 'background.jpg')
    scale = max(w / photo.width, h / photo.height) * 1.05
    photo = photo.resize((round(photo.width * scale), round(photo.height * scale)), Image.LANCZOS)
    x, y = (photo.width - w) // 2, (photo.height - h) // 2
    im = Image.blend(Image.new('RGB', size, base), photo.crop((x, y, x + w, y + h)), strength)
    shape = Image.new('L', size)
    shape.paste(front.getchannel('A'), at)
    shadow = Image.new('L', size)
    shadow.paste(front.getchannel('A'), (at[0], at[1] + round(h * .018)))
    im.paste((0, 0, 0), (0, 0), shadow.filter(ImageFilter.GaussianBlur(h * .03)).point(lambda v: v * .4))
    line = shape.filter(ImageFilter.MaxFilter(2 * max(1, round(h / 1000)) + 1))
    im.paste(edge[:3], (0, 0), line.point(lambda v: v * edge[3] // 255))
    im.paste(front, at, front)
    return im


# --site builds only this page's pictures, into public/: what the deploy workflow runs. Without it, the
# app repositories' pictures are rebuilt too.
SITE_ONLY = '--site' in sys.argv


def build(app):
    out, site = HERE.parent / app / 'docs/screenshots', PUBLIC / app
    site.mkdir(parents=True, exist_ok=True)
    pair = []
    for accent in ACCENTS:
        for mode in MODES:
            theme = f'{accent}-{mode}'
            if not SITE_ONLY:
                picture(app, theme, (3200, 2000)).save(out / f'{theme}.webp', quality=90, method=6)
            # For this page: the window at its captured pixels for the lightbox, lossless, then exact halves and
            # quarters for the grid (box filter: each pixel averages a whole block). The grid sizes are AVIF with
            # full chroma (4:4:4): a quarter of the lossless size, and colored text keeps its edges, unlike 4:2:0.
            full = native(app, theme)
            half = full.reduce(2)
            full.save(site / f'{theme}-full.webp', lossless=True, method=6)
            half.save(site / f'{theme}.avif', quality=92, subsampling='4:4:4', speed=4)
            full.reduce(4).save(site / f'{theme}-quarter.avif', quality=92, subsampling='4:4:4', speed=4)
            if accent == 'poster':
                pair.append(half)
    readme = Image.new('RGB', (pair[0].width * 2, pair[0].height))
    readme.paste(pair[0], (0, 0))
    readme.paste(pair[1], (pair[0].width, 0))
    readme.save(site / 'readme.webp', lossless=True, method=6)  # Poster light | Poster dark, for the app's README
    if SITE_ONLY:
        return
    social = picture(app, 'poster-light', (2560, 1280), .82).resize((1280, 640), Image.LANCZOS)
    social.save(out / 'social.jpg', quality=92)
    if app == 'vscode':
        social.save(PUBLIC / 'social.jpg', quality=92)
    if app in ('obsidian', 'thymer'):  # these apps' directories read a PNG from the top of the repository
        size = (1536, 864) if app == 'obsidian' else (1920, 1200)
        picture(app, 'poster-light', size, .82).save(out.parents[1] / 'screenshot.png', optimize=True)


if __name__ == '__main__':
    apps = [a for a in sys.argv[1:] if a != '--site'] or APPS
    for app in apps:
        check(HERE.parent / app / 'docs/screenshots/source')
    with ProcessPoolExecutor() as pool:  # one app per core
        list(pool.map(build, apps))
