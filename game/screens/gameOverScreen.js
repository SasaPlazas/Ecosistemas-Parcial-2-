import { makeRequest, navigateTo, socket } from "../app.js";

export default function renderGameOverScreen(data) {
  const app = document.getElementById("app");
  console.log("data", data);
  app.innerHTML = `
    <div id="game-over">
      <h1>Game Over</h1>
      <h2 id="game-result">${data.message}</h2>
      <button id="restart-button">Restart game</button>
      <button id="view-results-button">Ver resultados</button>
    </div>
  `;

  console.log("data", data);

  const restartButton = document.getElementById("restart-button");
  const viewResultsButton = document.getElementById("view-results-button");

  if (!data.restart) {
    restartButton.style.display = "none";
    const container = document.getElementById("game-over");
    const resultsMarkup = `
      <h2>Results:</h2>
      ${data.players
        .map(
          (player) =>
            `<li class="player-card" id="player-${player.id}"><h5>${player.nickname}: ${player.points} Points</h5></li>`
        )
        .join("")}
    `;

    container.insertAdjacentHTML("beforeend", resultsMarkup);
  }

  restartButton.addEventListener("click", async () => {

    try {
      if (data.nickname) {
        await makeRequest("/api/game/join", "POST", {
          nickname: data.nickname,
          socketId: socket.id,
        });
      }
    } catch (e) {
      console.warn("Failed to refresh player socket id", e);
    }
   
    const result = await makeRequest("/api/game/restart", "POST");
    if (result?.success === false) {
      const msg = result.error?.includes("Status: 400")
        ? "Se requieren al menos 2 jugadores para reiniciar el juego."
        : `Error del servidor al reiniciar (${result.error}).`;
      alert(msg);
      return;
    }
  });


  viewResultsButton.addEventListener("click", () => {
    try {
      sessionStorage.setItem("lastRoute", "gameOver");
      sessionStorage.setItem(
        "gameOverMessage",
        data.message || "El Juego ha terminado"
      );
      if (data.players) {
        sessionStorage.setItem(
          "gameOverPlayers",
          JSON.stringify(data.players)
        );
      }
      if (data.nickname) {
        sessionStorage.setItem("nickname", data.nickname);
      }
    } catch (e) {}
    try {
      window.location.assign("/results/");
    } catch (e) {
      window.location.href = `${window.location.origin}/results/`;
    }
  });

  socket.on("startGame", (payload) => {
    navigateTo("/game", {
      nickname: data.nickname,
      role: payload?.role,
      points: payload?.points,
    });
  });

  socket.on("gameRestarted", () => {
    navigateTo("/");
  });
}
