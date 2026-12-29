// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// CLIENT MULTIJOUEUR
// PARTIE 1/3
// ============================================

// Adresse officielle du serveur Render
const SERVER_URL =
    "https://miraculous-ombre-paris.onrender.com";

// Connexion Socket.IO
let multiplayerSocket = null;
let currentPlayer = null;
let multiplayerConnected = false;
let multiplayerEventsRegistered = false;

// Événements du jeu
const multiplayerListeners = new Map();

// ============================================
// ÉVÉNEMENTS PERSONNALISÉS
// ============================================

function dispatchGameEvent(eventName, detail = {}) {
    window.dispatchEvent(
        new CustomEvent(eventName, { detail })
    );
}

function registerMultiplayerEvent(eventName, callback) {
    if (!multiplayerSocket) return;

    multiplayerSocket.on(eventName, callback);
}

// ============================================
// CONNEXION AU SERVEUR
// ============================================

function connectMultiplayer(playerName) {
    return new Promise((resolve, reject) => {
        if (typeof io !== "function") {
            reject(
                new Error("La bibliothèque Socket.IO n'est pas chargée.")
            );
            return;
        }

        if (!playerName || !playerName.trim()) {
            reject(
                new Error("Le nom du joueur est obligatoire.")
            );
            return;
        }

        // Fermer une ancienne connexion
        if (multiplayerSocket) {
            multiplayerSocket.removeAllListeners();
            multiplayerSocket.disconnect();
            multiplayerSocket = null;
        }

        multiplayerConnected = false;
        currentPlayer = null;

        let connectionResolved = false;

        multiplayerSocket = io(SERVER_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionAttempts: 5,
            reconnectionDelay: 1000,
            timeout: 15000
        });

        const socket = multiplayerSocket;

        // Connexion établie
        socket.on("connect", () => {
            console.log(
                "Connecté au serveur Miraculous :",
                socket.id
            );

            socket.emit("joinGame", {
                name: playerName.trim()
            });
        });

        // Joueur accepté par le serveur
        socket.on("joinSuccess", (data) => {
            currentPlayer = data.player || data;
            multiplayerConnected = true;

            console.log(
                "Joueur connecté :",
                currentPlayer
            );

            dispatchGameEvent("multiplayerConnected", {
                player: currentPlayer
            });

            if (!connectionResolved) {
                connectionResolved = true;
                resolve(currentPlayer);
            }
        });

        // Erreur lors de l'inscription
        socket.on("joinError", (error) => {
            console.error(
                "Erreur d'inscription :",
                error
            );

            dispatchGameEvent("multiplayerError", {
                error
            });

            if (!connectionResolved) {
                connectionResolved = true;
                reject(error);
            }
        });

        // Déconnexion
        socket.on("disconnect", (reason) => {
            multiplayerConnected = false;

            console.warn(
                "Connexion interrompue :",
                reason
            );

            dispatchGameEvent("multiplayerDisconnected", {
                reason
            });
        });

        // Erreur réseau
        socket.on("connect_error", (error) => {
            console.error(
                "Erreur de connexion au serveur :",
                error.message
            );

            dispatchGameEvent("multiplayerError", {
                error: error.message
            });

            if (!connectionResolved) {
                connectionResolved = true;
                reject(error);
            }
        });
    });
}

// ============================================
// INFORMATIONS DE CONNEXION
// ============================================

function isMultiplayerConnected() {
    return (
        multiplayerConnected &&
        multiplayerSocket &&
        multiplayerSocket.connected
    );
}

function getCurrentPlayer() {
    return currentPlayer;
}

function getMultiplayerSocket() {
    return multiplayerSocket;
}// ============================================
// GESTION DES RÔLES MULTIJOUEURS
// ============================================

function selectMultiplayerRole(roleId) {
    if (!isMultiplayerConnected()) {
        console.warn("Le serveur n'est pas connecté.");
        return false;
    }

    multiplayerSocket.emit("selectRole", {
        role: roleId
    });

    return true;
}

// ============================================
// DÉPLACEMENT DU JOUEUR
// ============================================

function sendPlayerPosition(position) {
    if (!isMultiplayerConnected()) return false;
    if (!position) return false;

    multiplayerSocket.emit("movePlayer", {
        position: {
            x: Number(position.x) || 0,
            y: Number(position.y) || 0,
            z: Number(position.z) || 0
        }
    });

    return true;
}

// ============================================
// CHANGEMENT DE LIEU
// ============================================

function sendPlayerLocation(location) {
    if (!isMultiplayerConnected()) return false;

    multiplayerSocket.emit("changeLocation", {
        location
    });

    return true;
}

// ============================================
// DEMANDER L'ÉTAT DU JEU
// ============================================

function requestMultiplayerGameState() {
    if (!isMultiplayerConnected()) return false;

    multiplayerSocket.emit("requestGameState");

    return true;
}

// ============================================
// RÉCEPTION DES JOUEURS
// ============================================

function registerRoleEvents() {
    if (!multiplayerSocket) return;

    multiplayerSocket.on("roleSelected", (data) => {
        const player = data.player || data;

        if (player.id === currentPlayer?.id) {
            currentPlayer = player;
        }

        dispatchGameEvent("multiplayerRoleSelected", {
            player
        });
    });
}

