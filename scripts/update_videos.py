"""Refresh videos.json from the public YouTube channel. No API key needed.
Run by .github/workflows/videos.yml. Old entries are kept when YouTube does not answer."""
import html, json, pathlib, re, urllib.request

CHANNEL = 'UCTDW-Mk_KkpuDIXz5P2hDSw'
OUT = pathlib.Path(__file__).resolve().parent.parent / 'videos.json'

def get(url):
    req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en', 'Cookie': 'SOCS=CAI'})
    try:
        return urllib.request.urlopen(req, timeout=30).read().decode('utf-8', 'replace')
    except OSError as e:
        print('failed', url, e)
        return ''

def main():
    videos = {v['yt']: v for v in json.loads(OUT.read_text('utf-8'))} if OUT.exists() else {}
    shorts = set()
    ids = []

    # The feed is the dependable source: the newest 15 uploads with their view counts.
    feed = get(f'https://www.youtube.com/feeds/videos.xml?channel_id={CHANNEL}')
    for e in re.findall(r'<entry>(.*?)</entry>', feed, re.S):
        yt = re.search(r'<yt:videoId>([\w-]{11})<', e)[1]
        views = int((re.search(r'statistics views="(\d+)"', e) or [0, 0])[1])
        short = '/shorts/' in e
        old = videos.get(yt, {})
        videos[yt] = {'yt': yt, 'title': html.unescape(re.search(r'<title>(.*?)</title>', e, re.S)[1]),
                      'views': max(views, old.get('views', 0)),
                      'published': re.search(r'<published>(.*?)<', e)[1][:19], 'short': short or old.get('short', False)}
        ids.append(yt)

    # The channel tabs add older videos the feed no longer lists.
    for tab in ('videos', 'shorts', 'streams'):
        found = re.findall(r'"videoId":"([\w-]{11})"', get(f'https://www.youtube.com/@Ongkosir/{tab}'))
        ids += found
        if tab == 'shorts':
            shorts.update(found)

    for yt in dict.fromkeys(ids + list(videos)):
        page = get(f'https://www.youtube.com/watch?v={yt}')
        views = re.search(r'"viewCount":"(\d+)"', page)
        date = re.search(r'"publishDate":"([^"]+)"', page)
        title = re.search(r'<meta property="og:title" content="([^"]*)"', page)
        channel = re.search(r'"externalChannelId":"([^"]+)"', page)
        if not (views and date and title and channel) or channel[1] != CHANNEL or '"isUpcoming":true' in page:
            continue
        old = videos.get(yt, {})
        videos[yt] = {'yt': yt, 'title': html.unescape(title[1]), 'views': int(views[1]),
                      'published': old.get('published') or date[1][:19], 'short': yt in shorts or old.get('short', False)}

    if not videos:
        raise SystemExit('YouTube gave nothing; videos.json left as it is')
    rows = sorted(videos.values(), key=lambda v: v['published'], reverse=True)
    OUT.write_text(json.dumps(rows, ensure_ascii=False, indent=1) + '\n', 'utf-8', newline='\n')
    print(len(rows), 'videos')

main()
