const SYMBOLS = [
  "Starfish", "Shell", "Crab", "Chair", "Whale", "Waves", "Octopus", "Jellyfish",
  "Sailboat", "Lighthouse", "Palm Tree", "Beach Ball", "Umbrella", "Bucket", "Flip-Flops",
];
const TILES_PER_SYMBOL = 6;
// How many new symbols arrive at each stage, from the top of the piles down.
const STAGES = [5, 3, 3, 4];
// The share of all tiles that then trade places at random, anywhere in the piles.
// 0 is very easy, 1 is a completely random deal. Small changes matter a lot.
const MIXED_SHARE = 0.75;
const SIDE_PILE_SIZE = 8;
const BANK_SIZE = 7;
const FLY_MS = 280;
const POP_MS = 260;
// Shuffle wave: washes down over the piles, holds, then slides back up
const WASH_DOWN_MS = 1200;
const WASH_HOLD_MS = 60;
const WASH_UP_MS = 1200;
const WASH_EASING = "cubic-bezier(.45, .05, .55, .95)"; // gentle at both ends, like a real swell
const EBB_MS = 900;
const STAY_SIZE = 7;
const HAND_SIZE = 3;

// Main pile, bottom layer first. Each entry is row: [columns], in half-tile steps.
// Every layer except the top one mirrors left to right and top to bottom around column 5, row 5.
// 74 tiles: with the side piles that makes 90, exactly 15 symbols at 6 each.
const LAYERS = [
  { 1: [1, 9], 3: [5], 5: [3, 7], 7: [5], 9: [1, 9] },
  { 0: [2, 8], 2: [0, 2, 4, 6, 8, 10], 4: [2, 8], 6: [2, 8], 8: [0, 2, 4, 6, 8, 10], 10: [2, 8] },
  { 1: [1, 3, 5, 7, 9], 3: [1, 3, 7, 9], 7: [1, 3, 7, 9], 9: [1, 3, 5, 7, 9] },
  { 2: [2, 4, 6, 8], 4: [2, 8], 5: [5], 6: [2, 8], 8: [2, 4, 6, 8] },
  { 3: [3, 5, 7], 5: [3, 5, 7], 7: [3, 5, 7] },
  { 4: [2, 4, 8], 6: [2, 6, 8] },
];

const PILE_SPOTS = LAYERS.flatMap((rows, layer) =>
  Object.entries(rows).flatMap(([y, columns]) => columns.map((x) => ({ x, y: Number(y), layer })))
);

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Every symbol gets six tiles. They are first laid out in stages, with random symbols
// in each, and then a share of them is mixed across all the piles.
function dealGame() {
  const total = PILE_SPOTS.length + SIDE_PILE_SIZE * 2;
  if (total !== SYMBOLS.length * TILES_PER_SYMBOL) throw new Error(`${total} tiles do not fit the symbol rules`);

  const symbols = shuffle([...SYMBOLS]);
  const pileDeck = [];
  const sideDeck = [];
  for (const [i, count] of STAGES.entries()) {
    const tiles = shuffle(symbols.splice(0, count).flatMap((symbol) => Array(TILES_PER_SYMBOL).fill(symbol)));
    // Each stage gives the side piles their fair share; the last one fills what is left.
    const share = i === STAGES.length - 1
      ? SIDE_PILE_SIZE * 2 - sideDeck.length
      : Math.round((tiles.length / total) * SIDE_PILE_SIZE * 2);
    sideDeck.push(...tiles.splice(0, share));
    pileDeck.push(...tiles);
  }

  const pile = PILE_SPOTS.map((spot) => ({ ...spot }));
  shuffle([...pile])
    .sort((a, b) => b.layer - a.layer)
    .forEach((tile, i) => { tile.symbol = pileDeck[i]; });

  // The last tile of a side pile is its top one.
  const bottomFirst = sideDeck.reverse();
  const left = bottomFirst.filter((_, i) => i % 2 === 0);
  const right = bottomFirst.filter((_, i) => i % 2 === 1);

  const dealt = [...pile.map((tile) => tile.symbol), ...left, ...right];
  const places = shuffle([...dealt.keys()]).slice(0, Math.round(total * MIXED_SHARE));
  const mixed = shuffle(places.map((place) => dealt[place]));
  places.forEach((place, i) => { dealt[place] = mixed[i]; });

  pile.forEach((tile, i) => { tile.symbol = dealt[i]; });
  return {
    pile,
    left: dealt.slice(pile.length, pile.length + SIDE_PILE_SIZE),
    right: dealt.slice(pile.length + SIDE_PILE_SIZE),
    stay: [],
    bank: [],
  };
}

