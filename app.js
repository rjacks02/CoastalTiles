const home = document.getElementById("home");
const game = document.getElementById("game");
const startButton = document.getElementById("start");
const newGameButton = document.getElementById("new-game");
let wantsNewGame = false;

// "#play" in the address means the game screen, so reloading there picks up the
// unfinished game and the back gesture returns to the home screen.
function showScreen() {
  const playing = location.hash === "#play";
  home.hidden = playing;
  game.hidden = !playing;
  if (playing) {
    if (wantsNewGame) newGame();
    else resumeGame();
    wantsNewGame = false;
  } else {
    leaveGame();
    const unfinished = loadSave() !== null;
    startButton.textContent = unfinished ? "Continue Game" : "Start Game";
    newGameButton.hidden = !unfinished;
  }
}

startButton.addEventListener("click", () => { location.hash = "play"; });
newGameButton.addEventListener("click", () => {
  wantsNewGame = true;
  location.hash = "play";
});
window.addEventListener("hashchange", showScreen);
showScreen();

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("sw.js").catch((err) => console.warn("Offline support unavailable:", err));
}
