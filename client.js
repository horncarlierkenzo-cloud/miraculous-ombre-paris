// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// CLIENT MULTIJOUEUR
// Fichier : client.js
// Partie 1/3
// ============================================

// ============================================
// CONFIGURATION
// ============================================

const SERVER_URL =
  window.MIRACULOUS_SERVER_URL ||
  "http://localhost:3000";

let socket = null;

let connected = false;
let currentPlayer = null;

let currentRole = null;
let currentLocation = "paris";

let remotePlayers = new Map();
let gameNPCs = new Map();

let multiplayerReady = false;

// ============================================
// OUTILS
// ============================================

function emitIfConnected(eventName, data = {}) {

  if (!socket || !socket.connected) {
    console.warn(
      "Multijoueur indisponible :",
      eventName
    );
    return false;
  }

  socket.emit(eventName, data);
  return true;
}

function notifyMultiplayer(message) {

  console.log("[Multijoueur]", message);

  window.dispatchEvent(
    new CustomEvent("multiplayerNotification", {
      detail: { message }
    })
  );
}

// ============================================
// CONNEXION AU SERVEUR
// ============================================

function connectMultiplayer(playerName) {

  return new Promise((resolve, reject) => {

    if (typeof io !== "function") {
      reject(
        new Error("La bibliothèque Socket.IO est absente.")
      );
      return;
    }

    if (socket && socket.connected) {
      resolve(socket);
      return;
    }

    if (socket) {
      socket.removeAllListeners();
      socket.disconnect();
      socket = null;
    }

    const cleanName =
      String(playerName || "Joueur")
        .trim()
        .slice(0, 20);

    if (cleanName.length < 2) {
      reject(
        new Error("Le nom doit contenir au moins 2 caractères.")
      );
      return;
    }

    socket = io(SERVER_URL, {
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000
    });

    let settled = false;

    // ========================================
    // CONNEXION RÉUSSIE
    // ========================================

    socket.on("connect", () => {

      connected = true;

      console.log(
        "Connecté au serveur :",
        socket.id
      );

      socket.emit("joinGame", {
        name: cleanName
      });

      window.dispatchEvent(
        new CustomEvent("multiplayerConnected")
      );

    });

    // ========================================
    // JOUEUR ACCEPTÉ
    // ========================================

    socket.on("joinSuccess", data => {

      currentPlayer = data.player || null;

      multiplayerReady = true;

      settled = true;

      notifyMultiplayer(
        "Connexion au monde de Paris réussie."
      );

      resolve(socket);

      window.dispatchEvent(
        new CustomEvent("multiplayerJoinSuccess", {
          detail: data
        })
      );

    });

    // ========================================
    // ERREUR DE CONNEXION
    // ========================================

    socket.on("connect_error", error => {

      console.error(
        "Erreur multijoueur :",
        error.message
      );

      if (!settled) {
        settled = true;
        reject(error);
      }

    });

    // ========================================
    // DÉCONNEXION
    // ========================================

    socket.on("disconnect", reason => {

      connected = false;
      multiplayerReady = false;

      console.warn(
        "Déconnexion multijoueur :",
        reason
      );

      window.dispatchEvent(
        new CustomEvent("multiplayerDisconnected", {
          detail: { reason }
        })
      );

    });

    // ========================================
    // JOUEUR REFUSÉ
    // ========================================

    socket.on("joinError", data => {

      const message =
        data?.message || "Connexion refusée.";

      notifyMultiplayer(message);

      if (!settled) {
        settled = true;
        reject(new Error(message));
      }

    });

    // ========================================
    // FIN DE LA PARTIE 1
    // ========================================

  });
}

// ============================================
// ÉTAT DE LA CONNEXION
// ============================================

function isMultiplayerConnected() {
  return Boolean(
    socket &&
    socket.connected &&
    multiplayerReady
  );
}

function getCurrentPlayer() {
  return currentPlayer;
}

function getCurrentRole() {
  return currentRole;
}// ============================================
// SÉLECTION DU RÔLE MULTIJOUEUR
// ============================================

function selectMultiplayerRole(role) {

  if (!isMultiplayerConnected()) {
    notifyMultiplayer("Tu dois être connecté pour choisir un héros.");
    return false;
  }

  if (typeof role !== "string" || !role.trim()) {
    return false;
  }

  emitIfConnected("selectRole", {
    role
  });

  return true;
}

// ============================================
// RÉCEPTION DU RÔLE ACCEPTÉ
// ============================================

function registerRoleEvents() {

  if (!socket) return;

  socket.on("roleSelected", data => {

    currentRole = data.role;

    if (currentPlayer) {
      currentPlayer.role = data.role;
    }

    window.dispatchEvent(
      new CustomEvent("multiplayerRoleSelected", {
        detail: data
      })
    );

  });

  socket.on("roleError", data => {
    notifyMultiplayer(
      data?.message || "Ce rôle n'est pas disponible."
    );
  });

}

// ============================================
// DÉPLACEMENT DU JOUEUR
// ============================================

let lastPositionSent = 0;

