# Orion Jiahao Li

A static blog with English, Traditional Chinese, and Simplified Chinese navigation. All three versions share the same blog posts. The homepage lists posts by publication date and creates a link to each one.

## Publish or edit a post in GitHub

1. Open `content/posts` in the repository. Choose **Add file → Create new file** and name it using a path like `content/posts/weekend-notes/index.md`. Each post uses a different folder. Keep the folder name when editing so existing links still work.
2. Paste the template below. Update the title, publication timestamp, language, and Markdown text. Use paragraphs and `##` headings to keep the site's typography consistent.
3. To add a photo, open the post folder in GitHub and choose **Add file → Upload files**. Use JPEG, PNG, WebP, or AVIF. Convert HEIC to JPEG first. In the browser, save the Markdown to a new branch, upload the photos to that same branch, and merge it into `main` when both are ready. With GitHub Desktop, put the Markdown file and photos in the post folder and commit them together. Each image under 200,000 bytes is copied as-is. Larger photos are resized as needed and converted to WebP under 200,000 bytes during the build.
4. Once the text and photos are committed together, merge or push to `main`. The **Actions** tab shows the build and deployment progress. For a draft, add `draft: true` between the two `---` lines. Remove it when ready to publish.

```markdown
---
title: "Weekend notes"
publishedAt: "2027-01-10T19:30:00+08:00"
lang: en
---

Write the first paragraph here.

## A walk in the city

![A shaded footpath along the harbour](harbour.jpg)
```

Use `en`, `zh-Hant`, or `zh-Hans` for the post's language. Use `mul` for bilingual English and Traditional Chinese posts. A post can also have a `subtitle` and a `subtitleLang`. Put photo filenames beside `index.md`. If a filename includes spaces, write the link as `![Description](<my photo.jpg>)`.

A timestamp needs `Z` for UTC or an offset such as `+08:00` for Hong Kong. Visitors see that instant in their browser's time zone. A date like `"2026-01-01"` stays January 1 everywhere. Use that form for older posts whose publication time is unknown.

In a public repository, the source Markdown and uploaded originals are visible in GitHub, including drafts and any photo metadata. Use web-ready copies if you want to keep original photos or location metadata private. Draft posts are omitted from the generated website.

Edit the English bio in `content/profile/about.md` and the Chinese versions in `about.zh-Hant.md` and `about.zh-Hans.md` in the same folder. GitHub Actions refreshes the three latest episodes from Apple Podcasts daily and on deployment. To refresh locally, run `python3 src/episodes.py` before building.

## Preview on your Mac

From this project folder, run the following with Node.js 24 and Python 3 installed.

```sh
npm ci
npm run build
python3 -m http.server 3000 --bind 127.0.0.1 --directory dist
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). Run `npm run build` again after each edit, then refresh. Use `npm run build -- --drafts` when you want your local preview to include drafts.

## Set up GitHub Pages once

1. Create an empty GitHub repository. `YOUR_GITHUB_USERNAME.github.io` gives you a short temporary address. A project repository also works. With GitHub Free, the repository needs to be public for Pages.
2. Run the commands below from this project folder. Replace the two placeholders with your GitHub username and repository name. This project folder is the repository root so GitHub finds `.github/workflows/pages.yml`.

   ```sh
   git init -b main
   git add .
   git commit -m "Create personal blog"
   git remote add origin https://github.com/YOUR_GITHUB_USERNAME/YOUR_REPOSITORY.git
   git push -u origin main
   ```

   If you prefer GitHub Desktop, create a local repository in this project folder and use **Publish repository** to create the remote directly from Desktop.
3. Under **Settings → Pages → Build and deployment**, select **GitHub Actions**. Go to **Actions → Publish blog to GitHub Pages → Run workflow** for the first build. Future commits to `main` will build and deploy automatically.
4. Open the address shown in the Pages settings and check the homepage before attaching the custom domain.

[GitHub Pages setup](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)

## Connect orionli.blog

The local `orionli.blog.domain.json` file sits one folder above this project. Update the GitHub owner and repository fields in your copy, then apply the settings in GitHub and at your DNS provider.

1. After registering the domain, go to your GitHub account **Settings → Pages → Add a domain**. Enter `orionli.blog`, add the TXT record GitHub provides at your DNS provider, and click **Verify** in GitHub. Save those record values in your local configuration for future reference.
2. Under the repository's **Settings → Pages → Custom domain**, save `orionli.blog`. At your DNS provider, add the apex records in the local configuration. If you want `www.orionli.blog`, add its CNAME to `YOUR_GITHUB_USERNAME.github.io`. Point it to the GitHub hostname even if you use a project repository.
3. After the DNS check passes and GitHub issues the certificate, select **Enforce HTTPS**. Check that [https://orionli.blog](https://orionli.blog) loads the site. DNS changes can take up to 24 hours.

GitHub Pages issues and renews the TLS certificate. Use the DNS provider's DNS settings and GitHub's Pages settings to apply the values in the local file. Keep the verification TXT record in DNS.

[GitHub Pages custom domain setup](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site) · [Domain verification](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
