"""Builds the Knurl logo from the palette. See README.md."""
import io
import json
import zipfile
import urllib.request
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen

HERE = Path(__file__).resolve().parent
PUBLIC = HERE / 'public'
OUT = HERE / 'logo'  # the logo in every theme, kept here and not published
PALETTE = json.loads((HERE.parent / 'palette/palette.json').read_text())
GEIST = ('https://github.com/vercel/geist-font/releases/download/v1.10.0/geist-font-v1.10.0.zip',
         'geist-font/Geist/ttf/Geist-Medium.ttf')
ACCENTS = 'poster brass enamel patina'.split()
MAIN = 'poster'
GRAY = {k: v['hex'] for k, v in PALETTE['gray'].items()}
MODES = {'light': dict(ink=GRAY['23'], face=GRAY['100'], quiet=GRAY['48'], paper=GRAY['97']),
         'dark': dict(ink=GRAY['94'], face=GRAY['23'], quiet=GRAY['71'], paper=GRAY['20'])}


def accent(name, mode):
    """The accent's button color in light mode, its link color in dark mode."""
    return PALETTE['accent'][name][mode]['fill' if mode == 'light' else 'link']['hex']


# The mark: a knurled disc, a crosshatch at about 35 degrees, with one diamond in the accent.
# The hatch opens up as the mark shrinks, so it stays crisp: (step, line, rim, diamond position, diamond size, offset)
DRAWINGS = {'large': (17, 3.2, 3.2, (11, 8), 8.5, -120),   # 48 px and up
            'medium': (28, 6, 6, (7, 5), 12, -129),         # 24 to 32 px
            'small': (36, 8, 7, (7, 5), 13, -173)}          # 16 px
RUN = 170 / 120


def drawing(px):
    return 'large' if px >= 48 else 'medium' if px > 16 else 'small'


def shapes(size):
    """The mark on a 100-unit square: hatch lines, rim width and the accent diamond's corners."""
    step, line, rim, (i, j), h, off = DRAWINGS[size]
    lines = []
    for n in range(-6, 30):
        k = off + n * step
        lines += [((k - 60, -10), (k + 110, 110)), ((k + 110, -10), (k - 60, 110))]
    k1, k2 = off + i * step, off + j * step
    t = (k2 - k1 + 170) / 2
    x, y = k1 - 60 + t, t / RUN - 10
    return lines, line, rim, [(x, y - h), (x + h, y), (x, y + h), (x - h, y)]


def n(v):
    return f'{v:.2f}'.rstrip('0').rstrip('.')


def mark_svg(size, ink, face, acc, uid='knurl'):
    """The mark as SVG elements on a 100-unit square."""
    lines, line, rim, diamond = shapes(size)
    hatch = ''.join(f'<line x1="{n(a)}" y1="{n(b)}" x2="{n(c)}" y2="{n(d)}"/>' for (a, b), (c, d) in lines)
    return (f'<defs><clipPath id="{uid}"><circle cx="50" cy="50" r="44"/></clipPath></defs>'
            f'<circle cx="50" cy="50" r="44" fill="{face}"/>'
            f'<g clip-path="url(#{uid})" stroke="{ink}" stroke-width="{line}">{hatch}</g>'
            f'<circle cx="50" cy="50" r="{n(44 - rim / 2)}" fill="none" stroke="{ink}" stroke-width="{rim}"/>'
            f'<path d="M{"L".join(f"{n(x)} {n(y)}" for x, y in diamond)}Z" fill="{acc}"/>')


def svg(inner, w=100, h=100):
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {n(w)} {n(h)}">{inner}</svg>\n'


def mark_png(px, ink, face, acc, scale=1.0):
    """The mark drawn at px pixels on a transparent background, 4x supersampled. scale leaves a margin."""
    s = 4
    big = px * s
    u = big / 100 * scale
    o = big * (1 - scale) / 2
    P = lambda x, y: (o + x * u, o + y * u)
    im = Image.new('RGBA', (big, big), (0, 0, 0, 0))
    lines, line, rim, diamond = shapes(drawing(round(px * scale)))
    disc = Image.new('L', (big, big))
    ImageDraw.Draw(disc).ellipse((*P(6, 6), *P(94, 94)), 255)
    layer = Image.new('RGBA', (big, big), face)
    d = ImageDraw.Draw(layer)
    for a, b in lines:
        d.line((P(*a), P(*b)), ink, round(line * u))
    im.paste(layer, (0, 0), disc)
    d = ImageDraw.Draw(im)
    d.ellipse((*P(6, 6), *P(94, 94)), outline=ink, width=round(rim * u))
    d.polygon([P(x, y) for x, y in diamond], acc)
    return im.resize((px, px), Image.LANCZOS)


def geist():
    with urllib.request.urlopen(GEIST[0]) as r:
        return zipfile.ZipFile(io.BytesIO(r.read())).read(GEIST[1])