function sendPlayerPosition(position) {

  if (!isMultiplayerConnected()) return;

  if (
    !position ||
    !Number.isFinite(position.x) ||
    !Number.isFinite(position.y) ||
    !Number.isFinite(position.z)
  ) {
    return;
  }

  const now = Date.now();

  // Limite les envois à environ 15 par seconde.
  if (now - lastPositionSent < 66) return;

  lastPositionSent = now;

  emitIfConnected("movePlayer", {
    position: {
      x: position.x,
      y: position.y,
      z: position.z
    }
  });

}

// ============================================
// CHANGER DE ZONE
// ============================================

function sendPlayerLocation(location) {

  if (!isMultiplayerConnected()) return;

  if (typeof location !== "string") return;

  currentLocation = location;

  emitIfConnected("changeLocation", {
    location
  });

}

// ============================================
// RÉCEPTION DES JOUEURS DISTANTS
// ============================================

function registerPlayerEvents() {

  if (!socket) return;

  socket.on("playerJoined", player => {

    if (!player?.id) return;

    remotePlayers.set(player.id, player);

    window.dispatchEvent(
      new CustomEvent("multiplayerPlayerJoined", {
        detail: player
      })
    );

  });

  socket.on("playerLeft", data => {

    if (!data?.id) return;

    remotePlayers.delete(data.id);

    window.dispatchEvent(
      new CustomEvent("multiplayerPlayerLeft", {
        detail: data
      })
    );

  });

  socket.on("playerMoved", data => {

    if (!data?.id || !data.position) return;

    const player = remotePlayers.get(data.id) || {
      id: data.id
    };

    player.position = data.position;

    remotePlayers.set(data.id, player);

    window.dispatchEvent(
      new CustomEvent("multiplayerPlayerMoved", {
        detail: data
      })
    );

  });

  socket.on("playerUpdated", player => {

    if (!player?.id) return;

    remotePlayers.set(player.id, player);

    window.dispatchEvent(
      new CustomEvent("multiplayerPlayerUpdated", {
        detail: player
      })
    );

  });

  socket.on("playerLocationChanged", data => {

    if (!data?.id) return;

    const player = remotePlayers.get(data.id) || {
      id: data.id
    };

    player.location = data.location;

    remotePlayers.set(data.id, player);

    window.dispatchEvent(
      new CustomEvent("multiplayerPlayerLocationChanged", {
        detail: data
      })
    );

  });

}

// ============================================
// DEMANDER L'ÉTAT DU MONDE
// ============================================

function requestMultiplayerGameState() {

  if (!isMultiplayerConnected()) return false;

  emitIfConnected("requestGameState");

  return true;
}

// ============================================
// RÉCEPTION DE L'ÉTAT DU MONDE
// ============================================

function registerGameStateEvents() {

  if (!socket) return;

  socket.on("gameState", state => {

    if (!state) return;

    remotePlayers.clear();
    gameNPCs.clear();

    if (Array.isArray(state.players)) {

      state.players.forEach(player => {

        if (!player?.id) return;

        if (player.id === socket.id) {
          currentPlayer = player;
          currentRole = player.role;
          return;
        }

        remotePlayers.set(player.id, player);

      });

    }

    if (Array.isArray(state.npcs)) {

      state.npcs.forEach(npc => {

        if (!npc?.id) return;

        gameNPCs.set(npc.id, npc);

      });

    }

    window.dispatchEvent(
      new CustomEvent("multiplayerGameState", {
        detail: state
      })
    );

  });

}

// ============================================
// ENREGISTRER LES ÉVÉNEMENTS
// ============================================

function registerMultiplayerEvents() {

  registerRoleEvents();
  registerPlayerEvents();
  registerGameStateEvents();

}// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// CLIENT MULTIJOUEUR
// Partie 3/3
// ============================================

// ============================================
// TRANSFORMATION DU HÉROS
// ============================================

function transformMultiplayerPlayer() {

  if (!isMultiplayerConnected()) return false;

  emitIfConnected("transformPlayer");

  return true;
}

function cancelMultiplayerTransformation() {

  if (!isMultiplayerConnected()) return false;

  emitIfConnected("cancelTransformation");

  return true;
}

// ============================================
// AKUMATISER UN PNJ
// ============================================

function akumatizeMultiplayerNPC(npcId, powerName) {

  if (!isMultiplayerConnected()) return false;

  if (currentRole !== "papillon" &&
      currentRole !== "papillon-ombre") {
    notifyMultiplayer(
      "Seuls Papillon et Papillon Ombre peuvent utiliser cette fonction."
    );
    return false;
  }

  if (typeof npcId !== "string" ||
      typeof powerName !== "string") {
    return false;
  }

  emitIfConnected("akumatizeNPC", {
    npcId,
    powerName
  });

  return true;
}

// ============================================
// TRANSMETTRE UN AMOK
// ============================================

function giveMultiplayerAmok(npcId, powerName) {

  if (!isMultiplayerConnected()) return false;

  if (currentRole !== "papillon" &&
      currentRole !== "papillon-ombre") {
    notifyMultiplayer(
      "Seuls Papillon et Papillon Ombre peuvent transmettre un Amok."
    );
    return false;
  }

  if (typeof npcId !== "string" ||
      typeof powerName !== "string") {
    return false;
  }

  emitIfConnected("giveAmok", {
    npcId,
    powerName
  });

  return true;
}