function isCovered(tile, pile) {
  return pile.some((other) =>
    other.layer > tile.layer && Math.abs(other.x - tile.x) < 2 && Math.abs(other.y - tile.y) < 2
  );
}

const byId = (id) => document.getElementById(id);
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

let state;

/* ---------- Drawing ---------- */

const tileImage = (symbol) => `tiles/${symbol.toLowerCase().replaceAll(" ", "-")}.svg`;

// With onTap it is a button; without, it is just a picture (as in the bank).
function tileElement(symbol, { covered = false, blank = false, position = {}, onTap } = {}) {
  const el = document.createElement(onTap ? "button" : "div");
  el.className = covered ? "piece covered" : "piece";
  for (const [name, value] of Object.entries(position)) el.style.setProperty(name, value);
  if (onTap) {
    el.type = "button";
    el.disabled = covered;
    el.addEventListener("click", () => onTap(el));
  }
  if (!blank) el.append(symbolImage(symbol, covered));
  return el;
}

function symbolImage(symbol, covered) {
  const img = document.createElement("img");
  img.src = tileImage(symbol);
  img.alt = covered ? "" : symbol;
  img.draggable = false;
  return img;
}

function renderPile() {
  // Spots are listed bottom layer first, so later tiles draw on top.
  byId("pile").replaceChildren(...state.pile.map((tile) => {
    tile.el = tileElement(tile.symbol, {
      covered: isCovered(tile, state.pile),
      position: { "--x": tile.x, "--y": tile.y },
      onTap: (el) => {
        const index = state.pile.indexOf(tile);
        takeTile(tile.symbol, el, {
          remove() { state.pile.splice(index, 1); el.remove(); brightenPile(); },
          restore() { state.pile.splice(index, 0, tile); renderPile(); return tile.el; },
        });
      },
    });
    return tile.el;
  }));
}

function brightenPile() {
  for (const { el, symbol, ...spot } of state.pile) {
    if (!el.disabled || isCovered(spot, state.pile)) continue;
    el.disabled = false;
    el.classList.remove("covered");
    el.firstChild.alt = symbol;
  }
}

function renderSide(side) {
  const symbols = state[side];
  byId(`side-${side}`).replaceChildren(...symbols.map((symbol, n) => {
    const covered = n < symbols.length - 1;
    return tileElement(symbol, {
      covered,
      blank: covered,
      position: { "--n": n },
      onTap: (el) => {
        const current = symbols[n]; // a shuffle may have changed it
        takeTile(current, el, {
          remove() { symbols.pop(); renderSide(side); },
          restore() { symbols.push(current); renderSide(side); return byId(`side-${side}`).lastChild; },
        });
      },
    });
  }));
}

// Stay tiles are { symbol, slot } and keep their slot until tapped.
function renderStay() {
  byId("stay").replaceChildren(...state.stay.map((tile) => {
    tile.el = tileElement(tile.symbol, {
      position: { "--n": tile.slot },
      onTap: (el) => takeTile(tile.symbol, el, {
        remove() { state.stay.splice(state.stay.indexOf(tile), 1); renderStay(); },
        restore() { state.stay.push(tile); renderStay(); return tile.el; },
      }),
    });
    return tile.el;
  }));
}

function placeBank() {
  state.bank.forEach((tile, n) => tile.el.style.setProperty("--n", n));
}

