# Coastal Tiles

A seashore-themed tile matching game. My mom asked for it, and Claude made it.

It's a web app, so it runs in a phone's browser and can be added to the home screen like a regular app, with no app store needed. It's designed around the iPhone 18 Pro Max and scales to fit other phones.

<table>
  <tr>
    <td align="center"><img src="screenshots/home.jpg" width="230" alt="Home screen with the game title, short instructions and a Start Game button over a sunset sea"><br>Home screen</td>
    <td align="center"><img src="screenshots/new-game.jpg" width="230" alt="A new game with six bright tiles on top of the main pile"><br>A new game</td>
    <td align="center"><img src="screenshots/mid-game.jpg" width="230" alt="A game in progress with four tiles in the bank"><br>A few matches in</td>
  </tr>
</table>

## How to play

- Tap tiles to move them to the bank.
- Match 3 of a kind to clear them.
- Don't let the bank fill up! It holds 7 tiles.

Clear every tile to win.

### The board

- **Main pile:** 74 tiles stacked in six layers. Only bright tiles can be tapped. Gray ones are still covered, and clearing the tiles on top uncovers them.
- **Side piles:** two stacks of 8 tiles. Only the top tile of each can be tapped.
- **Bank:** the dark bar near the bottom. Tiles line up in the order they were tapped, and three of a kind clear themselves.
- **Stay:** the space just above the bank. Tiles moved out of the bank wait here, and can be tapped to go back in.

### The buttons

Each one works once per game, and turns gray when it can't be used.

| | Button | What it does |
|:-:|---|---|
| <img src="buttons/hand.svg" width="40" alt="Hand"> | Hand | Moves 3 random tiles from the bank to the stay. The bank needs at least 3 tiles. |
| <img src="buttons/arrow.svg" width="40" alt="Arrow"> | Arrow | Undoes the last tile tap, even if it made a match. It can't undo the other buttons. |
| <img src="buttons/star.svg" width="40" alt="Star"> | Star | Sends a wave over the piles and shuffles each one. |

This is the stay after using the hand:

<img src="screenshots/stay.jpg" width="230" alt="Three tiles waiting in the stay, just above the bank">

### When the bank fills up

The first time, there's one chance to keep playing: 3 tiles move from the bank to the stay. The next time, the tide comes in and the game is over.

<table>
  <tr>
    <td align="center"><img src="screenshots/shuffle-wave.jpg" width="230" alt="A wave washing down over the tile piles"><br>The star's shuffle wave</td>
    <td align="center"><img src="screenshots/second-chance.jpg" width="230" alt="A message saying the tide is coming in, with Keep Playing and End Game buttons"><br>The second chance</td>
    <td align="center"><img src="screenshots/win.jpg" width="230" alt="A message saying Shore enough, you won, with sea creatures floating around it"><br>A win</td>
  </tr>
</table>

Unfinished games are saved on the phone. **Continue Game** on the home screen picks up where the last one left off.

## The symbols

There are 15, and every game has exactly 6 of each, for 90 tiles in all.

<table>
  <tr>
    <td align="center"><img src="tiles/starfish.svg" width="72" alt="Starfish"><br>Starfish</td>
    <td align="center"><img src="tiles/shell.svg" width="72" alt="Shell"><br>Shell</td>
    <td align="center"><img src="tiles/crab.svg" width="72" alt="Crab"><br>Crab</td>
    <td align="center"><img src="tiles/chair.svg" width="72" alt="Chair"><br>Chair</td>
    <td align="center"><img src="tiles/whale.svg" width="72" alt="Whale"><br>Whale</td>
  </tr>
  <tr>
    <td align="center"><img src="tiles/waves.svg" width="72" alt="Waves"><br>Waves</td>
    <td align="center"><img src="tiles/octopus.svg" width="72" alt="Octopus"><br>Octopus</td>
    <td align="center"><img src="tiles/jellyfish.svg" width="72" alt="Jellyfish"><br>Jellyfish</td>
    <td align="center"><img src="tiles/sailboat.svg" width="72" alt="Sailboat"><br>Sailboat</td>
    <td align="center"><img src="tiles/lighthouse.svg" width="72" alt="Lighthouse"><br>Lighthouse</td>
  </tr>
  <tr>
    <td align="center"><img src="tiles/palm-tree.svg" width="72" alt="Palm Tree"><br>Palm Tree</td>
    <td align="center"><img src="tiles/beach-ball.svg" width="72" alt="Beach Ball"><br>Beach Ball</td>
    <td align="center"><img src="tiles/umbrella.svg" width="72" alt="Umbrella"><br>Umbrella</td>
    <td align="center"><img src="tiles/bucket.svg" width="72" alt="Bucket"><br>Bucket</td>
    <td align="center"><img src="tiles/flip-flops.svg" width="72" alt="Flip-Flops"><br>Flip-Flops</td>
  </tr>
</table>

## How tiles are dealt

1. Tiles are first laid out in stages, with 5 random symbols near the top of the piles and new ones joining further down.
2. Then 40% of all the tiles trade places at random, so any symbol can turn up anywhere.

Deals aren't checked for a solution, so some games may not be winnable.

To change the difficulty, edit `MIXED_SHARE` near the top of `game.js`. `0` is very easy and `1` is completely random. Small changes make a big difference.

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
| `screenshots/` | The pictures in this README |

When adding or renaming a file the game needs, update the list in `sw.js` so it still works offline. Screenshots don't need to be on that list.
