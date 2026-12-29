// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// SERVEUR MULTIJOUEUR
// FICHIER : server.js
// PARTIE 1/3
// ============================================

const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();
const server = http.createServer(app);

app.use(cors());
app.use(express.json());

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// ============================================
// CONFIGURATION DU SERVEUR
// ============================================

const PORT = process.env.PORT || 3000;

const GAME_CONFIG = {
    name: "Miraculous : L'Ombre de Paris",
    maxPlayers: 30,
    maxNameLength: 20,
    defaultLocation: "paris-centre"
};

// ============================================
// DONNÉES DES JOUEURS CONNECTÉS
// ============================================

const players = new Map();

// ============================================
// DONNÉES DES PERSONNAGES NON-JOUEURS
// ============================================

const npcs = new Map();

const initialNPCs = [
    {
        id: "marinette",
        name: "Marinette",
        location: "paris-centre",
        status: "normal",
        controlledBy: null
    },
    {
        id: "adrien",
        name: "Adrien",
        location: "paris-centre",
        status: "normal",
        controlledBy: null
    },
    {
        id: "alya",
        name: "Alya",
        location: "paris-centre",
        status: "normal",
        controlledBy: null
    },
    {
        id: "nino",
        name: "Nino",
        location: "paris-centre",
        status: "normal",
        controlledBy: null
    },
    {
        id: "sabrina",
        name: "Sabrina",
        location: "paris-centre",
        status: "normal",
        controlledBy: null
    },
    {
        id: "rose",
        name: "Rose",
        location: "paris-centre",
        status: "normal",
        controlledBy: null
    }
];

initialNPCs.forEach(npc => {
    npcs.set(npc.id, npc);
});

// ============================================
// FONCTIONS UTILITAIRES
// ============================================

function cleanPlayerName(name) {
    if (typeof name !== "string") {
        return "Joueur";
    }

    return name
        .trim()
        .replace(/[<>]/g, "")
        .slice(0, GAME_CONFIG.maxNameLength) || "Joueur";
}

function getPublicPlayer(player) {
    return {
        id: player.id,
        name: player.name,
        role: player.role,
        team: player.team,
        location: player.location,
        transformed: player.transformed
    };
}

function getPlayersList() {
    return Array.from(players.values()).map(getPublicPlayer);
}

function getNPCsList() {
    return Array.from(npcs.values());
}

// ============================================
// ROUTES HTTP
// ============================================

app.get("/", (req, res) => {
    res.json({
        game: GAME_CONFIG.name,
        status: "online",
        players: players.size
    });
});

app.get("/status", (req, res) => {
    res.json({
        online: true,
        players: players.size,
        maxPlayers: GAME_CONFIG.maxPlayers
    });
});// ============================================
// CONNEXION DES JOUEURS
// PARTIE 2/3
// ============================================

io.on("connection", (socket) => {

    console.log("Joueur connecté :", socket.id);

    // ========================================
    // REJOINDRE LA PARTIE
    // ========================================

    socket.on("joinGame", (data = {}) => {

        if (players.size >= GAME_CONFIG.maxPlayers) {
            socket.emit("joinError", {
                message: "La partie est complète."
            });
            return;
        }

        const player = {
            id: socket.id,
            name: cleanPlayerName(data.name),
            role: null,
            team: null,
            location: GAME_CONFIG.defaultLocation,
            transformed: false,
            connected: true
        };

        players.set(socket.id, player);

        socket.emit("joinSuccess", {
            player: getPublicPlayer(player),
            players: getPlayersList(),
            npcs: getNPCsList()
        });

        io.emit("playerJoined", getPublicPlayer(player));

        console.log(player.name, "a rejoint la partie.");
    });

    // ========================================
    // CHOISIR UN PERSONNAGE
    // ========================================

    socket.on("selectRole", (data = {}) => {

        const player = players.get(socket.id);

        if (!player) return;

        const availableRoles = {
            "ladybug": "hero",
            "chat-noir": "hero",
            "rena-rouge": "hero",
            "carapace": "hero",
            "queen-bee": "hero",
            "vesperia": "hero",
            "ryuko": "hero",
            "pegasus": "hero",
            "bunnyx": "hero",
            "king-monkey": "hero",
            "purple-tigress": "hero",
            "pigella": "hero",
            "minotaurox": "hero",
            "caprikid": "hero",
            "rooster-bold": "hero",
            "miss-hound": "hero",
            "polymouse": "hero",
            "argos": "hero",
            "papillon": "villain",
            "papillon-ombre": "villain"
        };

        const roleId = data.roleId;

        if (!availableRoles[roleId]) {
            socket.emit("roleError", {
                message: "Personnage indisponible."
            });
            return;
        }

        const alreadySelected = Array.from(players.values())
            .some(other =>
                other.id !== socket.id &&
                other.role === roleId
            );

        if (alreadySelected) {
            socket.emit("roleError", {
                message: "Ce personnage est déjà choisi."
            });
            return;
        }

        player.role = roleId;
        player.team = availableRoles[roleId];

        socket.emit("roleSelected", {
            role: player.role,
            team: player.team
        });

        io.emit("playerUpdated", getPublicPlayer(player));

    });

    // ========================================
    // DÉPLACEMENT DANS PARIS
    // ========================================

    socket.on("movePlayer", (data = {}) => {

        const player = players.get(socket.id);

        if (!player) return;

        if (
            typeof data.x !== "number" ||
            typeof data.y !== "number" ||
            typeof data.z !== "number"
        ) {
            return;
        }

        player.position = {
            x: Math.max(-1000, Math.min(1000, data.x)),
            y: Math.max(-100, Math.min(100, data.y)),
            z: Math.max(-1000, Math.min(1000, data.z))
        };

        io.emit("playerMoved", {
            id: player.id,
            position: player.position
        });

    });

    // ========================================
    // CHANGEMENT DE QUARTIER
    // ========================================

    socket.on("changeLocation", (data = {}) => {

        const player = players.get(socket.id);

        if (!player) return;

        if (typeof data.location !== "string") return;

        player.location = data.location.slice(0, 50);

        io.emit("playerLocationChanged", {
            id: player.id,
            location: player.location
        });

    });

});// ============================================
// TRANSFORMATIONS ET EVENEMENTS
// PARTIE 3/3
// ============================================

