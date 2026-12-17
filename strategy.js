"use strict";

// Signes reconnus par l'API.

const SIGNS = ["rock", "paper", "scissors"];

const wins = {
  rock: {
    loose: "paper",
    win: "scissors",
  },
  paper: {
    loose: "scissors",
    win: "rock",
  },
  scissors: {
    loose: "rock",
    win: "paper",
  },
};

// lastSign : dernier signe accepté depuis le lancement du bot, ou null.
// Retourne le signe à jouer pour la manche en cours.
function chooseSign(lastSign, lastBossSign) {
  let myNewSigns = SIGNS;
  let bossNewSigns = SIGNS;
  if (lastSign) {
    myNewSigns = SIGNS.filter((val) => val !== lastSign);
  }
  if (lastBossSign) {
    bossNewSigns = SIGNS.filter((val) => val !== lastBossSign);
  }
  // Initialiser goodSign avec un signe aléatoire pour éviter l'erreur au reset
  let goodSign = randomSignStart();

  let scores = myNewSigns.map((sign) => ({
    sign: sign,
    score: 0,
  }));

  if (lastSign && lastBossSign) {
    for (const mySign of myNewSigns) {
      if (wins[mySign].win === bossNewSigns[0]) {
        const sign = scores.find((sign) => sign.sign === mySign);
        sign.score = sign.score + 1;
      }
      if (wins[mySign].win === bossNewSigns[1]) {
        const sign = scores.find((sign) => sign.sign === mySign);
        sign.score = sign.score + 1;
      }
      if (wins[mySign].loose === bossNewSigns[0]) {
        const sign = scores.find((sign) => sign.sign === mySign);
        sign.score = sign.score - 1;
      }
      if (wins[mySign].loose === bossNewSigns[1]) {
        const sign = scores.find((sign) => sign.sign === mySign);
        sign.score = sign.score - 1;
      }
    }

    console.log("Scores de mes signes:", scores);

    if (scores[0].score > scores[1].score) {
      goodSign = scores[0].sign;
    } else if (scores[0].score < scores[1].score) {
      goodSign = scores[1].sign;
    }

    console.log(`My last sign: ${lastSign} / Boss last sign: ${lastBossSign}`);
  }

  console.log("Mon nouveau signe victorieux:", goodSign);

  return goodSign;
}

function randomSignStart() {
  return SIGNS[Math.floor(Math.random() * SIGNS.length)];
}

module.exports = { SIGNS, chooseSign };
