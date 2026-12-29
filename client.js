// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// CLIENT MULTIJOUEUR CORRIGE
// PARTIE 1/3
// ============================================

const SERVER_URL = "http://localhost:3000";

let socket = null;
let multiplayerConnected = false;

const multiplayerPlayers = new Map();
const multiplayerNPCs = new Map();

// ============================================
// CONNEXION AU SERVEUR
// ============================================

function connectMultiplayer(playerName) {

    if (typeof io !== "function") {
        console.error("Socket.IO n'est pas chargé.");
        return;
    }

    if (socket) {
        socket.disconnect();
    }

    socket = io(SERVER_URL);

    socket.on("connect", () => {

        multiplayerConnected = true;

        console.log("Connexion multijoueur réussie.");

        socket.emit("joinGame", {
            name: playerName
        });

    });

    socket.on("connect_error", (error) => {

        multiplayerConnected = false;

        console.error("Erreur de connexion :", error.message);

    });

    socket.on("disconnect", () => {

        multiplayerConnected = false;

        console.log("Déconnexion du serveur.");

    });

    // ========================================
    // RECEPTION DES DONNEES INITIALES
    // ========================================

    socket.on("joinSuccess", (data) => {

        multiplayerPlayers.clear();
        multiplayerNPCs.clear();

        data.players.forEach(player => {
            multiplayerPlayers.set(player.id, player);
        });

        data.npcs.forEach(npc => {
            multiplayerNPCs.set(npc.id, npc);
        });

        if (typeof window.onMultiplayerReady === "function") {
            window.onMultiplayerReady(data);
        }

        console.log("Partie multijoueur chargée.");

    });

    socket.on("joinError", (data) => {
        console.error(data.message);
    });

    // ========================================
    // JOUEURS CONNECTES
    // ========================================

    socket.on("playerJoined", (player) => {

        multiplayerPlayers.set(player.id, player);

        if (typeof window.onRemotePlayerJoined === "function") {
            window.onRemotePlayerJoined(player);
        }

    });

    socket.on("playerLeft", (data) => {

        multiplayerPlayers.delete(data.id);

        if (typeof window.onRemotePlayerLeft === "function") {
            window.onRemotePlayerLeft(data.id);
        }

    });

    socket.on("playerUpdated", (player) => {

        multiplayerPlayers.set(player.id, player);

        if (typeof window.onRemotePlayerUpdated === "function") {
            window.onRemotePlayerUpdated(player);
        }

    });

    // ========================================
    // POSITIONS DES JOUEURS
    // ========================================

    socket.on("playerMoved", (data) => {

        const player = multiplayerPlayers.get(data.id);

        if (!player) return;

        player.position = data.position;

        if (typeof window.onRemotePlayerMoved === "function") {
            window.onRemotePlayerMoved(data.id, data.position);
        }

    });

    socket.on("playerLocationChanged", (data) => {

        const player = multiplayerPlayers.get(data.id);

        if (!player) return;

        player.location = data.location;

        if (typeof window.onRemotePlayerLocationChanged === "function") {
            window.onRemotePlayerLocationChanged(data);
        }

    });

}// ============================================
// SELECTION DES PERSONNAGES
// PARTIE 2/3
// ============================================

function selectMultiplayerRole(roleId) {

    if (!socket || !multiplayerConnected) return;

    socket.emit("selectRole", { roleId });

}

socket.on("roleSelected", (data) => {

    console.log("Personnage sélectionné :", data.role);

    if (typeof window.onMultiplayerRoleSelected === "function") {
        window.onMultiplayerRoleSelected(data);
    }

});

socket.on("roleError", (data) => {

    console.warn(data.message);

    if (typeof window.onMultiplayerRoleError === "function") {
        window.onMultiplayerRoleError(data.message);
    }

});

// ============================================
// TRANSFORMATIONS DES HEROS
// ============================================

function transformMultiplayerPlayer() {

    if (!socket || !multiplayerConnected) return;

    socket.emit("transformPlayer");

}

function cancelMultiplayerTransformation() {

    if (!socket || !multiplayerConnected) return;

    socket.emit("cancelTransformation");

}

socket.on("playerTransformed", (data) => {

    const player = multiplayerPlayers.get(data.playerId);

    if (player) {
        player.transformed = data.transformed;
    }

    if (typeof window.onRemotePlayerTransformed === "function") {
        window.onRemotePlayerTransformed(data);
    }

});

// ============================================
// SYNCHRONISATION DES POSITIONS
// ============================================

function sendPlayerPosition(x, y, z) {

    if (!socket || !multiplayerConnected) return;

    socket.emit("movePlayer", {
        x: Number(x),
        y: Number(y),
        z: Number(z)
    });

}

