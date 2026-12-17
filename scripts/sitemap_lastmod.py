"""Set <lastmod> in sitemap.xml from each page's last git change.

Run before committing page changes:  python3 scripts/sitemap_lastmod.py
A page with uncommitted changes gets today's date.
"""
import datetime
import pathlib
import re
import subprocess

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://www.paktum.ch'


def page_file(url):
    path = url[len(SITE):].strip('/')
    if path == '':
        return ROOT / 'index.html'
    return ROOT / (path + '/index.html' if path in ('en', 'es') else path + '.html')


def last_change(f):
    rel = str(f.relative_to(ROOT))
    dirty = subprocess.run(['git', 'status', '--porcelain', '--', rel], cwd=ROOT,
                           capture_output=True, text=True).stdout.strip()
    if dirty:
        return datetime.date.today().isoformat()
    return subprocess.run(['git', 'log', '-1', '--format=%cs', '--', rel], cwd=ROOT,
                          capture_output=True, text=True).stdout.strip()


def main():
    sitemap = ROOT / 'sitemap.xml'
    xml = sitemap.read_text()

    def fix(m):
        block = m.group(0)
        loc = re.search(r'<loc>([^<]+)</loc>', block).group(1)
        url = SITE + '/' if loc in (SITE, SITE + '/') else loc
        date = last_change(page_file(url))
        block = re.sub(r'\s*<lastmod>[^<]*</lastmod>', '', block)
        return block.replace('</loc>', f'</loc>\n    <lastmod>{date}</lastmod>', 1)

    xml = re.sub(r'<url>.*?</url>', fix, xml, flags=re.S)
    sitemap.write_text(xml)


if __name__ == '__main__':
    main()
