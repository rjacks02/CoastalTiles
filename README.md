# Coastal Tiles

A seashore-themed tile matching game. My mom asked for it, and Claude made it.

It's a web app, so it runs in a phone's browser and can be added to the home screen like a regular app, with no app store needed. It's designed around the iPhone 18 Pro Max and scales to fit other phones.

## How to play

- Tap tiles to move them to the bank.
- Match 3 of a kind to clear them.
- Don't let the bank fill up! It holds 7 tiles.

Only bright tiles in the main pile can be tapped. Clearing the tiles on top uncovers the ones below. Clear every tile to win.

Each button works once per game:

| Button | What it does |
|---|---|
| Hand | Moves 3 random tiles from the bank to the space above it |
| Arrow | Undoes the last tile tap |
| Star | Shuffles each pile |

The first time the bank fills up, there's one chance to move 3 tiles out and keep playing. Shuffles are random, so some games may not be winnable.

Unfinished games are saved on the phone, so they can be continued later.

## Add it to a phone

Open the game's link, then:

- **iPhone (Safari):** Share → Add to Home Screen
- **Android (Chrome):** menu → Add to Home screen

## Run it on a computer

There's nothing to install or build. From this folder, run:

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## What's in here

| File | Purpose |
|---|---|
| `index.html`, `styles.css` | The screens and how they look |
| `game.js` | Dealing, gameplay, buttons, endings and saving |
| `app.js` | Switching between the home and game screens |
| `sw.js`, `manifest.webmanifest` | Offline play and home screen install |
| `tiles/`, `buttons/`, `icons/` | Artwork |
| `tile-gallery.html` | A page showing all 15 tile images |

When adding or renaming a file the game needs, update the list in `sw.js` so it still works offline.
