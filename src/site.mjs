export const copy = {
  en: {
    language: 'English', prefix: '', home: 'Home', about: 'About Me',
    podcast: 'Podcast', latest: 'Latest episodes', more: 'read more',
    introduction: `Hello everyone, welcome to the podcast "抓手 Handle"! I'll talk with my friends and myself, handling experience with thoughts, contemplating the meanings of self and society, and envisioning an alternative future.`,
    posts: 'Blog', back: 'Back to blog', portrait: 'Orion Jiahao Li holding dried leaves outdoors',
    skip: 'Skip to content', primary: 'Main navigation', languages: 'Site language',
  },
  'zh-Hant': {
    language: '繁體中文', prefix: 'zh-hant/', home: '首頁', about: '關於我',
    podcast: '播客', latest: '最新單集', more: '閱讀全文',
    introduction: `大家好，歡迎來到「抓手Handle」。在這裡，我們用思想理論把握生活經驗，思考自我和社會的意義，想像一種不一樣的未來。`,
    posts: '網誌', back: '返回網誌', portrait: 'Orion Jiahao Li 在戶外手捧乾葉',
    skip: '跳至主要內容', primary: '主要導覽', languages: '網站語言',
  },
  'zh-Hans': {
    language: '简体中文', prefix: 'zh-hans/', home: '首页', about: '关于我',
    podcast: '播客', latest: '最新单集', more: '阅读全文',
    introduction: `大家好，欢迎来到「抓手Handle」。在这里，我们用思想理论把握生活经验，思考自我和社会的意义，想象一种不一样的未来。`,
    posts: '博客', back: '返回博客', portrait: 'Orion Jiahao Li 在户外手捧干叶',
    skip: '跳至主要内容', primary: '主导航', languages: '网站语言',
  },
}

export const name = 'Orion Jiahao Li'
const email = 'orion.jiahao@gmail.com'

export function escape(text) {
  return String(text).replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[char])
}

export function assetPath(path) {
  return path.split('/').map(encodeURIComponent).join('/')
}

export function publicationDate(value, lang) {
  const options = { dateStyle: 'long', timeZone: 'UTC' }
  if (value.includes('T')) options.timeStyle = 'short'
  const formatted = new Intl.DateTimeFormat(lang, options).format(new Date(value))
  return `<time datetime="${escape(value)}" data-published>${formatted}${options.timeStyle ? ' UTC' : ''}</time>`
}

export function profile({ lang, root, portrait, about = false }) {
  const ui = copy[lang]
  return `<section class="profile">
    <div class="identity">
      ${about ? `<h1>${ui.about}</h1><p class="profile-name" lang="en">${name}</p>`
        : `<h1 lang="en">${name}</h1>`}
      <a class="email" href="mailto:${email}">${email}</a>
    </div>
    <img class="portrait" src="${root}assets/profile/${assetPath(portrait)}"
      alt="${ui.portrait}" width="960" height="1280" fetchpriority="high">
  </section>`
}

export function layout({ lang, page, heading, body }) {
  const ui = copy[lang]
  const root = '../'.repeat((ui.prefix + page).split('/').filter(Boolean).length) || './'
  const pageTitle = heading ? `${heading} · ${name}` : name
  const languages = Object.entries(copy).map(([code, locale]) =>
    `<a href="${root}${locale.prefix}${page}" lang="${code}" hreflang="${code}"${code === lang ? ' aria-current="page"' : ''}>${locale.language}</a>`
  ).join('')
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(pageTitle)}</title>
<link rel="stylesheet" href="${root}assets/site.css">
<script defer src="${root}assets/dates.js"></script>
</head>
<body>
<div class="shell">
  <a class="skip" href="#main">${ui.skip}</a>
  <header class="topbar">
    <nav aria-label="${ui.primary}">
      <a href="${root}${ui.prefix}"${page === '' ? ' aria-current="page"' : ''}>${ui.home}</a>
      <a href="${root}${ui.prefix}podcast/"${page === 'podcast/' ? ' aria-current="page"' : ''}>${ui.podcast}</a>
      <a href="${root}${ui.prefix}about/"${page === 'about/' ? ' aria-current="page"' : ''}>${ui.about}</a>
    </nav>
    <nav class="languages" aria-label="${ui.languages}">${languages}</nav>
  </header>
  <main id="main">${body(root)}</main>
</div>
</body>
</html>\n`
}

const platforms = [
  ['xiaoyuzhou', 'Xiaoyuzhou / 小宇宙', 'https://www.xiaoyuzhoufm.com/podcast/6a13b1c80784153ffdb98a1d'],
  ['apple', 'Apple Podcasts', 'https://podcasts.apple.com/podcast/1896802333'],
  ['spotify', 'Spotify', 'https://open.spotify.com/show/033lKvS1UrH2qlKI9ziZl5'],
]

export function podcastPage(lang, root, episodes) {
  const ui = copy[lang]
  const artwork = root + 'assets/podcast/'
  return `<section class="show">
    <img class="banner" src="${artwork}banner.png" width="3000" height="300" alt="">
    <h1>抓手 Handle</h1>
    <p>${escape(ui.introduction)}</p>
    <div class="platforms">
      ${platforms.map(([icon, label, url]) => `<a href="${url}" target="_blank" rel="noopener noreferrer">
        <img src="${artwork}${icon}.png" alt="" height="30">${label}</a>`).join('')}
    </div>
  </section>
  <section class="journal">
    <h2>${ui.latest}</h2>
    <ul>${episodes.map(episode => `<li><a class="post-link" href="${escape(episode.url)}" target="_blank" rel="noopener noreferrer">
      <span class="post-title" lang="zh">${escape(episode.title)}</span>
      ${publicationDate(episode.publishedAt, lang)}<span class="arrow" aria-hidden="true">↗</span>
    </a></li>`).join('')}</ul>
  </section>`
}
