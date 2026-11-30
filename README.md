# Photography portfolio

A one-page site with no build step: plain HTML, CSS and a small script, and no frameworks to install.

```
index.html      the page (intro → layers → soft spring → the dense city → contact)
styles.css      colours, type, layout, transitions
script.js       scroll reveals, menu, slow anchor scrolling, lightbox
vercel.json     clean URLs; browsers re-check photos so replacements show up
images/
  layers/       01.jpg … 06.jpg
  soft-spring/  01.jpg … 06.jpg
  dense-city/   01.jpg … 06.jpg
```

## 1. Add your photographs

The images in `/images` are soft placeholder gradients. To swap them in:

1. Export your photos as JPGs, **about 2000px on the long edge** at roughly 80% quality,
   so each one is around 300–500 KB.
2. Name them `01.jpg` … `06.jpg` and drop them into the matching folder, replacing the placeholders.
3. Each series has six slots: 1, 3 and 5 are **landscape** and 2, 4 and 6 are **portrait**.
   Any shape still works, but sticking to that keeps the layout's rhythm.
4. In `index.html`, update each `<img>`'s `width` / `height` to match your file (this stops the
   page from jumping while images load), its `alt` text, and the `<figcaption>`.

To add more photos to a series, copy a `<figure class="frame">` block. The layout repeats
in a pattern of six, so add them in sixes, or adjust the `.frame:nth-child(...)` rules in `styles.css`.

## 2. Make it yours

Search `index.html` for these and replace them:

- `Your Name`: appears in the title, header, intro and footer
- the intro paragraph and `based in your city · film & digital`
- `hello@yourname.com` and `instagram.com/yourhandle`
- the one-line description under each series title

Colours live at the top of `styles.css`:

| token | value | use |
|---|---|---|
| `--cream` | `#F5EFE6` | background |
| `--ink` | `#3A3735` | text (soft charcoal) |
| `--gold` | `#BFA57A` | accent for *layers* |
| `--rose` | `#C49A97` | accent for *soft spring* |
| `--blue` | `#8A9BAE` | accent for *the dense city* |

The background shifts very slightly as you scroll into each series (`--cream-layers`,
`--cream-spring`, `--cream-city`). Set them all to `--cream` if you'd rather keep it constant.

To slow every transition down or speed it up, change `--slow` (default `1.6s`).

## 3. Deploy to Vercel

**Easiest, with no account setup beyond signing in:**
go to <https://vercel.com/new>, choose to deploy without Git, and drag this whole folder in.

**With GitHub** (recommended, since every push redeploys):
1. Put this folder in a new GitHub repository.
2. In Vercel: *Add New → Project → Import* that repo.
3. Framework preset: **Other**. Leave the build command empty and the output directory as `.` (root).
4. Deploy.

**With the CLI:**
```bash
npm i -g vercel
cd portfolio
vercel          # preview
vercel --prod   # live
```

Link previews use `og:url` and `og:image` in `index.html`, which point to
`https://erin-photo-portfolio.vercel.app/`. If the site moves to a new domain, update both.

If you replace a photo but keep its file name, bump the `?v=2` after its name in
`index.html` (to `?v=3`, and so on) so everyone's browser picks up the new version.

## Preview locally

```bash
cd portfolio
python3 -m http.server 8000
# open http://localhost:8000
```

## Accessibility notes

- People who have "reduce motion" turned on see everything without animation.
- The menu and lightbox work with the keyboard (Esc closes them; ← → move between photos).
- On phones you can swipe left and right in the lightbox.
