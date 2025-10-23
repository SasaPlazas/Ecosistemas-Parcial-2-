import { navigateTo, socket, makeRequest } from "../app.js";

export default function renderScreen1(data) {
  const app = document.getElementById("app");
  const players = (data.players || []).sort((a, b) => Number(b.points) - Number(a.points));
  console.log("Players!", players);

  app.innerHTML = `
        <div id="screen2">
            <h2>Leaderboard</h2>
            <p>Check the game results</p>
            <h3 id="winner">Ganador: ${players[0]?.nickname} (${players[0]?.points} pts)</h3>
            <ul id="player-list">
              ${players.map((player, index) => `<li class="player-card" id="player-${player.id}"><h5>${index + 1}. ${player.nickname} (${player.points} pts)</h5></li>`).join("")}
            </ul>
            <button id="alpha-sort">Ordenar alfabéticamente</button>
            <button id="go-screen-back">Volver a pantalla anterior</button>
            <button id="back-to-game">Volver al juego</button>
            <button id="reset-button">Limpiar puntuaciones y reiniciar</button>
        </div>
        `;

  const goBackButton = document.getElementById("go-screen-back");
  const alphaSortButton = document.getElementById("alpha-sort");
  const resetButton = document.getElementById("reset-button");
  const backToGameButton = document.getElementById("back-to-game");

  alphaSortButton.addEventListener("click", () => {
    const sortedPlayers = [...players].sort((a, b) =>
      String(a.nickname).localeCompare(String(b.nickname), "es", { sensitivity: "base" })
    );
    const playerList = document.getElementById("player-list");
    playerList.innerHTML = `
      ${sortedPlayers.map((player, index) => `<li class="player-card" id="player-${player.id}"><h5>${index + 1}. ${player.nickname} (${player.points} pts)</h5></li>`).join("")}
    `;
  });

  resetButton.addEventListener("click", async () => {
    const result = await makeRequest("/api/game/reset", "POST");
    if (result?.success === false) {
      const msg = result.error?.includes("Status: 400")
        ? "Se requieren al menos 2 jugadores para reiniciar el juego."
        : `Error del servidor al reiniciar (${result.error}).`;
      alert(msg);
      return;
    }
    navigateTo("/");
  });

  goBackButton.addEventListener("click", () => {
    navigateTo("/", data);
  });

  backToGameButton.addEventListener("click", () => {
    window.location.href = `${window.location.origin}/game/`;
  });

  socket.on("gameRestarted", (data) => {
    navigateTo("/");
  });
}
