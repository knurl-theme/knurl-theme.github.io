"""Builds every Knurl screenshot from the sources in each app's repository. See README.md."""
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageStat

HERE = Path(__file__).resolve().parent
APPS = 'vscode ghostty obsidian zed thymer neovim raycast sublime jetbrains'.split()
ACCENTS = 'poster brass enamel patina'.split()
MODES = {'light': ('#e1e1e6', .8, (0, 0, 0, 80)), 'dark': ('#0f0f10', .55, (255, 255, 255, 80))}
SQUARE = {'thymer': 32}  # captures with square corners, and the radius to round them to


def window(app, source, theme, height):
    im = Image.open(source / f'{theme}.webp')
    if app in SQUARE:
        mask = Image.new('L', (im.width * 4, im.height * 4))
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, mask.width - 1, mask.height - 1), SQUARE[app] * 4, 255)
        im = im.convert('RGB')
        im.putalpha(mask.resize(im.size, Image.LANCZOS))
    return im.resize((round(im.width * height / im.height), height), Image.LANCZOS)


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


def picture(app, theme, size, share=.78):
    """The app's window, centered on its photo."""
    source = HERE.parent / app / 'docs/screenshots/source'
    base, strength, edge = MODES[theme.split('-')[1]]
    (w, h), photo = size, Image.open(source / 'background.jpg')
    scale = max(w / photo.width, h / photo.height) * 1.05
    photo = photo.resize((round(photo.width * scale), round(photo.height * scale)), Image.LANCZOS)
    x, y = (photo.width - w) // 2, (photo.height - h) // 2
    im = Image.blend(Image.new('RGB', size, base), photo.crop((x, y, x + w, y + h)), strength)
    front = window(app, source, theme, round(h * share))
    x, y = (w - front.width) // 2, (h - front.height) // 2
    shape = Image.new('L', size)
    shape.paste(front.getchannel('A'), (x, y))
    shadow = Image.new('L', size)
    shadow.paste(front.getchannel('A'), (x, y + round(h * .018)))
    im.paste((0, 0, 0), (0, 0), shadow.filter(ImageFilter.GaussianBlur(h * .03)).point(lambda v: v * .4))
    line = shape.filter(ImageFilter.MaxFilter(2 * max(1, round(h / 1000)) + 1))
    im.paste(edge[:3], (0, 0), line.point(lambda v: v * edge[3] // 255))
    im.paste(front, (x, y), front)
    return im


for app in sys.argv[1:] or APPS:
    out, site = HERE.parent / app / 'docs/screenshots', HERE / app
    check(out / 'source')
    site.mkdir(exist_ok=True)
    pair = Image.new('RGB', (3200, 1000))
    for accent in ACCENTS:
        for mode in MODES:
            im = picture(app, f'{accent}-{mode}', (3200, 2000))
            im.save(out / f'{accent}-{mode}.webp', quality=90, method=6)
            im.resize((1920, 1200), Image.LANCZOS).save(site / f'{accent}-{mode}.webp', quality=82, method=6)
            im.resize((960, 600), Image.LANCZOS).save(site / f'{accent}-{mode}-960.webp', quality=82, method=6)
            im.save(site / f'{accent}-{mode}-full.webp', quality=86, method=6)  # the lightbox, 1:1 on a 2x screen
            if accent == 'poster':
                pair.paste(im.resize((1600, 1000), Image.LANCZOS), (0 if mode == 'light' else 1600, 0))
    pair.save(site / 'readme.webp', quality=82, method=6)  # Poster light | Poster dark, for the app's README
    social = picture(app, 'poster-light', (2560, 1280), .82).resize((1280, 640), Image.LANCZOS)
    social.save(out / 'social.jpg', quality=92)
    if app == 'vscode':
        social.save(HERE / 'social.jpg', quality=92)
    if app in ('obsidian', 'thymer'):  # these apps' directories read a PNG from the top of the repository
        size = (1536, 864) if app == 'obsidian' else (1920, 1200)
        picture(app, 'poster-light', size, .82).save(out.parents[1] / 'screenshot.png', optimize=True)
