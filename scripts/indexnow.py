"""Tell IndexNow search engines (Bing, Yandex, Seznam, Naver) which pages changed.

Usage: python3 scripts/indexnow.py <old-commit> <new-commit>
Runs from .github/workflows/indexnow.yml after every push to main.
The key file d9d87fe867321dfe4affd295f98cfda5.txt in the site root proves we own the domain.
"""
import json
import subprocess
import sys
import urllib.request

SITE = 'https://www.paktum.ch'
KEY = 'd9d87fe867321dfe4affd295f98cfda5'


def url_for(path):
    if path == 'index.html':
        return SITE + '/'
    if path in ('en/index.html', 'es/index.html'):
        return SITE + '/' + path.split('/')[0]
    if path.endswith('.html'):
        return SITE + '/' + path[:-5]
    if path in ('sitemap.xml', 'llms.txt', 'robots.txt'):
        return SITE + '/' + path
    return None


def main(old, new):
    if not old or set(old) == {'0'}:
        old = new + '~1'
    changed = subprocess.run(['git', 'diff', '--name-only', '--diff-filter=AM', old, new],
                             capture_output=True, text=True, check=True).stdout.split()
    urls = sorted({u for u in map(url_for, changed) if u})
    if not urls:
        print('No page changes to submit.')
        return
    body = json.dumps({'host': 'www.paktum.ch', 'key': KEY,
                       'keyLocation': f'{SITE}/{KEY}.txt', 'urlList': urls}).encode()
    req = urllib.request.Request('https://api.indexnow.org/indexnow', data=body,
                                 headers={'Content-Type': 'application/json; charset=utf-8'})
    with urllib.request.urlopen(req) as res:
        print(res.status, 'submitted', len(urls), 'URLs:', *urls, sep='\n  ')


if __name__ == '__main__':
    main(*sys.argv[1:3])
