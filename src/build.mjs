import { cp, copyFile, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import MarkdownIt from 'markdown-it'
import { parse } from 'yaml'
import { photoExtension, publishPhoto } from './images.mjs'
import { assetPath, copy, errorPage, escape, layout, origin, podcastPage, profile, publicationDate } from './site.mjs'

const output = 'dist'
const postsFolder = 'content/posts'
const markdown = new MarkdownIt()
const imageRule = markdown.renderer.rules.image
const fenceRule = markdown.renderer.rules.fence
const languages = ['en', 'zh-Hant', 'zh-Hans', 'mul']
const includeDrafts = process.argv.includes('--drafts')

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}(?:T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?(?:Z|[+-](?:[01]\d|2[0-3]):[0-5]\d))?$/.test(value)) return false
  const day = value.slice(0, 10)
  const calendar = new Date(day)
  return Number.isFinite(Date.parse(value)) && calendar.toISOString().slice(0, 10) === day
}

markdown.renderer.rules.fence = (tokens, index, options, env, self) => {
  const token = tokens[index]
  if (token.info !== 'published' || !env.uiLang) return fenceRule(tokens, index, options, env, self)
  const date = token.content.trim()
  if (!validDate(date)) throw new Error(`${env.slug}/index.md: invalid publication date "${date}"`)
  return `<p lang="${env.uiLang}">${publicationDate(date, env.uiLang)}</p>\n`
}

markdown.renderer.rules.link_open = (tokens, index, options, env, self) => {
  const link = tokens[index]
  const url = new URL(link.attrGet('href'), 'https://orionli.blog/')
  if (['http:', 'https:'].includes(url.protocol) && !['orionli.blog', 'www.orionli.blog'].includes(url.hostname)) {
    link.attrSet('target', '_blank')
    link.attrSet('rel', 'noopener noreferrer')
  }
  return self.renderToken(tokens, index, options)
}

markdown.renderer.rules.image = (tokens, index, options, env, self) => {
  const token = tokens[index]
  const source = token.attrGet('src')
  if (!/^https?:\/\//i.test(source)) {
    const file = env.photos.get(decodeURIComponent(source.replace(/^\.\//, '')))
    if (!file) throw new Error(`${env.slug}/index.md: no photo named "${source}"`)
    token.attrSet('src', `${env.root}assets/posts/${env.slug}/${assetPath(file)}`)
  }
  token.attrSet('loading', 'lazy')
  return imageRule(tokens, index, options, env, self)
}

function readMarkdown(file, path) {
  const match = file.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)([\s\S]*)$/)
  if (!match) throw new Error(`${path}: add YAML front matter between --- lines`)
  return { ...parse(match[1]), text: match[2] }
}

for (const type of ['paragraph_open', 'heading_open']) {
  markdown.renderer.rules[type] = (tokens, index, options, env, self) => {
    if (env.lang === 'mul') {
      const text = tokens[index + 1].content
      tokens[index].attrSet('lang', /\p{Script=Han}/u.test(text) ? 'zh-Hant' : 'en')
    }
    return self.renderToken(tokens, index, options)
  }
}

function excerpt(markdownText) {
  const text = markdown.parse(markdownText, {})
    .filter(token => token.type === 'inline')
    .map(token => token.children.map(child => {
      if (child.type === 'softbreak' || child.type === 'hardbreak') return ' '
      return ['text', 'code_inline'].includes(child.type) ? child.content : ''
    }).join(''))
    .join(' ').replace(/\s+/g, ' ').trim()

  // Count one Han character or one English word, including internal apostrophes and hyphens.
  const units = /\p{Script=Han}|[\p{Script=Latin}\d]+(?:['’.-][\p{Script=Latin}\d]+)*/gu
  let count = 0
  for (const unit of text.matchAll(units)) {
    if (++count === 45) return text.slice(0, unit.index + unit[0].length)
  }
  return text
}

async function readPost(slug) {
  const folder = join(postsFolder, slug)
  const path = join(folder, 'index.md')
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) throw new Error(`${folder}: use a lowercase slug such as weekend-notes`)
  const post = readMarkdown(await readFile(path, 'utf8'), path)
  if (!post || typeof post.title !== 'string' || !post.title.trim()
      || !validDate(post.publishedAt) || !languages.includes(post.lang)
      || (post.subtitle !== undefined && typeof post.subtitle !== 'string')
      || (post.subtitleLang !== undefined && !languages.includes(post.subtitleLang))
      || (post.draft !== undefined && typeof post.draft !== 'boolean')) {
    throw new Error(`${path}: check title, publishedAt, lang, subtitle, subtitleLang and draft against README.md`)
  }
  return { ...post, slug, folder, excerpt: excerpt(post.text), photos: new Map() }
}

const urls = []
async function writePage(lang, page, heading, description, body) {
  urls.push(origin + copy[lang].prefix + page)
  const folder = join(output, copy[lang].prefix, page)
  await mkdir(folder, { recursive: true })
  await writeFile(join(folder, 'index.html'), layout({ lang, page, heading, description, body }))
}

function blogIndex(ui, posts, lang, root) {
  return `<section class="journal" aria-labelledby="blog"><h2 id="blog">${ui.posts}</h2>
    <ul>${posts.map(post => `<li><a class="post-link" href="${root}${ui.prefix}posts/${post.slug}/">
      <span class="post-title" lang="${post.lang === 'mul' ? 'en' : post.lang}">${escape(post.title)}</span>
      ${publicationDate(post.publishedAt, lang)}
      <span class="excerpt"><span lang="${post.lang}">${escape(post.excerpt)}</span>... <span class="more">${ui.more}</span></span>
    </a></li>`).join('')}</ul></section>`
}

const episodes = JSON.parse(await readFile('content/episodes.json', 'utf8'))

const entries = await readdir(postsFolder, { withFileTypes: true })
const posts = (await Promise.all(entries.filter(entry => entry.isDirectory()).map(entry => readPost(entry.name))))
  .filter(post => includeDrafts || !post.draft)
  .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt))

