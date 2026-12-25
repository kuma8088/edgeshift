"""Cut Zen Kaku Gothic New into small woff2 files for this site.

    npm run build
    uv run --with fonttools --with brotli python scripts/build-fonts.py <folder with the three .ttf files>

The .ttf files come from https://fonts.google.com/specimen/Zen+Kaku+Gothic+New (SIL OFL 1.1).
For each weight it writes one "core" file with the characters the public pages use now,
and spare files with every other character, fetched only when a page needs one.
Run it again when scripts/check-blog.mjs says that new articles use many characters outside the core.
"""
import re
import sys
from html.parser import HTMLParser
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'src/assets/fonts'
CSS = ROOT / 'src/styles/fonts.css'
WEIGHTS = {400: 'Regular', 700: 'Bold', 900: 'Black'}
SPARE_SIZE = 170
VOID = {'br', 'img', 'meta', 'link', 'input', 'hr', 'path', 'source', 'wbr'}


class Characters(HTMLParser):
    """Collects the characters shown in each weight."""

    def __init__(self, used):
        super().__init__()
        self.used, self.stack = used, []

    def handle_starttag(self, tag, attrs):
        if tag in VOID:
            return
        weight, hidden = self.stack[-1][1:] if self.stack else (400, False)
        classes = dict(attrs).get('class') or ''
        if tag in ('h1', 'h2', 'h3'):
            weight = 900
        elif tag in ('strong', 'b', 'th', 'h4') or re.search(r'(^|\s)font-(semi)?bold', classes):
            weight = max(weight, 700)
        self.stack.append((tag, weight, hidden or tag in ('script', 'style', 'svg')))

    def handle_endtag(self, tag):
        if any(item[0] == tag for item in self.stack):
            while self.stack.pop()[0] != tag:
                pass

    def handle_data(self, text):
        weight, hidden = self.stack[-1][1:] if self.stack else (400, False)
        if not hidden:
            self.used[weight].update(text)


def write(ttf, characters, name):
    options = subset.Options()
    options.flavor = 'woff2'
    options.layout_features = ['kern', 'liga', 'palt']
    options.hinting = False
    font = TTFont(ttf)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=characters)
    subsetter.subset(font)
    font.flavor = 'woff2'
    font.save(OUT / name)
    return (OUT / name).stat().st_size


def ranges(codes):
    """[0x41, 0x42, 0x50] -> 'U+41-42,U+50'"""
    runs = []
    for code in sorted(codes):
        if runs and code == runs[-1][1] + 1:
            runs[-1][1] = code
        else:
            runs.append([code, code])
    return ','.join(f'U+{a:x}' if a == b else f'U+{a:x}-{b:x}' for a, b in runs)


def face(weight, name, unicode_range):
    return ('@font-face{font-family:"Zen Kaku Gothic New";font-style:normal;'
            f'font-weight:{weight};font-display:swap;src:url("../assets/fonts/{name}") format("woff2");'
            f'unicode-range:{unicode_range}}}')


def main(source):
    used = {weight: set() for weight in WEIGHTS}
    built = [page for page in (ROOT / 'dist').rglob('index.html')
             if page.relative_to(ROOT / 'dist').parts[0] not in ('admin', 'auth', 'learn', 'my')]
    if len(built) < 20:
        sys.exit('Run npm run build first.')
    for page in built:
        Characters(used).feed(page.read_text())
    # The top page is rendered on request, so read its source. Its lists can be shown in any weight.
    top = (ROOT / 'src/pages/index.astro').read_text()
    _, lists, markup = top.split('---', 2)
    Characters(used).feed(markup)
    for characters in used.values():
        characters.update(lists)

    OUT.mkdir(parents=True, exist_ok=True)
    for old in OUT.glob('*.woff2'):
        old.unlink()
    spare, core = [], []
    for weight, label in WEIGHTS.items():
        ttf = source / f'ZenKakuGothicNew-{label}.ttf'
        available = set(TTFont(ttf).getBestCmap())
        always = set(range(0x20, 0x7f)) | set(range(0x3041, 0x30ff)) | set(map(ord, '‘’“”•…▶▸▾◦▪'))
        wanted = ({ord(c) for c in used[weight]} | always) & available
        size = write(ttf, wanted, f'{weight}-core.woff2')
        # Later rules win where ranges overlap, so the core comes last and spare ranges can stay simple.
        core.append(face(weight, f'{weight}-core.woff2', ranges(wanted)))
        group, total = [], 0
        rest = sorted(available - wanted)
        for index, code in enumerate(rest):
            group.append(code)
            if index + 1 == len(rest) or (len(group) >= SPARE_SIZE and code >> 6 != rest[index + 1] >> 6):
                name = f'{weight}-{group[0]:x}.woff2'
                total += write(ttf, group, name)
                spare.append(face(weight, name, f'U+{group[0]:x}-{group[-1]:x}'))
                group = []
        print(f'{weight}: core {len(wanted)} characters, {size // 1024} KB; spare {total // 1024} KB')
    CSS.write_text('/* Made by scripts/build-fonts.py. Zen Kaku Gothic New, SIL OFL 1.1: '
                   '/fonts/zen-kaku-gothic-new-OFL.txt */\n' + '\n'.join(spare + core) + '\n')


main(Path(sys.argv[1]))
