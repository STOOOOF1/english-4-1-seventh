"""يجمع اللعبة كلها في ملف HTML واحد يعمل بالنقر عليه بلا إنترنت."""
from base64 import b64encode
from hashlib import sha256
from pathlib import Path
from html import escape
import json, re, subprocess, sys

root = Path(__file__).resolve().parent
types = {'.mp3': 'audio/mpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png'}
lazy = ['assets/three.min.js', 'assets/models.js']  # يحمّلها js/game.js عند الحاجة في نسخة الخادم

def read(path):
    return (root / path).read_text(encoding='utf8')

def script(path):
    return '<script>' + read(path).replace('</script', r'<\/script') + '\n</script>'

def content():
    """العنوان والمعرّف من content.js، ومنهما ملف التثبيت واسم مخزن الجهاز."""
    code = "const w={};new Function('window',require('fs').readFileSync('content.js','utf8'))(w);const {id,title,subtitle,stations}=w.CONTENT;console.log(JSON.stringify({id,title,subtitle,zones:[...new Set(stations.map(s=>s.zone).filter(Boolean))]}))"
    return json.loads(subprocess.run(['node', '-e', code], cwd=root, check=True, capture_output=True, encoding='utf8').stdout)

def manifest(c):
    icon = lambda size, purpose: {'src': f'app/icon-{size}.png', 'sizes': f'{size}x{size}', 'type': 'image/png', 'purpose': purpose}
    data = {'id': './', 'name': c['title'], 'short_name': c['title'], 'description': c['subtitle'], 'lang': 'ar', 'dir': 'rtl', 'start_url': './', 'scope': './', 'display': 'fullscreen',
            'background_color': '#74cbff', 'theme_color': '#74cbff', 'categories': ['education', 'games', 'kids'], 'icons': [icon(192, 'any'), icon(512, 'any'), icon(512, 'maskable')]}
    (root / 'manifest.webmanifest').write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n', encoding='utf8')
    page = re.sub(r'<title>.*?</title>', lambda m: '<title>' + escape(c['title']) + '</title>', read('index.html'))
    page = re.sub(r'(name="apple-mobile-web-app-title" content=")[^"]*', lambda m: m[1] + escape(c['title']), page)
    # لا يُحمَّل من المناطق الجاهزة إلا ما يستعمله المحتوى
    ready = '\n'.join(f'<script src="js/zones/{z}.js"></script>' for z in ['fit', *c['zones'], 'world', 'hub'])
    page, n = re.subn(r'(?:<script src="js/zones/[\w-]+\.js"></script>\s*?\n?)+', lambda m: ready + '\n', page, count=1); assert n == 1
    (root / 'index.html').write_text(page, encoding='utf8')

def bundle(output):
    html = read('index.html')
    html = re.sub(r'<link rel="(?:manifest|apple-touch-icon)"[^>]*>', '', html)  # للتثبيت من الموقع فقط
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>' + read(m[1]) + '</style>', html)
    assets, inline = {}, {}
    for path in sorted((root / 'assets').rglob('*')):
        if path.suffix in types:
            name = path.relative_to(root).as_posix()
            data = 'data:' + types[path.suffix] + ';base64,' + b64encode(path.read_bytes()).decode('ascii')
            if name in html: inline[name] = data
            if path.suffix != '.woff2': assets[name] = data
    for name, data in inline.items():
        html = html.replace(name, data)
    first = '<script>window.embeddedAssets=' + json.dumps(assets) + ';</script>\n' + ''.join(script(f) + '\n' for f in lazy)
    licenses = '\n'.join(p.read_text(encoding='utf8') for p in sorted((root / 'assets/licenses').glob('*.txt')))
    html = html.replace('</head>', '<script type="text/plain" id="licenses">' + licenses + '</script></head>')
    sources = re.findall(r'<script src="([^"]+)"></script>', html)
    for i, file in enumerate(sources):
        html = html.replace('<script src="' + file + '"></script>', (first if i == 0 else '') + script(file))
    # لا يبقى في الصفحة طلب لملف خارجي (الروابط التي يضغطها المستخدم ليست طلبات)
    left = re.findall(r'(?:src|href)="(?!data:|#)([^"]+)"|url\(["\']?(?!data:|#)([^)"\']+)', re.sub(r'<script[^>]*>.*?</script>|<a [^>]*>', '', html, flags=re.S))
    if left: sys.exit('لم يُضمَّن: ' + str(left[:5]))
    # كل اسم مورد يذكره الكود يجب أن يكون مضمّنًا
    for file in sources:
        for name in re.findall(r"""['"`](assets/[\w./-]+\.(?:mp3|svg|webp|png))['"`]""", read(file)):
            if name not in assets: sys.exit(file + ': ' + name)
    output.write_text(html, encoding='utf8')
    print(output.name, round(output.stat().st_size / 1e6, 1), 'MB')

def offline():
    """قائمة الملفات التي يحفظها sw.js على الجهاز، ببصماتها وأحجامها."""
    page = read('index.html')
    names = ['index.html'] + re.findall(r'(?:src|href)="(?!data:|#|https?:)([^"]+)"', page)
    names += [p.relative_to(root).as_posix() for p in sorted((root / 'assets').rglob('*')) if p.is_file() and 'licenses' not in p.parts]
    names += ['assets/licenses/credits.txt', 'app/icon-192.png', 'app/icon-512.png']
    names = list(dict.fromkeys(names))
    def replace(path, pattern, text):
        new, n = re.subn(pattern, lambda m: text, read(path), count=1, flags=re.M)
        assert n == 1, path
        (root / path).write_text(new, encoding='utf8')
    total = round(sum((root / n).stat().st_size for n in names) / 1e6, 1)
    replace('js/app.js', r'const size = [\d.]+, fileSize = [\d.]+;', f"const size = {total}, fileSize = {round((root / 'game-offline.html').stat().st_size / 1e6, 1)};")
    files = {n: [b64encode(sha256((root / n).read_bytes()).digest()).decode(), (root / n).stat().st_size] for n in names}
    replace('sw.js', r'^const files = .*;$', 'const files = ' + json.dumps(files, ensure_ascii=False, separators=(',', ':')) + ';')
    replace('sw.js', r"^const store = '[^']*'", "const store = 'adventure-" + content()['id'] + "'")
    print('sw.js', len(files), 'files', total, 'MB')

if __name__ == '__main__':
    c = content()
    for z in c['zones']:
        if not (root / f'js/zones/{z}.js').exists(): sys.exit(f'لا منطقة باسم «{z}» في js/zones')
    manifest(c)
    bundle(Path(sys.argv[1] if len(sys.argv) > 1 else root / 'game-offline.html'))
    if len(sys.argv) < 2: offline()