function registerPlayerEvents() {
    if (!multiplayerSocket) return;

    multiplayerSocket.on("playerJoined", (data) => {
        const player = data.player || data;

        dispatchGameEvent("multiplayerPlayerJoined", {
            player
        });
    });

    multiplayerSocket.on("playerLeft", (data) => {
        dispatchGameEvent("multiplayerPlayerLeft", data);
    });

    multiplayerSocket.on("playerUpdated", (data) => {
        const player = data.player || data;

        if (player.id === currentPlayer?.id) {
            currentPlayer = player;
        }

        dispatchGameEvent("multiplayerPlayerUpdated", {
            player
        });
    });

    multiplayerSocket.on("playerMoved", (data) => {
        dispatchGameEvent("multiplayerPlayerMoved", data);
    });

    multiplayerSocket.on("playerLocationChanged", (data) => {
        dispatchGameEvent(
            "multiplayerPlayerLocationChanged",
            data
        );
    });
}

// ============================================
// SYNCHRONISATION DE L'ÉTAT DU JEU
// ============================================

function registerGameStateEvents() {
    if (!multiplayerSocket) return;

    multiplayerSocket.on("gameState", (data) => {
        dispatchGameEvent("multiplayerGameState", data);
    });
}

// ============================================
// INITIALISATION DES ÉVÉNEMENTS
// ============================================

function initializeMultiplayerEvents() {
    if (!multiplayerSocket) return;

    if (multiplayerEventsRegistered) return;

    multiplayerEventsRegistered = true;

    registerRoleEvents();
    registerPlayerEvents();
    registerGameStateEvents();

    console.log(
        "Événements multijoueurs initialisés."
    );
}// ============================================
// TRANSFORMATIONS DES HÉROS
// ============================================

function transformMultiplayerPlayer(heroId) {
    if (!isMultiplayerConnected()) return false;

    multiplayerSocket.emit("transformPlayer", {
        heroId
    });

    return true;
}

function cancelMultiplayerTransformation() {
    if (!isMultiplayerConnected()) return false;

    multiplayerSocket.emit("cancelTransformation");

    return true;
}

// ============================================
// AKUMATISATION DES PNJ
// ============================================

function akumatizeMultiplayerNPC(npcId, villainName, power) {
    if (!isMultiplayerConnected()) return false;

    multiplayerSocket.emit("akumatizeNPC", {
        npcId,
        villainName,
        power
    });

    return true;
}

// ============================================
// TRANSMISSION D'UN AMOK
// ============================================

function giveMultiplayerAmok(npcId, villainName, power) {
    if (!isMultiplayerConnected()) return false;

    multiplayerSocket.emit("giveAmok", {
        npcId,
        villainName,
        power
    });

    return true;
}

// ============================================
// CONTRÔLE D'UN PNJ
// ============================================

function controlMultiplayerNPC(npcId) {
    if (!isMultiplayerConnected()) return false;

    multiplayerSocket.emit("controlNPC", {
        npcId
    });

    return true;
}

// ============================================
// LIBÉRATION D'UN PNJ
// ============================================

function releaseMultiplayerNPC(npcId) {
    if (!isMultiplayerConnected()) return false;

    multiplayerSocket.emit("releaseNPC", {
        npcId
    });

    return true;
}

// ============================================
// PURIFICATION D'UN PNJ
// ============================================

function purifyMultiplayerNPC(npcId) {
    if (!isMultiplayerConnected()) return false;

    multiplayerSocket.emit("purifyNPC", {
        npcId
    });

    return true;
}

// ============================================
// ÉVÉNEMENTS DES TRANSFORMATIONS ET PNJ
// ============================================

function registerTransformationEvents() {
    if (!multiplayerSocket) return;

    multiplayerSocket.on("playerTransformed", (data) => {
        dispatchGameEvent(
            "multiplayerPlayerTransformed",
            data
        );
    });

    multiplayerSocket.on("transformationCancelled", (data) => {
        dispatchGameEvent(
            "multiplayerTransformationCancelled",
            data
        );
    });
}

function registerNPCEvents() {
    if (!multiplayerSocket) return;

    const events = [
        "npcAkumatized",
        "npcAmokCreated",
        "npcControlled",
        "npcReleased",
        "npcPurified"
    ];

    events.forEach((eventName) => {
        multiplayerSocket.on(eventName, (data) => {
            dispatchGameEvent(
                "multiplayer" + eventName,
                data
            );
        });
    });
}

// ============================================
// DÉCONNEXION
// ============================================

function disconnectMultiplayer() {
    if (multiplayerSocket) {
        multiplayerSocket.removeAllListeners();
        multiplayerSocket.disconnect();
        multiplayerSocket = null;
    }

    multiplayerConnected = false;
    currentPlayer = null;
    multiplayerEventsRegistered = false;

    dispatchGameEvent("multiplayerDisconnected", {
        reason: "manual"
    });
}

// ============================================
// INITIALISATION AUTOMATIQUE
// DES ÉVÉNEMENTS À LA CONNEXION
// ============================================

const originalConnectMultiplayer = connectMultiplayer;

connectMultiplayer = function (playerName) {
    multiplayerEventsRegistered = false;

    const connectionPromise =
        originalConnectMultiplayer(playerName);

    initializeMultiplayerEvents();
    registerTransformationEvents();
    registerNPCEvents();

    return connectionPromise;
};

// ============================================
// FONCTIONS ACCESSIBLES DEPUIS LE JEU
// ============================================

window.connectMultiplayer = connectMultiplayer;
window.disconnectMultiplayer = disconnectMultiplayer;

window.isMultiplayerConnected = isMultiplayerConnected;
window.getCurrentPlayer = getCurrentPlayer;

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

console.log(
    "Client multijoueur Miraculous chargé."
);
