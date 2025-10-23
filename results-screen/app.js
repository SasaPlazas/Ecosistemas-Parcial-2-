import renderScreen1 from "./screens/screen1.js";
import renderScreen2 from "./screens/screen2.js";

const socket = io("/", { path: "/real-time" });

function clearScripts() {
  document.getElementById("app").innerHTML = "";
}

let route;
try {
  const storedPlayersRaw = sessionStorage.getItem("gameOverPlayers");
  const storedPlayers = storedPlayersRaw ? JSON.parse(storedPlayersRaw) : [];
  if (Array.isArray(storedPlayers) && storedPlayers.length > 0) {
    route = { path: "/screen2", data: { players: storedPlayers } };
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
      renderScreen1(currentRoute?.data);
      break;
    case "/screen2":
      clearScripts();
      renderScreen2(currentRoute?.data);
      break;
    default:
      const app = document.getElementById("app");
      app.innerHTML = `<h1>404 - Not Found</h1><p>The page you are looking for does not exist.</p>`;
  }
}

function navigateTo(path, data) {
  route = { path, data };
  // Limpiar estado de gameOver guardado si se sale del ranking final
  if (path !== "/screen2") {
    try {
      sessionStorage.removeItem("gameOverPlayers");
    } catch (e) {}
  }
  renderRoute(route);
}

// Local HTTP helper to avoid importing the game client into results
async function makeRequest(url, method, body) {
  try {
    const BASE_URL = window.location.origin;
    const response = await fetch(`${BASE_URL}${url}`, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!response.ok) {
      throw new Error(`HTTP error! Status: ${response.status}`);
    }
    return await response.json();
  } catch (error) {
    console.error("API request failed:", error);
    return { success: false, error: error.message };
  }
}

export { navigateTo, socket, makeRequest };
