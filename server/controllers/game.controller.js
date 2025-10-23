const playersDb = require("../db/players.db");
const {
  emitEvent,
  emitToSpecificClient,
} = require("../services/socket.service");

const joinGame = async (req, res) => {
  try {
    const { nickname, socketId } = req.body;
    // Upsert by nickname so returning players refresh their socket id
    playersDb.upsertPlayerByNickname(nickname, socketId);

    const gameData = playersDb.getGameData();
    emitEvent("userJoined", gameData);

    res.status(200).json({ success: true, players: gameData.players });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const startGame = async (req, res) => {
  try {
    const allPlayers = playersDb.getAllPlayers();
    if (allPlayers.length < 2) {
      return res.status(400).json({ error: "Se requieren al menos 2 jugadores para iniciar" });
    }

    const playersWithRoles = playersDb.assignPlayerRoles();

    playersWithRoles.forEach((player) => {
      emitToSpecificClient(player.id, "startGame", { role: player.role, points: player.points });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyMarco = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole([
      "polo",
      "polo-especial",
    ]);

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Marco!!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const notifyPolo = async (req, res) => {
  try {
    const { socketId } = req.body;

    const rolesToNotify = playersDb.findPlayersByRole("marco");

    rolesToNotify.forEach((player) => {
      emitToSpecificClient(player.id, "notification", {
        message: "Polo!!",
        userId: socketId,
      });
    });

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Restart next round WITHOUT resetting points
const restartGame = async (req, res) => {
  try {
    const allPlayers = playersDb.getAllPlayers();
    if (allPlayers.length < 2) {
      return res.status(400).json({ error: "Se requieren al menos 2 jugadores para reiniciar" });
    }

    // Reassign roles and notify each client to start the game
    const playersWithRoles = playersDb.assignPlayerRoles();
    playersWithRoles.forEach((player) => {
      emitToSpecificClient(player.id, "startGame", { role: player.role, points: player.points });
    });

    // Emit current scores to results page to reflect carry-over points
    emitEvent("roundOver", playersWithRoles);

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

// Reset points to zero and start a fresh game
const resetGame = async (req, res) => {
  try {
    const allPlayers = playersDb.getAllPlayers();
    if (allPlayers.length < 2) {
      return res.status(400).json({ error: "Se requieren al menos 2 jugadores para reiniciar" });
    }

    // Reset points to 0 for all players without removing them
    allPlayers.forEach((player) => {
      player.points = 0;
    });

    // Reassign roles and notify each client to start the game
    const playersWithRoles = playersDb.assignPlayerRoles();
    playersWithRoles.forEach((player) => {
      emitToSpecificClient(player.id, "startGame", { role: player.role, points: player.points });
    });

    // Emit updated scores to results page to reflect reset
    emitEvent("roundOver", playersWithRoles);

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}

const selectPolo = async (req, res) => {
  try {
    const { socketId, poloId } = req.body;

    const myUser = playersDb.findPlayerById(socketId);
    const poloSelected = playersDb.findPlayerById(poloId);
    const allPlayers = playersDb.getAllPlayers();

    let hasWinner = false;

    if (poloSelected.role === "polo-especial") {
      // Marco captura al polo-especial: +50 para Marco y -10 para el capturado
      myUser.points += 50;
      poloSelected.points -= 10;

      // ¿Alguien llegó a 100 o más?
      hasWinner = allPlayers.some((p) => Number(p.points) >= 100);

      // Si no hay ganador aún, mostramos mensaje de fin de ronda
      if (!hasWinner) {
        allPlayers.forEach((player) => {
          emitToSpecificClient(player.id, "notifyGameOver", {
            message: `El marco ${myUser.nickname} ha ganado, ${poloSelected.nickname} ha sido capturado`,
          });
        });
      }
    } else {
      // Marco se equivoca: -10 para Marco; polo-especial recibe +10
      myUser.points -= 10;
      const poloEspecial = playersDb.findPlayersByRole("polo-especial");
      poloEspecial.forEach((polo) => {
        polo.points += 10;
      });

      // ¿Alguien llegó a 100 o más?
      hasWinner = allPlayers.some((p) => Number(p.points) >= 100);

      // Si no hay ganador aún, mostramos mensaje de fin de ronda
      if (!hasWinner) {
        allPlayers.forEach((player) => {
          emitToSpecificClient(player.id, "notifyGameOver", {
            message: `El marco ${myUser.nickname} ha perdido`,
          });
        });
      }
    }

    // Si hay ganador, emitir evento de fin de juego
    if (hasWinner) {
      emitEvent("gameOver", allPlayers);
    }

    // Siempre emitimos la actualización de puntos para la pantalla de resultados
    emitEvent("roundOver", allPlayers);

    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  joinGame,
  startGame,
  restartGame,
  resetGame,
  notifyMarco,
  notifyPolo,
  selectPolo,
};