// ============================================
// PROPOSER LE CONTRÔLE D'UN PNJ
// ============================================

function controlMultiplayerNPC(npcId) {

  if (!isMultiplayerConnected()) return false;

  if (typeof npcId !== "string") return false;

  emitIfConnected("controlNPC", {
    npcId
  });

  return true;
}

// ============================================
// LIBÉRER UN PNJ
// ============================================

function releaseMultiplayerNPC(npcId) {

  if (!isMultiplayerConnected()) return false;

  emitIfConnected("releaseNPC", {
    npcId
  });

  return true;
}

// ============================================
// PURIFIER UN PNJ
// ============================================

function purifyMultiplayerNPC(npcId) {

  if (!isMultiplayerConnected()) return false;

  emitIfConnected("purifyNPC", {
    npcId
  });

  return true;
}

// ============================================
// ÉVÉNEMENTS DES TRANSFORMATIONS
// ============================================

function registerTransformationEvents() {

  if (!socket) return;

  socket.on("playerTransformed", data => {

    window.dispatchEvent(
      new CustomEvent("multiplayerPlayerTransformed", {
        detail: data
      })
    );

  });

  socket.on("playerTransformationCancelled", data => {

    window.dispatchEvent(
      new CustomEvent("multiplayerTransformationCancelled", {
        detail: data
      })
    );

  });

}

// ============================================
// ÉVÉNEMENTS DES PNJ
// ============================================

function registerNPCEvents() {

  if (!socket) return;

  socket.on("npcAkumatized", npc => {

    if (npc?.id) {
      gameNPCs.set(npc.id, npc);
    }

    window.dispatchEvent(
      new CustomEvent("multiplayerNPCAkumatized", {
        detail: npc
      })
    );

  });

  socket.on("npcAmokized", npc => {

    if (npc?.id) {
      gameNPCs.set(npc.id, npc);
    }

    window.dispatchEvent(
      new CustomEvent("multiplayerNPCAmokized", {
        detail: npc
      })
    );

  });

  socket.on("npcControlled", npc => {

    if (npc?.id) {
      gameNPCs.set(npc.id, npc);
    }

    window.dispatchEvent(
      new CustomEvent("multiplayerNPCControlled", {
        detail: npc
      })
    );

  });

  socket.on("npcReleased", npc => {

    if (npc?.id) {
      gameNPCs.set(npc.id, npc);
    }

    window.dispatchEvent(
      new CustomEvent("multiplayerNPCReleased", {
        detail: npc
      })
    );

  });

  socket.on("npcPurified", npc => {

    if (npc?.id) {
      gameNPCs.set(npc.id, npc);
    }

    window.dispatchEvent(
      new CustomEvent("multiplayerNPCPurified", {
        detail: npc
      })
    );

  });

}

// ============================================
// INITIALISATION DES ÉVÉNEMENTS
// ============================================

// Tous les événements sont enregistrés après
// la création de la connexion Socket.IO.

function initializeMultiplayerEvents() {

  if (!socket) return;

  registerMultiplayerEvents();
  registerTransformationEvents();
  registerNPCEvents();

}

// ============================================
// DÉCONNEXION VOLONTAIRE
// ============================================

function disconnectMultiplayer() {

  if (!socket) return;

  socket.disconnect();

  socket = null;
  connected = false;
  multiplayerReady = false;

  currentPlayer = null;
  currentRole = null;

  remotePlayers.clear();
  gameNPCs.clear();

}

// ============================================
// EXPORT DES FONCTIONS
// ============================================

window.connectMultiplayer = connectMultiplayer;
window.disconnectMultiplayer = disconnectMultiplayer;

window.isMultiplayerConnected = isMultiplayerConnected;
window.getCurrentPlayer = getCurrentPlayer;
window.getCurrentRole = getCurrentRole;

window.selectMultiplayerRole = selectMultiplayerRole;

window.sendPlayerPosition = sendPlayerPosition;
window.sendPlayerLocation = sendPlayerLocation;

window.requestMultiplayerGameState =
  requestMultiplayerGameState;

window.transformMultiplayerPlayer =
  transformMultiplayerPlayer;

window.cancelMultiplayerTransformation =
  cancelMultiplayerTransformation;

window.akumatizeMultiplayerNPC =
  akumatizeMultiplayerNPC;

window.giveMultiplayerAmok =
  giveMultiplayerAmok;

window.controlMultiplayerNPC =
  controlMultiplayerNPC;

window.releaseMultiplayerNPC =
  releaseMultiplayerNPC;

window.purifyMultiplayerNPC =
  purifyMultiplayerNPC;

// Initialisation automatique des événements
const originalConnectMultiplayer = connectMultiplayer;

window.connectMultiplayer = async function(playerName) {

  const result = await originalConnectMultiplayer(playerName);

  initializeMultiplayerEvents();

  return result;

};

console.log(
  "Client multijoueur Miraculous chargé."
);
