// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// CLIENT MULTIJOUEUR
// PARTIE 1/3
// ============================================

// ============================================
// CONFIGURATION
// ============================================

// Pour les tests locaux.
// Cette adresse devra être remplacée par l'adresse
// du serveur hébergé lorsque le jeu sera en ligne.

const SERVER_URL = "http://localhost:3000";

// ============================================
// VARIABLES MULTIJOUEUR
// ============================================

let multiplayerSocket = null;
let multiplayerConnected = false;
let multiplayerConnecting = false;

let currentPlayer = null;
let currentRole = null;

let remotePlayers = new Map();

let connectionPromise = null;

// ============================================
// ÉVÉNEMENTS DU JEU
// ============================================

function dispatchGameEvent(eventName, detail = {}) {
    window.dispatchEvent(
        new CustomEvent(eventName, {
            detail
        })
    );
}

// ============================================
// CONNEXION AU SERVEUR
// ============================================

function connectMultiplayer(playerName) {

    if (multiplayerConnected && multiplayerSocket) {
        return Promise.resolve(currentPlayer);
    }

    if (multiplayerConnecting && connectionPromise) {
        return connectionPromise;
    }

    if (typeof io !== "function") {
        return Promise.reject(
            new Error("Socket.IO n'est pas chargé.")
        );
    }

    if (
        typeof playerName !== "string" ||
        playerName.trim().length === 0
    ) {
        return Promise.reject(
            new Error("Entre un nom de joueur valide.")
        );
    }

    multiplayerConnecting = true;

    connectionPromise = new Promise((resolve, reject) => {

        multiplayerSocket = io(SERVER_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
            reconnectionAttempts: 10,
            reconnectionDelay: 1000,
            timeout: 10000
        });

        const socket = multiplayerSocket;

        // ====================================
        // CONNEXION RÉUSSIE
        // ====================================

        socket.on("connect", () => {

            console.log(
                "[MULTIJOUEUR] Connecté au serveur :",
                socket.id
            );

            socket.emit("joinGame", {
                name: playerName.trim()
            });
        });

        // ====================================
        // JOUEUR ACCEPTÉ
        // ====================================

        socket.on("joinSuccess", (data) => {

            currentPlayer = data.player || null;

            multiplayerConnected = true;
            multiplayerConnecting = false;

            console.log(
                "[MULTIJOUEUR] Bienvenue dans Paris !",
                currentPlayer
            );

            dispatchGameEvent("multiplayerConnected", {
                player: currentPlayer
            });

            resolve(currentPlayer);
        });

        // ====================================
        // ERREUR DE CONNEXION AU JEU
        // ====================================

        socket.on("joinError", (data) => {

            multiplayerConnecting = false;

            const error = new Error(
                data.message || "Impossible de rejoindre le jeu."
            );

            reject(error);
        });

        // ====================================
        // DÉCONNEXION
        // ====================================

        socket.on("disconnect", (reason) => {

            multiplayerConnected = false;

            console.log(
                "[MULTIJOUEUR] Déconnecté :",
                reason
            );

            dispatchGameEvent("multiplayerDisconnected", {
                reason
            });
        });

        // ====================================
        // ERREUR DE CONNEXION
        // ====================================

        socket.on("connect_error", (error) => {

            console.error(
                "[MULTIJOUEUR] Erreur :",
                error.message
            );

            multiplayerConnecting = false;

            dispatchGameEvent("multiplayerConnectionError", {
                message: error.message
            });

            reject(error);
        });

        // ====================================
        // NOUVEAU JOUEUR
        // ====================================

        socket.on("playerJoined", (data) => {

            const player = data.player;

            if (!player) return;

            remotePlayers.set(player.id, player);

            dispatchGameEvent("multiplayerPlayerJoined", {
                player
            });
        });

        // ====================================
        // JOUEUR PARTI
        // ====================================

        socket.on("playerLeft", (data) => {

            if (!data || !data.id) return;

            remotePlayers.delete(data.id);

            dispatchGameEvent("multiplayerPlayerLeft", {
                id: data.id
            });
        });

        // ====================================
        // JOUEUR MODIFIÉ
        // ====================================

        socket.on("playerUpdated", (data) => {

            const player = data.player;

            if (!player) return;

            if (player.id === socket.id) {
                currentPlayer = player;
                currentRole = player.role;
            } else {
                remotePlayers.set(player.id, player);
            }

            dispatchGameEvent("multiplayerPlayerUpdated", {
                player
            });
        });

        // ====================================
        // JOUEUR DÉPLACÉ
        // ====================================

        socket.on("playerMoved", (data) => {

            if (!data || !data.id || !data.position) {
                return;
            }

            const player = remotePlayers.get(data.id);

            if (player) {
                player.position = data.position;
            }

            dispatchGameEvent("multiplayerPlayerMoved", {
                id: data.id,
                position: data.position
            });
        });

        // ====================================
        // CHANGEMENT DE LIEU
        // ====================================

        socket.on("playerLocationChanged", (data) => {

            if (!data || !data.id) return;

            const player = remotePlayers.get(data.id);

            if (player) {
                player.location = data.location;
            }

            dispatchGameEvent("multiplayerPlayerLocationChanged", {
                id: data.id,
                location: data.location
            });
        });

    });

    return connectionPromise;
}

