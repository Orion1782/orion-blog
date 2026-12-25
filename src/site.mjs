export const copy = {
  en: {
    language: 'English', prefix: '', home: 'Home', about: 'About Me',
    posts: 'Blog', back: 'Back to blog', portrait: 'Orion Jiahao Li holding dried leaves outdoors',
    skip: 'Skip to content', primary: 'Main navigation', languages: 'Site language',
  },
  'zh-Hant': {
    language: '繁體中文', prefix: 'zh-hant/', home: '首頁', about: '關於我',
    posts: '網誌', back: '返回網誌', portrait: 'Orion Jiahao Li 在戶外手捧乾葉',
    skip: '跳至主要內容', primary: '主要導覽', languages: '網站語言',
  },
  'zh-Hans': {
    language: '简体中文', prefix: 'zh-hans/', home: '首页', about: '关于我',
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
      <a href="${root}${ui.prefix}about/"${page === 'about/' ? ' aria-current="page"' : ''}>${ui.about}</a>
    </nav>
    <nav class="languages" aria-label="${ui.languages}">${languages}</nav>
  </header>
  <main id="main">${body(root)}</main>
</div>
</body>
</html>\n`
}
