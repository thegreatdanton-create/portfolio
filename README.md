# Portfolio site

Static site: no build step, no dependencies, no external fonts or scripts.

- `index.html` - the page. Each project is a `<button>` that opens the player.
- `styles.css` - all styling, including the player overlay.
- `player.js` - opens the video inside the page, closes on Esc / backdrop / X.
- `videos/` - 11 H.264 mp4 files, 720p, faststart, preload="none" so nothing downloads until a project is opened.
- `assets/` - poster images for the cards.
- `favicon.svg` - the tab icon.

## Updating a project

Replace the mp4 in `videos/` keeping the same filename, or point the card's
`data-video` at a new file. Keep videos under 25 MB so they upload from the
GitHub web interface; encode with:

    ffmpeg -i input.mov -vf "scale=-2:720" -c:v libx264 -preset veryfast -crf 25 \
      -pix_fmt yuv420p -movflags +faststart -c:a aac -b:a 128k output.mp4

## Hosting

GitHub Pages, branch main, folder / (root). Files must sit in the repo root
(index.html at the top level, not inside a subfolder).
