const assignRoles = (players) => {
  if (!Array.isArray(players) || players.length < 2) {
    throw new Error("Se requieren al menos 2 jugadores para asignar roles");
  }
  const shuffled = [...players].sort(() => 0.5 - Math.random());
  shuffled[0].role = "marco";
  shuffled[1].role = "polo-especial";
  for (let i = 2; i < shuffled.length; i++) {
    shuffled[i].role = "polo";
  }
  return shuffled;
}

module.exports = { assignRoles }


//porque se modificaron los helpers
