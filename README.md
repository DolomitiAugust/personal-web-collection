# Personal web collection

**English** · [中文](README.zh-CN.md)

[Open the archive directory](https://dolomitiaugust.github.io/personal-web-collection/archives/)

The site opens in English on the first visit. Choose 中文 or English on any archive page to save a preference in that browser. For a link in a specific language, use [English](https://dolomitiaugust.github.io/personal-web-collection/archives/?lang=en) or [Chinese](https://dolomitiaugust.github.io/personal-web-collection/archives/?lang=zh). Original images, PDFs and source documents keep their original language.

| Collection | What you can explore |
| --- | --- |
| [Bird Archive](https://dolomitiaugust.github.io/personal-web-collection/) | Bird photography and the world checklist, searchable by name and taxonomy |
| [How They Drew the Future](https://dolomitiaugust.github.io/personal-web-collection/futures/) | Historical visions of everyday life, 1804–1929, organized into 16 themes. [Source notes](futures/README.md) |
| [Game Archive](https://dolomitiaugust.github.io/personal-web-collection/games/) | Source code for Zhiyin Run and Mid-Autumn Bobing. [Local setup](games/README.md) |
| [Spaces Archive](https://dolomitiaugust.github.io/personal-web-collection/spaces/) | [Fourth-floor residence in 3D](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=en#bedrooms-3d) · [Lighting comparison](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/lighting.html?lang=en) · [Bedroom comparison (中文)](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/bedrooms.html) · [Kitchen views](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/walnut-house/?lang=en#kitchen) · [Dorm Room 606](https://dolomitiaugust.github.io/personal-web-collection/spaces/scenes/dorm-606/?lang=en) · [Build notes](spaces/README.md) |
| [Sheet Music Archive](https://dolomitiaugust.github.io/personal-web-collection/scores/) | Browse scores and practice with a synchronized piano keyboard. [Adding a piece](scores/README.md) |
| [Rama in 3D](https://dolomitiaugust.github.io/personal-web-collection/rama/?lang=en) | Interactive cutaway and [unrolled map](https://dolomitiaugust.github.io/personal-web-collection/rama/map.html?lang=en) of the ship in *Rendezvous with Rama*. [Coordinates and sources](rama/README.md) |

## Run the site locally

From the repository root, run `python -m http.server 8000` and open [the directory](http://localhost:8000/archives/). GitHub Pages publishes the root of the `main` branch.

## Add a collection

Give the collection its own directory and `index.html`. Append an entry to [the catalog](archives/catalog.json). The fields `title`, `description`, `alt` and `caption` hold the Chinese copy. Add the same fields in English under `en`. Set `href` and `cover` relative to `archives/`.

Include [the shared language script](assets/language.js) in the page head. Use `data-language` on the English/Chinese selector and `data-en` for the English version of a static text node. Use `ArchiveLang.t(zh, en)` for dynamic content and redraw it on the `archive-language` event. Use `data-lang-link` on internal navigation links or `ArchiveLang.url(href)` in scripts to preserve language across pages.

The Bird Archive lives at the root. [The Spaces Archive](spaces/README.md) is built from `spaces/source/` by GitHub Actions. For local use, run `npm ci` and `npm run build:local` in `spaces/source/` before serving the repository root. The two games are source archives with separate setup instructions. Multiplayer Bobing also needs a Node.js server.

## Bird Archive

The gallery starts in dark mode. Language and appearance preferences are saved independently. Changing language preserves filters, pagination and the open species record. Search by English name, Chinese name, regional alias or scientific name, or filter by order, family and photo coverage. [Species awaiting photographs](https://dolomitiaugust.github.io/personal-web-collection/#checklist?media=missing) still have individual records.

The cover shows a Blue-footed Booby. Open a record to see the photograph, attribution, license, range and available species account. Each photograph retains its own license. Some images permit noncommercial use only. The gallery uses local thumbnails and links to larger copies or original photographs where available.

### Sources and maintenance

- [AviList v2026](data/AVILIST.md) for classification, ranges and English order and family names
- [Chinese names and regional aliases](data/CHINESE-NAMES.md)
- [Species accounts](data/ACCOUNTS.md) with original language and attribution
- [External identifiers](data/references.json) for eBird, BirdLife, Birds of the World, iNaturalist and GBIF
- [Photography sources and review](data/OBSERVATIONS.md) and [Commons review](data/COMMONS-PHOTOS.md)

The maintenance scripts use Python 3.10 or newer. Photo checks also require Pillow. From a complete checkout, run the following commands.

```sh
python -m pip install Pillow
python scripts/sync_photos.py --verify-only
python scripts/apply_photo_review.py --verify-only
python scripts/check_archive.py --gaps data/gaps.csv --english-gaps data/gaps-en.csv
```

Add selected photographs and their source pages, photographers and individual licenses to [the photo index](data/photos.json) before running `python scripts/sync_photos.py`. To update the full gallery, follow the photography notes above to merge source snapshots, cache thumbnails and verify coverage. The original `/bird-archive/` address is also maintained through a scheduled sync from the personal homepage.
