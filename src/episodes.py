"""Refresh the latest three episodes from Apple Podcasts."""
import json
from pathlib import Path
from urllib.request import urlopen

show = 1896802333
url = f'https://itunes.apple.com/lookup?id={show}&entity=podcastEpisode&limit=5'
with urlopen(url, timeout=20) as response:
    results = json.load(response)['results']

episodes = {}
for item in results:
    if item.get('kind') != 'podcast-episode' or item.get('collectionId') != show:
        continue
    episode_id = int(item['trackId'])
    episodes[episode_id] = {
        'title': item['trackName'],
        'url': f'https://podcasts.apple.com/podcast/id{show}?i={episode_id}',
        'publishedAt': item['releaseDate'],
    }

latest = sorted(episodes.values(), key=lambda episode: episode['publishedAt'], reverse=True)[:3]
if len(latest) != 3:
    raise ValueError('Incomplete Apple Podcasts response')
Path('content/episodes.json').write_text(json.dumps(latest, ensure_ascii=False, indent=2) + '\n')