function sendPlayerLocation(location) {

    if (!socket || !multiplayerConnected) return;

    socket.emit("changeLocation", { location });

}

// ============================================
// RECUPERATION DE L'ETAT DE LA PARTIE
// ============================================

function requestMultiplayerGameState() {

    if (!socket || !multiplayerConnected) return;

    socket.emit("requestGameState");

}

socket.on("gameState", (data) => {

    multiplayerPlayers.clear();
    multiplayerNPCs.clear();

    data.players.forEach(player => {
        multiplayerPlayers.set(player.id, player);
    });

    data.npcs.forEach(npc => {
        multiplayerNPCs.set(npc.id, npc);
    });

    if (typeof window.onMultiplayerGameState === "function") {
        window.onMultiplayerGameState(data);
    }

});// ============================================
// AKUMAS ET AMOKS
// PARTIE 3/3
// ============================================

// ============================================
// PAPILLON : AKUMATISATION
// ============================================

function akumatizeMultiplayerNPC(npcId, transformedName, power) {

    if (!socket || !multiplayerConnected) return;

    socket.emit("akumatizeNPC", {
        npcId,
        transformedName,
        power
    });

}

// ============================================
// PAPILLON OMBRE : TRANSMISSION D'UN AMOK
// ============================================

function giveMultiplayerAmok(npcId, transformedName, power) {

    if (!socket || !multiplayerConnected) return;

    socket.emit("giveAmok", {
        npcId,
        transformedName,
        power
    });

}

// ============================================
// RECEPTION DES TRANSFORMATIONS DE PNJ
// ============================================

socket.on("npcTransformed", (data) => {

    const npc = multiplayerNPCs.get(data.npcId);

    if (npc) {
        Object.assign(npc, data);
    }

    if (typeof window.onRemoteNPCTransformed === "function") {
        window.onRemoteNPCTransformed(data);
    }

});

// ============================================
// CONTROLE D'UN PNJ
// ============================================

function controlMultiplayerNPC(npcId) {

    if (!socket || !multiplayerConnected) return;

    socket.emit("controlNPC", { npcId });

}

socket.on("npcControlled", (data) => {

    const npc = multiplayerNPCs.get(data.npcId);

    if (npc) {
        npc.controlledBy = data.playerId;
    }

    if (typeof window.onRemoteNPCControlled === "function") {
        window.onRemoteNPCControlled(data);
    }

});

// ============================================
// LIBERATION DU CONTROLE D'UN PNJ
// ============================================

function releaseMultiplayerNPC(npcId) {

    if (!socket || !multiplayerConnected) return;

    socket.emit("releaseNPC", { npcId });

}

socket.on("npcReleased", (data) => {

    const npc = multiplayerNPCs.get(data.npcId);

    if (npc) {
        npc.controlledBy = null;
    }

    if (typeof window.onRemoteNPCReleased === "function") {
        window.onRemoteNPCReleased(data);
    }

});

// ============================================
// LIBERATION PAR LADYBUG
// ============================================

function purifyMultiplayerNPC(npcId) {

    if (!socket || !multiplayerConnected) return;

    socket.emit("purifyNPC", { npcId });

}

socket.on("npcPurified", (data) => {

    const npc = multiplayerNPCs.get(data.npcId);

    if (npc) {
        npc.status = "normal";
        npc.power = null;
        npc.transformedName = null;
        npc.controlledBy = null;
    }

    if (typeof window.onRemoteNPCPurified === "function") {
        window.onRemoteNPCPurified(data);
    }

});

// ============================================
// EXPORT DES FONCTIONS
// ============================================

window.connectMultiplayer = connectMultiplayer;
window.selectMultiplayerRole = selectMultiplayerRole;

window.transformMultiplayerPlayer = transformMultiplayerPlayer;
window.cancelMultiplayerTransformation = cancelMultiplayerTransformation;

window.sendPlayerPosition = sendPlayerPosition;
window.sendPlayerLocation = sendPlayerLocation;

window.requestMultiplayerGameState = requestMultiplayerGameState;

window.akumatizeMultiplayerNPC = akumatizeMultiplayerNPC;
window.giveMultiplayerAmok = giveMultiplayerAmok;

window.controlMultiplayerNPC = controlMultiplayerNPC;
window.releaseMultiplayerNPC = releaseMultiplayerNPC;
window.purifyMultiplayerNPC = purifyMultiplayerNPC;

window.getMultiplayerPlayers = () =>
    Array.from(multiplayerPlayers.values());

window.getMultiplayerNPCs = () =>
    Array.from(multiplayerNPCs.values());

console.log("Client multijoueur chargé.");
