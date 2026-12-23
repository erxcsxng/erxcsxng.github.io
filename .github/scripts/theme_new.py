"""키바 테마 NEW 뱃지: 처음 나온 날부터 7일이 지나면 catalog.json에서 끈다 (잠수함 패치).

- 처음 나온 날은 keyva/sounds/theme-dates.json에 적어 둔다. 처음 보는 NEW 테마는 오늘(한국 시간)로 적는다.
- 운영툴 [업데이트]가 지난 NEW를 다시 실어 보내도, 이 스크립트가 날짜를 보고 다시 끈다.
- 바뀐 게 있으면 changed.txt를 남긴다 (워크플로가 커밋한다).
"""
import datetime as dt, json, os, pathlib, time

DAYS = 7
root = pathlib.Path(__file__).resolve().parents[2]
cat_f, dates_f = root / 'keyva/sounds/catalog.json', root / 'keyva/sounds/theme-dates.json'
today = dt.date.fromisoformat(os.environ['TODAY']) if os.environ.get('TODAY') else dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date()
cat = json.loads(cat_f.read_text(encoding='utf-8'))
dates = json.loads(dates_f.read_text(encoding='utf-8'))
off, added = [], []
for p in cat.get('presets') or []:
    i = p['id']
    if p.get('isNew') is True and i not in dates:
        dates[i] = today.isoformat(); added.append(i)
    # 앱에 든 기본값이 NEW인 테마는 카탈로그에 isNew가 없어도 뱃지가 뜬다: 분명히 false로 적는다
    if i in dates and p.get('isNew') is not False and today >= dt.date.fromisoformat(dates[i]) + dt.timedelta(days=DAYS):
        p['isNew'] = False; off.append(i)
if off:
    cat['v'] = max(int(time.time()), cat['v'] + 1)
    cat_f.write_text(json.dumps(cat, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
if added:
    dates_f.write_text(json.dumps(dates, ensure_ascii=False, indent=1) + '\n', encoding='utf-8')
if off or added:
    (root / 'changed.txt').write_text('ok')
print(today, 'NEW 끔:', off, '날짜 적음:', added)