def outline(font, text, size, track=-0.02):
    """Text as one SVG path, baseline at 0. Returns the path, its width and the cap height."""
    glyphs, cmap, upm = font.getGlyphSet(), font.getBestCmap(), font['head'].unitsPerEm
    scale, x, d = size / upm, 0, []
    for ch in text:
        g = cmap[ord(ch)]
        pen = SVGPathPen(glyphs)
        glyphs[g].draw(TransformPen(pen, (scale, 0, 0, -scale, x, 0)))
        d.append(pen.getCommands())
        x += font['hmtx'][g][0] * scale + track * size
    return ' '.join(d), x - track * size, font['OS/2'].sCapHeight * scale


def lockup(font, name, mode, size=192):
    """The mark beside the name, the mark 1.5 times the cap height."""
    c = MODES[mode]
    d, width, cap = outline(font, 'Knurl', size)
    dia, gap, pad = cap * 1.5, size * .28, size * .25
    w, h = pad + dia + gap + width + pad, pad * 2 + dia
    s = dia / 88
    return svg(f'<g transform="translate({n(pad - 6 * s)} {n(pad - 6 * s)}) scale({n(s)})">'
               f'{mark_svg("large", c["ink"], c["face"], accent(name, mode))}</g>'
               f'<path transform="translate({n(pad + dia + gap)} {n(pad + dia / 2 + cap / 2)})" d="{d}" fill="{c["ink"]}"/>', w, h)


def social(ttf, name, mode):
    """A 1280x640 card: the name and the line on the left, the mark on the right."""
    c = MODES[mode]
    im = Image.new('RGB', (1280, 640), c['paper'])
    d = ImageDraw.Draw(im)
    title = ImageFont.truetype(io.BytesIO(ttf), 132)
    line = ImageFont.truetype(io.BytesIO(ttf), 30)
    d.text((96, 330), 'Knurl', c['ink'], title, anchor='ls')
    d.text((100, 400), 'Mid-century modernism for the working desk.', c['quiet'], line, anchor='ls')
    m = mark_png(410, c['ink'], c['face'], accent(name, mode))
    im.paste(m, (1184 - 382, 320 - 205), m)
    return im


def favicon(name):
    """An SVG favicon that follows the system's light or dark mode."""
    light, dark = MODES['light'], MODES['dark']
    body = (mark_svg('medium', 'var(--ink)', 'var(--face)', 'var(--accent)')
            .replace('fill="var(--face)"', 'class="face"').replace('stroke="var(--ink)"', 'class="ink"')
            .replace('fill="var(--accent)"', 'class="accent"'))
    style = (f'<style>.ink{{stroke:{light["ink"]}}}.face{{fill:{light["face"]}}}.accent{{fill:{accent(name, "light")}}}'
             f'@media (prefers-color-scheme:dark){{.ink{{stroke:{dark["ink"]}}}.face{{fill:{dark["face"]}}}'
             f'.accent{{fill:{accent(name, "dark")}}}}}</style>')
    return svg(style + body)


def main():
    ttf = geist()
    font = TTFont(io.BytesIO(ttf))
    for folder in ('mark', 'icon', 'favicon', 'lockup', 'social'):
        (OUT / folder).mkdir(parents=True, exist_ok=True)
    for name in ACCENTS:
        (OUT / f'favicon/{name}.svg').write_text(favicon(name))
        for mode, c in MODES.items():
            acc, tag = accent(name, mode), f'{name}-{mode}'
            for size in DRAWINGS:
                (OUT / f'mark/{tag}-{size}.svg').write_text(svg(mark_svg(size, c['ink'], c['face'], acc)))
            for px in (1024, 512, 180):
                mark_png(px, c['ink'], c['face'], acc, .92).save(OUT / f'icon/{tag}-{px}.png')
            ico = [mark_png(px, c['ink'], c['face'], acc) for px in (16, 32, 48)]
            ico[2].save(OUT / f'favicon/{tag}.ico', sizes=[(16, 16), (32, 32), (48, 48)], append_images=ico[:2])
            (OUT / f'lockup/{tag}.svg').write_text(lockup(font, name, mode))
            social(ttf, name, mode).save(OUT / f'social/{tag}.png')
    # what the site publishes, in the main accent: its own icons, and the lockup on the organization page
    (PUBLIC / 'favicon.svg').write_text(favicon(MAIN))
    (PUBLIC / 'favicon.ico').write_bytes((OUT / f'favicon/{MAIN}-light.ico').read_bytes())
    Image.open(OUT / f'icon/{MAIN}-light-180.png').save(PUBLIC / 'icon.png')
    (PUBLIC / 'logo/lockup').mkdir(parents=True, exist_ok=True)
    for mode in MODES:
        (PUBLIC / f'logo/lockup/{MAIN}-{mode}.svg').write_bytes((OUT / f'lockup/{MAIN}-{mode}.svg').read_bytes())


if __name__ == '__main__':
    main()
