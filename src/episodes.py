"""Refresh the three most recent episodes from the show's public RSS feed."""
import json
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.request import Request, urlopen
from xml.etree import ElementTree

show = 'a436756d-d909-4961-b3c3-9ab9e44a8592'
feed_url = f'https://feeds.soundon.fm/podcasts/{show}.xml'
with urlopen(Request(feed_url, headers={'User-Agent': 'OrionBlog/1.0 (+https://orionli.blog)'}), timeout=20) as response:
    feed = ElementTree.parse(response)

episodes = {}
for item in feed.findall('channel/item'):
    title = item.findtext('title', '').strip()
    link = item.findtext('link', '').strip()
    if title and link.startswith(f'https://player.soundon.fm/p/{show}/episodes/'):
        date = parsedate_to_datetime(item.findtext('pubDate'))
        episodes[link] = dict(title=title, url=link, publishedAt=date.isoformat())

latest = sorted(episodes.values(), key=lambda episode: episode['publishedAt'], reverse=True)[:3]
if len(latest) != 3:
    raise ValueError('Incomplete podcast feed')
Path('content/episodes.json').write_text(json.dumps(latest, ensure_ascii=False, indent=2) + '\n')
