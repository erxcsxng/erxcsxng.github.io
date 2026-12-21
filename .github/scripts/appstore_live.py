"""키바 아이폰 앱이 App Store에 올라오면 사이트에 한 번만 반영한다 (App Store 버튼, 출시일, 구조화 데이터, llms.txt).
이미 반영됐거나 아직 출시 전이면 아무것도 바꾸지 않는다. 바꿨으면 changed.txt를 남긴다."""
import json, re, urllib.request, datetime, os, sys

APP_ID = '6849528275'
URL = f'https://apps.apple.com/app/id{APP_ID}'
MARK = f'apps.apple.com/app/id{APP_ID}'

if MARK in open('keyva/index.html', encoding='utf-8').read():
    print('already done'); sys.exit(0)

r = json.load(urllib.request.urlopen(f'https://itunes.apple.com/lookup?id={APP_ID}&country=kr', timeout=30))
if not r.get('resultCount'):
    print('not live yet'); sys.exit(0)
rel = r['results'][0].get('releaseDate') or datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None).isoformat() + 'Z'
d = (datetime.datetime.fromisoformat(rel.replace('Z', '+00:00')) + datetime.timedelta(hours=9)).date()
today = (datetime.datetime.now(datetime.timezone.utc).replace(tzinfo=None) + datetime.timedelta(hours=9)).date().isoformat()
KO_DATE = f'{d.year}년 {d.month}월 {d.day}일'
EN_DATE = d.strftime('%B ') + str(d.day) + f', {d.year}'
APPLE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.15 6.9c-.95 0-2.42-1.08-3.96-1.04-2.04.03-3.91 1.18-4.96 3.01-2.12 3.68-.55 9.1 1.52 12.09 1.01 1.45 2.21 3.09 3.79 3.04 1.52-.07 2.09-.99 3.94-.99 1.83 0 2.35.99 3.96.95 1.64-.03 2.68-1.48 3.68-2.95 1.16-1.69 1.64-3.33 1.66-3.42-.04-.01-3.18-1.22-3.22-4.86-.03-3.04 2.48-4.49 2.6-4.56-1.43-2.09-3.62-2.32-4.39-2.38-2-.16-3.68 1.09-4.62 1.09zm3.38-3.07c.84-1.01 1.4-2.43 1.25-3.83-1.21.05-2.66.8-3.53 1.82-.78.9-1.45 2.34-1.27 3.71 1.34.1 2.71-.69 3.55-1.7z"/></svg>'

def edit(p, fn):
    s = open(p, encoding='utf-8').read(); t = fn(s)
    if t != s: open(p, 'w', encoding='utf-8').write(t); print('edited', p)

def landing(s, lang):
    label = 'App Store에서 받기' if lang == 'ko' else 'Download on the App Store'
    btn = f'\n      <a class="cta cta-ios" href="{URL}">\n        {APPLE}\n        {label}\n      </a>'
    s = re.sub(r'(<a class="cta" href="https://play\.google\.com/store/apps/details\?id=com\.acidmonk\.keyva[^"]*">.*?</a>)', lambda m: m.group(1) + btn, s, flags=re.S)
    if lang == 'ko':
        s = s.replace('아이폰: App Store 심사 중 (iOS 15.0 이상)', f'아이폰: {KO_DATE} App Store 출시 (iOS 15.0 이상)')
        s = s.replace('<span>키캡 감성 키보드 · Android</span>', '<span>키캡 감성 키보드 · Android · iPhone</span>')
        s = s.replace('<caption>2026년 12월 21일 기준</caption>', f'<caption>{d.year}년 {d.month}월 {d.day}일 기준</caption>')
    else:
        s = s.replace('iPhone: in App Store review (iOS 15.0+)', f'iPhone: {EN_DATE} on the App Store (iOS 15.0+)')
        s = s.replace('<span>Keycap keyboard · Android</span>', '<span>Keycap keyboard · Android · iPhone</span>')
        s = s.replace('<caption>As of December 21, 2026</caption>', f'<caption>As of {EN_DATE}</caption>')
    m = re.search(r'<script type="application/ld\+json">\n(.*?)\n</script>', s, re.S)
    g = json.loads(m.group(1))
    for n in g['@graph']:
        if n.get('@type') == 'MobileApplication':
            n['operatingSystem'] = 'Android 8.0+, iOS 15.0+'
            n['sameAs'] = list(dict.fromkeys((n.get('sameAs') or []) + [URL]))
            n['dateModified'] = today
        if n.get('@type') == 'WebPage':
            n['dateModified'] = today
    return s[:m.start()] + '<script type="application/ld+json">\n' + json.dumps(g, ensure_ascii=False, indent=2) + '\n</script>' + s[m.end():]

edit('keyva/index.html', lambda s: landing(s, 'ko'))
edit('keyva/en/index.html', lambda s: landing(s, 'en'))

def llms(s):
    s = s.replace('(Android, iPhone version in App Store review)', '(Android and iPhone)')
    s = re.sub(r'iPhone version \(iOS 15\.0 or later\) is in App Store review as of [0-9-]+\.', f'iPhone version released {d.isoformat()} on the App Store (iOS 15.0 or later).', s)
    s = re.sub(r'Facts below are current as of [0-9-]+\.', f'Facts below are current as of {today}.', s)
    s = s.replace('- [Google Play listing](https://play.google.com/store/apps/details?id=com.acidmonk.keyva)\n',
                  f'- [Google Play listing](https://play.google.com/store/apps/details?id=com.acidmonk.keyva)\n- [App Store listing]({URL})\n', 1)
    return s
edit('llms.txt', llms)

def pricing(s):
    s = s.replace('(Android; iPhone in App Store review)', '(Android and iPhone)')
    s = re.sub(r'\(as of [0-9-]+\)', f'(as of {today})', s, count=1)
    s = s.replace('- Get it: https://play.google.com/store/apps/details?id=com.acidmonk.keyva',
                  f'- Get it: https://play.google.com/store/apps/details?id=com.acidmonk.keyva (Android), {URL} (iPhone)', 1)
    return s
edit('pricing.md', pricing)

def sitemap(s):
    for u in ['https://erxcsxng.github.io/keyva/', 'https://erxcsxng.github.io/keyva/en/']:
        s = re.sub(r'(<loc>' + re.escape(u) + r'</loc>.*?<lastmod>)[^<]*', r'\g<1>' + today, s, count=1, flags=re.S)
    return s
edit('sitemap.xml', sitemap)

open('changed.txt', 'w').write(f'{d.isoformat()}\n')
print('updated for App Store release', d)
