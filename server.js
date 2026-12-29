// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// SERVEUR MULTIJOUEUR
// PARTIE 1/3
// ============================================

const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// ============================================
// CONFIGURATION
// ============================================

const PORT = process.env.PORT || 3000;

app.use(cors({
    origin: "*",
    methods: ["GET", "POST"]
}));

app.use(express.json());

const io = new Server(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// ============================================
// DONNÉES DU JEU
// ============================================

const players = new Map();
const npcs = new Map();

const availableRoles = [
    "ladybug",
    "chat-noir",
    "rena-rouge",
    "carapace",
    "queen-bee",
    "vesperia",
    "ryuko",
    "pegasus",
    "bunnyx",
    "king-monkey",
    "purple-tigress",
    "pigella",
    "minotaurox",
    "caprikid",
    "rooster-bold",
    "miss-hound",
    "polymouse",
    "argos",
    "papillon",
    "papillon-ombre"
];

const villainRoles = [
    "papillon",
    "papillon-ombre"
];

// ============================================
// PNJ DE PARIS
// ============================================

const initialNPCs = [
    {
        id: "marinette",
        name: "Marinette",
        status: "normal",
        canAkumatize: true,
        canReceiveAmok: true,
        powerName: null,
        controlledBy: null
    },
    {
        id: "adrien",
        name: "Adrien",
        status: "normal",
        canAkumatize: true,
        canReceiveAmok: true,
        powerName: null,
        controlledBy: null
    },
    {
        id: "alya",
        name: "Alya",
        status: "normal",
        canAkumatize: true,
        canReceiveAmok: true,
        powerName: null,
        controlledBy: null
    },
    {
        id: "nino",
        name: "Nino",
        status: "normal",
        canAkumatize: true,
        canReceiveAmok: true,
        powerName: null,
        controlledBy: null
    },
    {
        id: "sabrina",
        name: "Sabrina",
        status: "normal",
        canAkumatize: true,
        canReceiveAmok: true,
        powerName: null,
        controlledBy: null
    },
    {
        id: "rose",
        name: "Rose",
        status: "normal",
        canAkumatize: true,
        canReceiveAmok: true,
        powerName: null,
        controlledBy: null
    }
];

for (const npc of initialNPCs) {
    npcs.set(npc.id, { ...npc });
}

// ============================================
// FONCTIONS UTILITAIRES
// ============================================

function getPublicPlayer(player) {
    return {
        id: player.id,
        name: player.name,
        role: player.role,
        position: { ...player.position },
        location: player.location,
        transformed: player.transformed,
        controlledNPC: player.controlledNPC
    };
}

function getPublicNPC(npc) {
    return {
        id: npc.id,
        name: npc.name,
        status: npc.status,
        canAkumatize: npc.canAkumatize,
        canReceiveAmok: npc.canReceiveAmok,
        powerName: npc.powerName,
        controlledBy: npc.controlledBy
    };
}

function getGameState() {
    return {
        players: Array.from(players.values()).map(getPublicPlayer),
        npcs: Array.from(npcs.values()).map(getPublicNPC)
    };
}

function isValidPosition(position) {
    return (
        position &&
        Number.isFinite(position.x) &&
        Number.isFinite(position.y) &&
        Number.isFinite(position.z)
    );
}

function isValidText(value, maxLength = 30) {
    return (
        typeof value === "string" &&
        value.trim().length > 0 &&
        value.trim().length <= maxLength
    );
}

// ============================================
// ROUTES DU SERVEUR
// ============================================

app.get("/", (req, res) => {
    res.json({
        name: "Miraculous : L'Ombre de Paris",
        status: "online",
        players: players.size,
        npcs: npcs.size
    });
});

app.get("/status", (req, res) => {
    res.json({
        online: true,
        playersConnected: players.size,
        npcs: npcs.size,
        game: "Miraculous : L'Ombre de Paris"
    });
});

// ============================================
// FIN DE LA PARTIE 1/3
// ============================================

// La connexion des joueurs arrive dans la partie 2.// ============================================
// CONNEXION DES JOUEURS
// PARTIE 2/3
// ============================================

io.on("connection", (socket) => {

    console.log("Joueur connecté :", socket.id);

    // ========================================
    // REJOINDRE LE JEU
    // ========================================

    socket.on("joinGame", (data = {}) => {

        const playerName = data.name;

        if (!isValidText(playerName, 24)) {
            socket.emit("joinError", {
                message: "Nom de joueur invalide."
            });
            return;
        }

        if (players.has(socket.id)) {
            socket.emit("joinError", {
                message: "Tu es déjà connecté au jeu."
            });
            return;
        }

        const player = {
            id: socket.id,
            name: playerName.trim(),
            role: null,

            position: {
                x: 0,
                y: 0,
                z: 0
            },

            location: "paris",
            transformed: false,
            controlledNPC: null,
            lastMove: 0
        };

        players.set(socket.id, player);

        socket.emit("joinSuccess", {
            player: getPublicPlayer(player)
        });

        socket.broadcast.emit("playerJoined", {
            player: getPublicPlayer(player)
        });

        console.log(player.name, "a rejoint Paris.");
    });

    // ========================================
    // CHOISIR UN PERSONNAGE
    // ========================================

    socket.on("selectRole", (role) => {

        const player = players.get(socket.id);

        if (!player) {
            socket.emit("roleError", {
                message: "Joueur introuvable."
            });
            return;
        }

        if (typeof role !== "string" ||
            !availableRoles.includes(role)) {

            socket.emit("roleError", {
                message: "Ce personnage n'existe pas."
            });
            return;
        }

        const existingPlayer = Array.from(players.values())
            .find(p => p.id !== socket.id && p.role === role);

        if (existingPlayer) {
            socket.emit("roleError", {
                message: "Ce personnage est déjà choisi par un autre joueur."
            });
            return;
        }

        player.role = role;
        player.transformed = false;

        socket.emit("roleSelected", {
            role: player.role
        });

        io.emit("playerUpdated", {
            player: getPublicPlayer(player)
        });

        console.log(player.name, "incarne", role);
    });

    // ========================================
    // DÉPLACEMENT DU JOUEUR
    // ========================================

    socket.on("movePlayer", (data = {}) => {

        const player = players.get(socket.id);

        if (!player || !isValidPosition(data.position)) {
            return;
        }

        const now = Date.now();

        // Limitation de fréquence des déplacements.
        if (now - player.lastMove < 30) {
            return;
        }

        player.lastMove = now;

        player.position = {
            x: Math.max(-500, Math.min(500, data.position.x)),
            y: Math.max(-50, Math.min(100, data.position.y)),
            z: Math.max(-500, Math.min(500, data.position.z))
        };

        socket.broadcast.emit("playerMoved", {
            id: player.id,
            position: player.position
        });
    });

    // ========================================
    // CHANGER DE LIEU
    // ========================================

    socket.on("changeLocation", (location) => {

        const player = players.get(socket.id);

        if (!player || !isValidText(location, 40)) {
            return;
        }

        player.location = location.trim();

        io.emit("playerLocationChanged", {
            id: player.id,
            location: player.location
        });
    });

    // ========================================
    // DEMANDER L'ÉTAT DU JEU
    // ========================================

    socket.on("requestGameState", () => {

        if (!players.has(socket.id)) {
            return;
        }

        socket.emit("gameState", getGameState());
    });

    // ========================================
    // FIN DE LA PARTIE 2/3
    // ========================================

    // Les transformations et les PNJ arrivent
    // dans la dernière partie.// ============================================
// TRANSFORMATIONS ET POUVOIRS
// PARTIE 3/3
// ============================================

// ============================================
// TRANSFORMATION DU JOUEUR
// ============================================

    socket.on("transformPlayer", () => {

        const player = players.get(socket.id);

        if (!player || !player.role) return;

        player.transformed = true;

        io.emit("playerTransformed", {
            id: player.id,
            transformed: true
        });
    });

    socket.on("cancelTransformation", () => {

        const player = players.get(socket.id);

        if (!player) return;

        player.transformed = false;

        io.emit("playerTransformationCancelled", {
            id: player.id,
            transformed: false
        });
    });

// ============================================
// AKUMATISER UN PNJ
// ============================================

    socket.on("akumatizeNPC", (data = {}) => {

        const player = players.get(socket.id);

        if (!player || !villainRoles.includes(player.role)) {
            return;
        }

        const npc = npcs.get(data.npcId);

        if (!npc || !npc.canAkumatize || npc.status !== "normal") {
            return;
        }

        if (!isValidText(data.powerName, 40)) {
            return;
        }

        npc.status = "akumatized";
        npc.powerName = data.powerName.trim();

        io.emit("npcAkumatized", {
            id: npc.id,
            name: npc.name,
            powerName: npc.powerName,
            transformedBy: player.id
        });

        console.log(npc.name, "a été akumatisé.");
    });

// ============================================
// DONNER UN AMOK
// ============================================

    socket.on("giveAmok", (data = {}) => {

        const player = players.get(socket.id);

        if (!player || !villainRoles.includes(player.role)) {
            return;
        }

        const npc = npcs.get(data.npcId);

        if (!npc || !npc.canReceiveAmok || npc.status !== "normal") {
            return;
        }

        if (!isValidText(data.powerName, 40)) {
            return;
        }

        npc.status = "amokized";
        npc.powerName = data.powerName.trim();

        io.emit("npcAmokized", {
            id: npc.id,
            name: npc.name,
            powerName: npc.powerName,
            transformedBy: player.id
        });

        console.log(npc.name, "a reçu un Amok.");
    });

// ============================================
// CONTRÔLE D'UN PNJ
// ============================================

    socket.on("controlNPC", (data = {}) => {

        const player = players.get(socket.id);

        if (!player || player.controlledNPC) return;

        const npc = npcs.get(data.npcId);

        if (!npc || npc.status === "normal" || npc.controlledBy) {
            return;
        }

        // Cette première version réserve le PNJ au joueur.
        // Le système de consentement sera ajouté ensuite.
        npc.controlledBy = player.id;
        player.controlledNPC = npc.id;

        io.emit("npcControlled", {
            id: npc.id,
            controlledBy: player.id
        });
    });

// ============================================
// LIBÉRER UN PNJ
// ============================================

    socket.on("releaseNPC", (data = {}) => {

        const player = players.get(socket.id);

        if (!player) return;

        const npc = npcs.get(data.npcId);

        if (!npc || npc.controlledBy !== player.id) {
            return;
        }

        npc.controlledBy = null;
        player.controlledNPC = null;

        io.emit("npcReleased", {
            id: npc.id
        });
    });

// ============================================
// PURIFIER UN PNJ
// ============================================

    socket.on("purifyNPC", (data = {}) => {

        const player = players.get(socket.id);

        if (!player || !player.role) return;

        const npc = npcs.get(data.npcId);

        if (!npc || npc.status === "normal") return;

        const controllerId = npc.controlledBy;

        if (controllerId) {
            const controller = players.get(controllerId);

            if (controller) {
                controller.controlledNPC = null;
            }
        }

        npc.status = "normal";
        npc.powerName = null;
        npc.controlledBy = null;

        io.emit("npcPurified", {
            id: npc.id,
            name: npc.name
        });

        console.log(npc.name, "a été libéré.");
    });

// ============================================
// DÉCONNEXION
// ============================================

    socket.on("disconnect", () => {

        const player = players.get(socket.id);

        if (player) {

            if (player.controlledNPC) {
                const npc = npcs.get(player.controlledNPC);

                if (npc) {
                    npc.controlledBy = null;

                    io.emit("npcReleased", {
                        id: npc.id
                    });
                }
            }

            players.delete(socket.id);

            io.emit("playerLeft", {
                id: socket.id
            });

            console.log(player.name, "a quitté le jeu.");
        }
    });

});

// ============================================
// DÉMARRAGE DU SERVEUR
// ============================================

server.listen(PORT, () => {
    console.log("------------------------------------");
    console.log("MIRACULOUS : L'OMBRE DE PARIS");
    console.log("Serveur multijoueur démarré !");
    console.log(`Port : ${PORT}`);
    console.log("------------------------------------");
});

// ============================================
// FIN DE SERVER.JS
// ============================================
