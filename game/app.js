import renderHomeScreen from "./screens/homeScreen.js";
import renderLobbyScreen from "./screens/lobbyScreen.js";
import renderGameGround from "./screens/gameGround.js";
import renderGameOverScreen from "./screens/gameOverScreen.js";

const socket = io("/", { path: "/real-time" });

function clearScripts() {
  document.getElementById("app").innerHTML = "";
}

let route;
try {
  const lastRoute = sessionStorage.getItem("lastRoute");
  if (lastRoute === "gameOver") {
    route = {
      path: "/gameOver",
      data: {
        message: sessionStorage.getItem("gameOverMessage") || "El Juego ha terminado",
        restart: true,
        players: JSON.parse(sessionStorage.getItem("gameOverPlayers") || "[]"),
        nickname: sessionStorage.getItem("nickname") || "",
      },
    };
  } else {
    route = { path: "/", data: {} };
  }
} catch (e) {
  route = { path: "/", data: {} };
}

renderRoute(route);

function renderRoute(currentRoute) {
  switch (currentRoute?.path) {
    case "/":
      clearScripts();
      renderHomeScreen(currentRoute?.data);
      break;
    case "/lobby":
      clearScripts();
      renderLobbyScreen(currentRoute?.data);
      break;
    case "/game":
      clearScripts();
      renderGameGround(currentRoute?.data);
      break;
    case "/gameOver":
      clearScripts();
      renderGameOverScreen(currentRoute?.data);
      break;
    default:
      const app = document.getElementById("app");
      app.innerHTML = `<h1>404 - Not Found</h1><p>The page you are looking for does not exist.</p>`;
  }
}

function navigateTo(path, data) {
  route = { path, data };

  if (path !== "/gameOver") {
    try {
      sessionStorage.removeItem("lastRoute");
      sessionStorage.removeItem("gameOverMessage");
      sessionStorage.removeItem("gameOverPlayers");

    } catch (e) {}
  }
  renderRoute(route);
}

async function makeRequest(url, method, body) {
  try {
    const BASE_URL = window.location.origin;
    let response = await fetch(`${BASE_URL}${url}`, {
      method: method,
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("API request failed:", error);

    return { success: false, error: error.message };
  }
}

export { navigateTo, socket, makeRequest };
