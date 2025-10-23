import { navigateTo, socket } from "../app.js";

export default function renderScreen1(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
  <div id="screen1">
    <h2>Marco Polo Game</h2>
    <p>Player List</p>
    <ul id="player-list"></ul>
    <button id="back-to-game">Volver al juego</button>
  </div>
  `;

  const playerList = document.getElementById("player-list");
  const backToGameButton = document.getElementById("back-to-game");

  function renderList(players) {
    if (!Array.isArray(players)) return;
    playerList.innerHTML = `
      ${players.map(player => `<li class="player-card" id="player-${player.id}"><h5>${player.nickname}: ${player.points} Points</h5></li>`).join("")}
    `;
  }


  (async () => {
    try {
      const resp = await fetch(`${window.location.origin}/api/players`);
      if (resp.ok) {
        const existingPlayers = await resp.json();
        renderList(existingPlayers);
      }
    } catch (e) {
      console.warn("Failed to seed player list", e);
    }
  })();


  if (data?.players) {
    renderList(data.players);
  }

  socket.on("next-screen", (data) => {
    navigateTo("/screen2", { name: "Hola" });
  });

  socket.on("userJoined", (data) => {
    renderList(data.players);
  })

  socket.on("roundOver", (players) => {
    renderList(players);
  })

  socket.on("gameOver", (players) => {
    navigateTo("/screen2", { players });
  });

  backToGameButton.addEventListener("click", () => {
    window.location.href = `${window.location.origin}/game/`;
  });
}