// ============================================
// FIN DE LA PARTIE 1/3
// ============================================

// Les rôles et les événements de synchronisation
// arrivent dans la partie 2.// ============================================
// SÉLECTION DU PERSONNAGE
// PARTIE 2/3
// ============================================

function selectMultiplayerRole(role) {

    if (!multiplayerSocket || !multiplayerConnected) {
        console.warn("[MULTIJOUEUR] Pas de connexion.");
        return false;
    }

    if (typeof role !== "string" || !role.trim()) {
        return false;
    }

    multiplayerSocket.emit("selectRole", role);

    return true;
}

// ============================================
// RÔLE ACCEPTÉ
// ============================================

function registerRoleEvents() {

    multiplayerSocket.on("roleSelected", (data) => {

        if (!data || !data.role) return;

        currentRole = data.role;

        if (currentPlayer) {
            currentPlayer.role = data.role;
        }

        console.log("[MULTIJOUEUR] Rôle choisi :", data.role);

        dispatchGameEvent("multiplayerRoleSelected", {
            role: data.role
        });
    });

    multiplayerSocket.on("roleError", (data) => {

        const message = data?.message || "Impossible de choisir ce rôle.";

        console.warn("[MULTIJOUEUR]", message);

        dispatchGameEvent("multiplayerRoleError", {
            message
        });
    });
}

// ============================================
// ENVOYER LA POSITION
// ============================================

function sendPlayerPosition(position) {

    if (!multiplayerSocket || !multiplayerConnected) {
        return;
    }

    if (
        !position ||
        !Number.isFinite(position.x) ||
        !Number.isFinite(position.y) ||
        !Number.isFinite(position.z)
    ) {
        return;
    }

    multiplayerSocket.emit("movePlayer", {
        position: {
            x: position.x,
            y: position.y,
            z: position.z
        }
    });
}

// ============================================
// CHANGER DE LIEU
// ============================================

function sendPlayerLocation(location) {

    if (!multiplayerSocket || !multiplayerConnected) {
        return;
    }

    multiplayerSocket.emit("changeLocation", location);
}

// ============================================
// DEMANDER L'ÉTAT DU JEU
// ============================================

function requestMultiplayerGameState() {

    if (!multiplayerSocket || !multiplayerConnected) {
        return;
    }

    multiplayerSocket.emit("requestGameState");
}

// ============================================
// RECEVOIR L'ÉTAT DU JEU
// ============================================

function registerGameStateEvents() {

    multiplayerSocket.on("gameState", (data) => {

        if (!data) return;

        const players = Array.isArray(data.players)
            ? data.players
            : [];

        const npcs = Array.isArray(data.npcs)
            ? data.npcs
            : [];

        remotePlayers.clear();

        players.forEach((player) => {

            if (!player || !player.id) return;

            if (player.id !== multiplayerSocket.id) {
                remotePlayers.set(player.id, player);
            }
        });

        console.log(
            "[MULTIJOUEUR] État du jeu synchronisé.",
            players.length,
            "joueurs et",
            npcs.length,
            "PNJ."
        );

        dispatchGameEvent("multiplayerGameState", {
            players,
            npcs
        });
    });
}

// ============================================
// INITIALISATION DES ÉVÉNEMENTS
// ============================================

function initializeMultiplayerEvents() {

    if (!multiplayerSocket) return;

    registerRoleEvents();
    registerGameStateEvents();
}

// ============================================
// FIN DE LA PARTIE 2/3
// ============================================

// Les transformations, Akumas, Amoks et PNJ
// arrivent dans la partie 3.// ============================================
// TRANSFORMATIONS ET PNJ
// PARTIE 3/3
// ============================================

// ============================================
// INITIALISATION DES ÉVÉNEMENTS
// ============================================

let multiplayerEventsRegistered = false;

const originalInitializeMultiplayerEvents =
    initializeMultiplayerEvents;

initializeMultiplayerEvents = function () {

    if (multiplayerEventsRegistered || !multiplayerSocket) {
        return;
    }

    multiplayerEventsRegistered = true;

    originalInitializeMultiplayerEvents();

    registerTransformationEvents();
    registerNPCEvents();
};

// Enregistrer les événements dès la connexion.
// Cela évite de manquer les premières mises à jour.

const originalConnectMultiplayer = connectMultiplayer;

connectMultiplayer = function (playerName) {

    const result = originalConnectMultiplayer(playerName);

    if (multiplayerSocket) {
        multiplayerSocket.once("connect", () => {
            initializeMultiplayerEvents();
        });
    }

    return result;
};

