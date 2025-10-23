import { navigateTo, socket, makeRequest } from "../app.js";

export default function renderGameGround(data) {
  const app = document.getElementById("app");
  app.innerHTML = `
    <div id="game-ground">
      <h2 id="game-nickname-display">${data.nickname}</h2>
      <p>Tu rol es:</p>
      <h2 id="role-display">${data.role}</h2>
      <h3 id="points-display">Puntos: ${Number(data?.points ?? 0)}</h3>
      <h2 id="shout-display"></h2>
      <div id="pool-players"></div>
      <button id="shout-button">Gritar ${data.role}</button>
    </div>
  `;

  const nickname = data.nickname;
  const polos = [];
  const myRole = data.role;
  const shoutbtn = document.getElementById("shout-button");
  const shoutDisplay = document.getElementById("shout-display");
  const container = document.getElementById("pool-players");
  const pointsDisplay = document.getElementById("points-display");

  (async () => {
    try {
      if (nickname) {
        await makeRequest("/api/game/join", "POST", {
          nickname,
          socketId: socket.id,
        });
      }
    } catch (e) {
      console.warn("Failed to refresh player socket id on game screen", e);
    }
  })();

  if (myRole !== "marco") {
    shoutbtn.style.display = "none";
  }

  shoutDisplay.style.display = "none";

  // Replace socket.emit with HTTP requests
  shoutbtn.addEventListener("click", async () => {
    if (myRole === "marco") {
      await makeRequest("/api/game/marco", "POST", {
        socketId: socket.id,
      });
    }
    if (myRole === "polo" || myRole === "polo-especial") {
      await makeRequest("/api/game/polo", "POST", {
        socketId: socket.id,
      });
    }
    shoutbtn.style.display = "none";
  });


  container.addEventListener("click", async function (event) {
    if (event.target.tagName === "BUTTON") {
      const key = event.target.dataset.key;
      await makeRequest("/api/game/select-polo", "POST", {
        socketId: socket.id,
        poloId: key,
      });
    }
  });


  socket.on("notification", (data) => {
    console.log("Notification", data);
    if (myRole === "marco") {
      container.innerHTML =
        "<p>Haz click sobre el polo que quieres escoger:</p>";
    
      const exists = polos.some((p) => p.userId === data.userId);
      if (!exists) {
        polos.push(data);
      }
      polos.forEach((elemt) => {
        const button = document.createElement("button");
        button.innerHTML = `Un jugador gritó: ${elemt.message}`;
        button.setAttribute("data-key", elemt.userId);
        container.appendChild(button);
      });
    } else {
      shoutbtn.style.display = "block";
      shoutDisplay.innerHTML = `Marco ha gritado: ${data.message}`;
      shoutDisplay.style.display = "block";
    }
  });


  socket.on("roundOver", (players) => {
    let me = players.find(p => p.id === socket.id);
    if (!me) {
      me = players.find(p => p.nickname === nickname);
    }
    if (me && pointsDisplay) {
      pointsDisplay.innerHTML = `Puntos: ${me.points}`;
    }
  });


  socket.on("notifyGameOver", (data) => {
    navigateTo("/gameOver", { message: data.message, nickname, restart: true });
  });

  socket.on("gameOver", (data) => {
    navigateTo("/gameOver", { message: "El Juego ha terminado", nickname, restart: false, players: data });
  });
}
