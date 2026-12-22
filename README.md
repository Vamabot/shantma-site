# shantma-site

Source for [shantma.com](https://shantma.com). Built with [Eleventy](https://www.11ty.dev/) and deployed on Vercel.

## Layout

| Path | What it is |
|---|---|
| `src/*.njk` | One file per page. The block at the top sets the title, description and URL. |
| `src/_includes/` | Shared layout, navigation, footer and icons. Edit once, every page updates. |
| `src/_data/site.json` | Site name, social links and the navigation list (also drives `sitemap.xml`). |
| `src/_data/person.json` | The structured data (schema.org `Person`) printed on every page. |
| `src/_data/faqSchema.json` | The FAQ structured data printed on the About page. |
| `src/assets/` | Copied to the site root unchanged: stylesheet, scripts, images, `robots.txt`, the check-in page. |
| `middleware.js` | Password check for `/checkin` and its log (see below). |
| `api/checkin-log.js` | The check-in log endpoint. Its logic lives in `lib/`. |
| `vercel.json` | Build settings, clean URLs, and the redirect from `shantma-site.vercel.app` to `shantma.com`. |

## Working locally

```
npm install
npm run dev     # local preview with live reload
npm run build   # writes the finished site to _site/
```

## The check-in page

`/checkin` is protected on the server by `middleware.js`. The password is read from the
`CHECKIN_PASSWORD` environment variable in the Vercel project (Settings → Environment Variables).
It is never stored in this repository.

- If the variable is not set, the page stays locked for everyone.
- The browser asks for a username and password. The username can be anything.
- To change the password, change the variable in Vercel and redeploy.

The page's source still lives in this repository, so the repository itself must be private
for the content to be private.

### The check-in log

The header of the check-in page shows when the last check-in happened; clicking it opens the full log.
An entry is added when the last screen is reached (at most one every six hours), and entries can be
removed from the log panel.

The log is one JSON file in a **private Vercel Blob store** connected to this project
(Vercel → project → Storage). Connecting the store adds its credentials to the project by itself.
Until a store is connected, the page works as before and the log panel says it is not connected.