// Glides a tile from an earlier spot on screen to where it is now.
function fly(el, from) {
  if (reducedMotion.matches) return;
  const to = el.getBoundingClientRect();
  el.style.zIndex = 5;
  el.animate(
    [{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px)` }, { transform: "none" }],
    { duration: FLY_MS, easing: "cubic-bezier(.3, .7, .3, 1)" }
  ).onfinish = () => { el.style.zIndex = ""; };
}

/* ---------- Playing ---------- */

const isSettling = () => state.bank.some((tile) => tile.matched);

function takeTile(symbol, el, source) {
  if (state.over || state.shuffling || !el.isConnected) return;
  // Every slot is taken by a set still popping: hold this tap until it clears.
  if (state.bank.length === BANK_SIZE) {
    state.held = () => takeTile(symbol, el, source);
    return;
  }
  const from = el.getBoundingClientRect();
  source.remove();
  addToBank(symbol, from, source);
}

async function addToBank(symbol, from, source) {
  const game = state;
  const { bank } = game;
  const bankBefore = [...bank];
  const tile = { symbol, matched: false, el: tileElement(symbol, { position: { "--n": bank.length } }) };
  bank.push(tile);
  byId("bank").append(tile.el);
  fly(tile.el, from);

  const set = bank.filter((other) => other.symbol === symbol && !other.matched);
  const isMatch = set.length === 3;
  if (isMatch) set.forEach((other) => { other.matched = true; });
  else if (bank.length === BANK_SIZE && !isSettling()) game.over = true;

  game.lastMove = { tile, source, bankBefore, set: isMatch ? set : [] };
  saveGame();
  updateTools();

  await wait(FLY_MS);
  if (state !== game) return; // a new game started meanwhile

  if (isMatch) {
    set.forEach((other) => other.el.classList.add("won"));
    await wait(POP_MS);
    if (state !== game) return;
    clearSet(set);
  } else if (game.over) {
    await wait(300);
    if (state === game) showEnding(game.rescued ? "lose" : "warn");
  }
}

function clearSet(set) {
  set.forEach((tile) => tile.el.remove());
  state.bank = state.bank.filter((tile) => !set.includes(tile));
  placeBank();

  const tilesLeft = state.pile.length + state.left.length + state.right.length + state.stay.length + state.bank.length;
  if (tilesLeft === 0) state.over = true;
  updateTools();
  if (state.over) {
    showEnding("win");
    return;
  }
  const { held } = state;
  state.held = null;
  held?.();
}

/* ---------- Buttons: each works once per game ---------- */

const TOOLS = {
  hand: {
    ready: () => state.bank.filter((tile) => !tile.matched).length >= HAND_SIZE,
    use: moveToStay,
  },
  arrow: { ready: () => state.lastMove !== null, use: undoLastTap },
  star: { ready: () => [state.pile, state.left, state.right].some((pile) => pile.length > 1), use: shufflePiles },
};

const canUse = (name) => !state.over && !state.used.has(name) && TOOLS[name].ready();

function updateTools() {
  for (const name of Object.keys(TOOLS)) byId(name).disabled = !canUse(name);
}

function useTool(name) {
  if (!canUse(name)) return;
  // Let a matched set finish popping first, then carry on.
  if (isSettling()) {
    state.held = () => useTool(name);
    return;
  }
  state.used.add(name);
  TOOLS[name].use();
  saveGame();
  updateTools();
}

// Three random bank tiles go up to the stay. Used by the hand and by the second chance,
// so the stay holds six at most.
function moveToStay() {
  const picked = new Set(shuffle([...state.bank]).slice(0, HAND_SIZE));
  const moving = state.bank.filter((tile) => picked.has(tile));
  const waiting = [...state.stay].sort((a, b) => a.slot - b.slot);
  const starts = [...waiting, ...moving].map((tile) => tile.el.getBoundingClientRect());
  moving.forEach((tile) => tile.el.remove());
  state.bank = state.bank.filter((tile) => !picked.has(tile));
  placeBank();
  // Center the row, sliding over any tiles already waiting there.
  const firstSlot = (STAY_SIZE - starts.length) / 2;
  state.stay = [...waiting, ...moving].map(({ symbol }, i) => ({ symbol, slot: firstSlot + i }));
  renderStay();
  state.stay.forEach((tile, i) => fly(tile.el, starts[i]));
  state.lastMove = null;
}

// Arrow: puts the last tapped tile back, and brings back its set if it made a match.
function undoLastTap() {
  const { tile, source, bankBefore, set } = state.lastMove;
  const from = tile.el.isConnected ? tile.el.getBoundingClientRect() : byId("bank").getBoundingClientRect();
  tile.el.remove();
  state.bank = bankBefore.filter((other) => state.bank.includes(other) || set.includes(other));
  for (const other of state.bank) {
    if (!set.includes(other)) continue;
    other.matched = false;
    other.el.classList.remove("won");
  }
  byId("bank").replaceChildren(...state.bank.map((other) => other.el));
  placeBank();
  fly(source.restore(), from);
  state.lastMove = null;
}

// Star: each pile keeps its shape and shuffles its own images.
async function shufflePiles() {
  const game = state;
  const symbols = shuffle(game.pile.map((tile) => tile.symbol));
  game.pile.forEach((tile, i) => { tile.symbol = symbols[i]; });
  shuffle(game.left);
  shuffle(game.right);
  game.lastMove = null;
  game.shuffling = true;

  const pieces = game.pile.map((tile) => ({ el: tile.el, symbol: tile.symbol }));
  for (const side of ["left", "right"]) {
    [...byId(`side-${side}`).children].forEach((el, n) => pieces.push({ el, symbol: game[side][n] }));
  }
  await rollWave(pieces);
  if (state === game) game.shuffling = false;
}

// The sea washes down from the top until it covers every pile, the pictures change
// underneath during a brief beat, and it slides back up to reveal them.
async function rollWave(pieces) {
  const game = state;
  const wave = byId("shuffle-wave");
  const swapPictures = () => pieces.forEach(({ el, symbol }) => {
    el.querySelector("img")?.replaceWith(symbolImage(symbol, el.disabled));
  });
  if (reducedMotion.matches) {
    swapPictures();
    return;
  }

  const total = WASH_DOWN_MS + WASH_HOLD_MS + WASH_UP_MS;
  const depth = byId("side-left").getBoundingClientRect().bottom - byId("game").getBoundingClientRect().top + 8;
  wave.style.height = `${depth}px`;
  wave.hidden = false;
  // Far enough up that the foam hanging below the water is off screen too.
  const away = `translateY(${-depth - 90}px)`;
  const wash = wave.animate([
    { transform: away, easing: WASH_EASING },
    { transform: "none", offset: WASH_DOWN_MS / total },
    { transform: "none", offset: (WASH_DOWN_MS + WASH_HOLD_MS) / total, easing: WASH_EASING },
    { transform: away },
  ], { duration: total, fill: "both" });

  await wait(WASH_DOWN_MS + WASH_HOLD_MS / 2);
  if (state === game) swapPictures();
  await wait(WASH_HOLD_MS / 2 + WASH_UP_MS);
  wash.cancel();
  if (state === game) wave.hidden = true;
}

/* ---------- Endings ---------- */

const goHome = () => { location.hash = ""; };

const ENDINGS = {
  warn: {
    title: "The tide is coming in!",
    text: "Your bank is full. Move 3 tiles to the stay and keep playing?",
    art: "Waves",
    primary: ["Keep Playing", rescue],
    secondary: ["End Game", () => showEnding("lose")],
  },
  lose: {
    title: "The tide came in!",
    text: "Ready for another try?",
    art: "Waves",
    primary: ["Play Again", newGame],
    secondary: ["Home", goHome],
  },
  win: {
    title: "Shore enough, you won!",
    text: "Every tile is cleared. You’re making waves!",
    art: "Starfish",
    primary: ["Play Again", newGame],
    secondary: ["Home", goHome],
  },
};

function showEnding(result) {
  if (result !== "warn") clearSave();
  const { title, text, art, primary, secondary } = ENDINGS[result];
  byId("ending-title").textContent = title;
  byId("ending-text").textContent = text;
  byId("ending-art").src = tileImage(art);
  for (const [id, [label, action]] of [["ending-primary", primary], ["ending-secondary", secondary]]) {
    byId(id).textContent = label;
    byId(id).onclick = action;
  }
  byId("shower").replaceChildren(...(result === "win" ? showerPieces() : []));

  // Measuring first makes the tide move from where it is, and the card pop in afresh.
  const ending = byId("ending");
  const card = byId("ending-card");
  ending.hidden = false;
  card.style.animation = "none";
  ending.getBoundingClientRect();
  card.style.animation = "";
  ending.className = `ending ${result}`;
  byId("ending-primary").focus({ preventScroll: true, focusVisible: false });
}

// One-time second chance: the tide goes back out and three bank tiles move to the stay.
async function rescue() {
  const game = state;
  if (game.rescued) return;
  game.rescued = true;
  byId("ending").className = "ending ebb";
  await wait(EBB_MS);
  if (state !== game) return;
  hideEnding();
  moveToStay();
  game.over = false;
  saveGame();
  updateTools();
}

function hideEnding() {
  byId("ending").hidden = true;
  byId("ending").className = "ending";
  byId("shower").replaceChildren();
}

function showerPieces() {
  return Array.from({ length: 26 }, (_, i) => {
    const img = document.createElement("img");
    img.src = tileImage(SYMBOLS[i % SYMBOLS.length]);
    img.alt = "";
    img.style.left = `${Math.random() * 92}%`;
    img.style.width = `${34 + Math.random() * 26}px`;
    img.style.animationDuration = `${3.5 + Math.random() * 3}s`;
    img.style.animationDelay = `${Math.random() * 3}s`;
    return img;
  });
}

/* ---------- Saving ---------- */

const SAVE_KEY = "coastal-tiles-game";

function clearSave() {
  try { localStorage.removeItem(SAVE_KEY); } catch { /* storage unavailable */ }
}

// Saved after every move. A brand-new game isn't saved until its first move,
// so tapping New Game by accident doesn't lose the unfinished one.
function saveGame() {
  const { pile, left, right, stay, bank, used, rescued, over } = state;
  const banked = bank.filter((tile) => !tile.matched).map((tile) => tile.symbol);
  const tilesLeft = pile.length + left.length + right.length + stay.length + banked.length;
  if (tilesLeft === 0 || (over && rescued)) {
    clearSave();
    return;
  }
  const save = {
    pile: pile.map(({ x, y, layer, symbol }) => ({ x, y, layer, symbol })),
    left,
    right,
    stay: stay.map(({ symbol, slot }) => ({ symbol, slot })),
    bank: banked,
    used: [...used],
    rescued,
  };
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch { /* storage unavailable */ }
}

function loadSave() {
  try {
    const save = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (!save) return null;
    const symbols = [...[...save.pile, ...save.stay].map((tile) => tile.symbol), ...save.left, ...save.right, ...save.bank];
    const valid = symbols.length > 0 && symbols.length % 3 === 0 && symbols.every((symbol) => SYMBOLS.includes(symbol))
      && save.bank.length <= BANK_SIZE && Array.isArray(save.used);
    return valid ? save : null;
  } catch {
    return null; // unreadable save: treat it as no game
  }
}

/* ---------- Starting and leaving ---------- */

function beginGame({ pile, left, right, stay, bank, used = [], rescued = false }) {
  state = {
    pile, left, right, stay, bank: [], used: new Set(used), rescued,
    over: false, shuffling: false, held: null, lastMove: null,
  };
  state.bank = bank.map((symbol, n) => ({ symbol, matched: false, el: tileElement(symbol, { position: { "--n": n } }) }));
  hideEnding();
  byId("shuffle-wave").hidden = true;
  byId("bank").replaceChildren(...state.bank.map((tile) => tile.el));
  renderPile();
  renderSide("left");
  renderSide("right");
  renderStay();
  // Closed while the second chance was on offer: offer it again.
  if (state.bank.length === BANK_SIZE) state.over = true;
  updateTools();
  if (state.over) showEnding("warn");
}

function newGame() {
  beginGame(dealGame());
}

function resumeGame() {
  const save = loadSave();
  if (save) beginGame(save);
  else newGame();
}

// Dropping the state stops any animation steps still waiting to run.
function leaveGame() {
  state = null;
}

for (const name of Object.keys(TOOLS)) byId(name).addEventListener("click", () => useTool(name));
byId("leave").addEventListener("click", goHome);