await rm(output, { recursive: true, force: true })
const assets = join(output, 'assets')
const portrait = await publishPhoto('content/profile/orion.webp', join(assets, 'profile'))
await Promise.all([
  copyFile('content/profile/favicon.png', join(output, 'favicon.png')),
  cp('content/podcast', join(assets, 'podcast'), { recursive: true }),
  copyFile('src/site.css', join(assets, 'site.css')),
  copyFile('src/dates.js', join(assets, 'dates.js')),
  copyFile('node_modules/@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2', join(assets, 'source-sans-3.woff2')),
  copyFile('node_modules/@fontsource-variable/source-sans-3/LICENSE', join(assets, 'source-sans-3.LICENSE')),
])

for (const post of posts) {
  const files = await readdir(post.folder, { withFileTypes: true })
  for (const photo of files.filter(file => file.isFile() && photoExtension.test(file.name))) {
    const filename = await publishPhoto(join(post.folder, photo.name), join(assets, 'posts', post.slug))
    post.photos.set(photo.name, filename)
  }
}

for (const [lang, ui] of Object.entries(copy)) {
  await writePage(lang, '', '', ui.summary, root => profile({ lang, root, portrait }) + blogIndex(ui, posts, lang, root))
  await writePage(lang, 'podcast/', ui.podcast + ' · 抓手 Handle', ui.introduction, root => podcastPage(lang, root, episodes))

  const bioPath = lang === 'en' ? 'content/profile/about.md' : `content/profile/about.${lang}.md`
  const bio = readMarkdown(await readFile(bioPath, 'utf8'), bioPath)
  if (bio.lang !== lang) throw new Error(`${bioPath}: expected lang ${lang}`)
  const bioHTML = markdown.render(bio.text, { lang, photos: new Map(), slug: bioPath })
  await writePage(lang, 'about/', ui.about, ui.aboutSummary, root => profile({ lang, root, portrait, about: true })
    + `<div class="bio prose">${bioHTML}</div>
      <div class="profile-links">
        <a href="${root}${ui.prefix}podcast/">
          <img src="${root}assets/podcast/cover.webp" width="62" height="62" alt="">
          抓手 Handle · ${ui.podcast}
        </a>
        <a href="https://www.linkedin.com/in/li-jiahao-orion/" target="_blank" rel="noopener noreferrer">
          <span class="linkedin-icon" aria-hidden="true">in</span>LinkedIn
        </a>
      </div>`)

  for (const post of posts) {
    await writePage(lang, `posts/${post.slug}/`, post.title, post.excerpt || post.title, root => `
      <article class="article">
        <a class="back" href="${root}${ui.prefix}"><span aria-hidden="true">←</span> ${ui.back}</a>
        <header>
          <h1 lang="${post.lang === 'mul' ? 'en' : post.lang}">${escape(post.title)}</h1>
          ${post.subtitle ? `<p class="subtitle" lang="${post.subtitleLang ?? post.lang}">${escape(post.subtitle)}</p>` : ''}
          ${publicationDate(post.publishedAt, lang)}
        </header>
        <div class="prose" lang="${post.lang}">${markdown.render(post.text, { ...post, root, uiLang: lang })}</div>
      </article>`)
  }
}
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(url => `  <url><loc>${escape(url)}</loc></url>`).join('\n')}
</urlset>\n`
await writeFile(join(output, 'sitemap.xml'), sitemap)
await writeFile(join(output, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${origin}sitemap.xml\n`)
await writeFile(join(output, '404.html'), errorPage())
console.log(`Built ${posts.length} posts in ${Object.keys(copy).length} site languages.`)