// ============================================
// TRANSFORMATION DU JOUEUR
// ============================================

function transformMultiplayerPlayer() {

    if (!multiplayerSocket || !multiplayerConnected) return;

    multiplayerSocket.emit("transformPlayer");
}

function cancelMultiplayerTransformation() {

    if (!multiplayerSocket || !multiplayerConnected) return;

    multiplayerSocket.emit("cancelTransformation");
}

// ============================================
// RÉCEPTION DES TRANSFORMATIONS
// ============================================

function registerTransformationEvents() {

    multiplayerSocket.on("playerTransformed", (data) => {

        if (!data || !data.id) return;

        dispatchGameEvent("multiplayerPlayerTransformed", data);
    });

    multiplayerSocket.on("playerTransformationCancelled", (data) => {

        if (!data || !data.id) return;

        dispatchGameEvent("multiplayerTransformationCancelled", data);
    });
}

// ============================================
// AKUMATISER UN PNJ
// ============================================

function akumatizeMultiplayerNPC(npcId, powerName) {

    if (!multiplayerSocket || !multiplayerConnected) return false;

    if (!npcId || !powerName) return false;

    multiplayerSocket.emit("akumatizeNPC", {
        npcId,
        powerName
    });

    return true;
}

// ============================================
// DONNER UN AMOK
// ============================================

function giveMultiplayerAmok(npcId, powerName) {

    if (!multiplayerSocket || !multiplayerConnected) return false;

    if (!npcId || !powerName) return false;

    multiplayerSocket.emit("giveAmok", {
        npcId,
        powerName
    });

    return true;
}

// ============================================
// CONTRÔLER UN PNJ
// ============================================

function controlMultiplayerNPC(npcId) {

    if (!multiplayerSocket || !multiplayerConnected) return false;

    if (!npcId) return false;

    multiplayerSocket.emit("controlNPC", {
        npcId
    });

    return true;
}

// ============================================
// LIBÉRER UN PNJ
// ============================================

function releaseMultiplayerNPC(npcId) {

    if (!multiplayerSocket || !multiplayerConnected) return false;

    if (!npcId) return false;

    multiplayerSocket.emit("releaseNPC", {
        npcId
    });

    return true;
}

// ============================================
// PURIFIER UN PNJ
// ============================================

function purifyMultiplayerNPC(npcId) {

    if (!multiplayerSocket || !multiplayerConnected) return false;

    if (!npcId) return false;

    multiplayerSocket.emit("purifyNPC", {
        npcId
    });

    return true;
}

// ============================================
// RÉCEPTION DES ÉVÉNEMENTS PNJ
// ============================================

function registerNPCEvents() {

    multiplayerSocket.on("npcAkumatized", (data) => {

        dispatchGameEvent("multiplayerNPCAkumatized", data);
    });

    multiplayerSocket.on("npcAmokized", (data) => {

        dispatchGameEvent("multiplayerNPCAmokized", data);
    });

    multiplayerSocket.on("npcControlled", (data) => {

        dispatchGameEvent("multiplayerNPCControlled", data);
    });

    multiplayerSocket.on("npcReleased", (data) => {

        dispatchGameEvent("multiplayerNPCReleased", data);
    });

    multiplayerSocket.on("npcPurified", (data) => {

        dispatchGameEvent("multiplayerNPCPurified", data);
    });
}

// ============================================
// DÉCONNEXION MANUELLE
// ============================================

function disconnectMultiplayer() {

    if (multiplayerSocket) {
        multiplayerSocket.disconnect();
    }

    multiplayerSocket = null;
    multiplayerConnected = false;
    multiplayerConnecting = false;

    currentPlayer = null;
    currentRole = null;

    remotePlayers.clear();

    connectionPromise = null;
    multiplayerEventsRegistered = false;

    console.log("[MULTIJOUEUR] Déconnexion effectuée.");
}

// ============================================
// FONCTIONS ACCESSIBLES DEPUIS LE JEU
// ============================================

window.connectMultiplayer = connectMultiplayer;
window.selectMultiplayerRole = selectMultiplayerRole;

window.sendPlayerPosition = sendPlayerPosition;
window.sendPlayerLocation = sendPlayerLocation;

window.requestMultiplayerGameState = requestMultiplayerGameState;

window.transformMultiplayerPlayer = transformMultiplayerPlayer;
window.cancelMultiplayerTransformation = cancelMultiplayerTransformation;

window.akumatizeMultiplayerNPC = akumatizeMultiplayerNPC;
window.giveMultiplayerAmok = giveMultiplayerAmok;

window.controlMultiplayerNPC = controlMultiplayerNPC;
window.releaseMultiplayerNPC = releaseMultiplayerNPC;
window.purifyMultiplayerNPC = purifyMultiplayerNPC;

window.disconnectMultiplayer = disconnectMultiplayer;

// ============================================
// FIN DE CLIENT.JS
// ============================================