// ============================================
// TRANSFORMATION DES HEROS
// ============================================

io.on("connection", (socket) => {

    socket.on("transformPlayer", () => {

        const player = players.get(socket.id);

        if (!player || player.team !== "hero") return;

        player.transformed = true;

        io.emit("playerTransformed", {
            playerId: player.id,
            role: player.role,
            transformed: true
        });
    });

    socket.on("cancelTransformation", () => {

        const player = players.get(socket.id);

        if (!player || player.team !== "hero") return;

        player.transformed = false;

        io.emit("playerTransformed", {
            playerId: player.id,
            role: player.role,
            transformed: false
        });
    });

    // ========================================
    // AKUMATISATION D'UN PNJ
    // ========================================

    socket.on("akumatizeNPC", (data = {}) => {

        const player = players.get(socket.id);

        if (!player || player.role !== "papillon") return;

        const npc = npcs.get(data.npcId);

        if (!npc || npc.status !== "normal") return;

        npc.status = "akumatized";
        npc.power = String(data.power || "Pouvoir mystérieux").slice(0, 60);
        npc.transformedName = String(data.transformedName || "Akumatisé").slice(0, 30);

        io.emit("npcTransformed", {
            npcId: npc.id,
            status: npc.status,
            transformedName: npc.transformedName,
            power: npc.power
        });
    });

    // ========================================
    // TRANSMISSION D'UN AMOK
    // ========================================

    socket.on("giveAmok", (data = {}) => {

        const player = players.get(socket.id);

        if (!player || player.role !== "papillon-ombre") return;

        const npc = npcs.get(data.npcId);

        if (!npc || npc.status !== "normal") return;

        npc.status = "amok";
        npc.power = String(data.power || "Pouvoir mystérieux").slice(0, 60);
        npc.transformedName = String(data.transformedName || "Amok").slice(0, 30);

        io.emit("npcTransformed", {
            npcId: npc.id,
            status: npc.status,
            transformedName: npc.transformedName,
            power: npc.power
        });
    });

    // ========================================
    // UN JOUEUR PREND LE CONTROLE D'UN PNJ
    // ========================================

    socket.on("controlNPC", (data = {}) => {

        const player = players.get(socket.id);

        if (!player) return;

        const npc = npcs.get(data.npcId);

        if (!npc) return;

        if (npc.status === "normal") return;

        if (npc.controlledBy !== null) return;

        npc.controlledBy = socket.id;

        player.controllingNPC = npc.id;

        io.emit("npcControlled", {
            npcId: npc.id,
            playerId: socket.id,
            npcName: npc.name
        });
    });

    // ========================================
    // LIBERER UN PNJ
    // ========================================

    socket.on("releaseNPC", (data = {}) => {

        const player = players.get(socket.id);

        if (!player) return;

        const npc = npcs.get(data.npcId);

        if (!npc || npc.controlledBy !== socket.id) return;

        npc.controlledBy = null;
        player.controllingNPC = null;

        io.emit("npcReleased", {
            npcId: npc.id
        });
    });

    // ========================================
    // LIBERATION D'UN PERSONNAGE
    // ========================================

    socket.on("purifyNPC", (data = {}) => {

        const player = players.get(socket.id);

        if (!player || player.role !== "ladybug") return;

        const npc = npcs.get(data.npcId);

        if (!npc || npc.status === "normal") return;

        npc.status = "normal";
        npc.power = null;
        npc.transformedName = null;
        npc.controlledBy = null;

        io.emit("npcPurified", {
            npcId: npc.id
        });
    });

    // ========================================
    // ETAT GLOBAL DE LA PARTIE
    // ========================================

    socket.on("requestGameState", () => {

        socket.emit("gameState", {
            players: getPlayersList(),
            npcs: getNPCsList()
        });
    });

    // ========================================
    // DECONNEXION D'UN JOUEUR
    // ========================================

    socket.on("disconnect", () => {

        const player = players.get(socket.id);

        if (!player) return;

        for (const npc of npcs.values()) {
            if (npc.controlledBy === socket.id) {
                npc.controlledBy = null;
            }
        }

        players.delete(socket.id);

        io.emit("playerLeft", {
            id: socket.id
        });

        console.log(player.name, "a quitté la partie.");
    });

});

// ============================================
// DEMARRAGE DU SERVEUR
// ============================================

server.listen(PORT, () => {
    console.log("--------------------------------");
    console.log("MIRACULOUS : L'OMBRE DE PARIS");
    console.log("Serveur multijoueur démarré !");
    console.log("Port :", PORT);
    console.log("--------------------------------");
});
