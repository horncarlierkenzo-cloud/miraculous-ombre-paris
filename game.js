// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// MOTEUR 3D ET MULTIJOUEUR
// PARTIE 1/3
// ============================================

import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

import { createMultiplayerVisuals } from "./multiplayer-visuals.js";
import { getHeroById } from "./heroes.js";

// ============================================
// VARIABLES PRINCIPALES
// ============================================

let scene;
let camera;
let renderer;
let clock;

let player;
let playerBody;
let currentHero = "ladybug";

let gameStarted = false;
let animationFrame = null;

let multiplayerVisuals = null;
let multiplayerListenersRegistered = false;

let playerSpeed = 8;
let cameraDistance = 9;

const keysPressed = {};

const movement = {
    forward: false,
    backward: false,
    left: false,
    right: false
};

const worldObjects = [];

// ============================================
// COULEURS DES PERSONNAGES
// ============================================

const heroColors = {
    ladybug: 0xe52343,
    "chat-noir": 0x20232b,
    "rena-rouge": 0xc52c35,
    carapace: 0x168c65,
    "queen-bee": 0xf2c62d,
    vesperia: 0xf2c62d,
    ryuko: 0xd52e38,
    pegasus: 0x493c9c,
    bunnyx: 0x4c9ed9,
    "king-monkey": 0xe5a52c,
    "purple-tigress": 0x8246a8,
    pigella: 0xf0a5bd,
    minotaurox: 0x9b6247,
    caprikid: 0x8c4b35,
    "rooster-bold": 0xb83232,
    "miss-hound": 0x9a7849,
    polymouse: 0x9a55a5,
    argos: 0x315e9d,
    papillon: 0x7652b8,
    "papillon-ombre": 0x34204f
};

// ============================================
// INITIALISATION DU JEU
// ============================================

function initializeGame(hero = "ladybug") {

    const container = document.getElementById("game-screen");

    if (!container) {
        console.error("Conteneur game-screen introuvable.");
        return false;
    }

    // Arrêter une ancienne partie si nécessaire.
    stopGame();

    currentHero = typeof hero === "string"
        ? hero
        : hero?.id || "ladybug";

    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9cc9ef);
    scene.fog = new THREE.Fog(0x9cc9ef, 45, 180);

    camera = new THREE.PerspectiveCamera(
        65,
        container.clientWidth / Math.max(container.clientHeight, 1),
        0.1,
        1000
    );

    renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false
    });

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio || 1, 2)
    );

    renderer.setSize(
        container.clientWidth,
        container.clientHeight
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.domElement.id = "game-canvas";

    // Le canvas reste derrière les menus et le HUD.
    renderer.domElement.style.position = "absolute";
    renderer.domElement.style.inset = "0";
    renderer.domElement.style.width = "100%";
    renderer.domElement.style.height = "100%";
    renderer.domElement.style.zIndex = "0";

    container.style.position = "relative";
    container.style.overflow = "hidden";

    container.prepend(renderer.domElement);

    clock = new THREE.Clock();

    // Lumières.
    const ambientLight = new THREE.HemisphereLight(
        0xffffff,
        0x657080,
        2
    );

    scene.add(ambientLight);

    const sunlight = new THREE.DirectionalLight(
        0xffffff,
        2.5
    );

    sunlight.position.set(30, 50, 20);
    sunlight.castShadow = true;

    scene.add(sunlight);

    // Construction de Paris.
    createParisGround();
    createParis();

    // Création du personnage local.
    createPlayer();

    // Création des personnages distants.
    multiplayerVisuals = createMultiplayerVisuals(
        THREE,
        scene
    );

    // Contrôles et événements.
    setupKeyboardControls();
    setupTouchControls();
    setupMultiplayerEvents();

    window.addEventListener("resize", handleResize);

    gameStarted = true;

    // Demander les joueurs et les PNJ déjà présents.
    if (typeof window.requestMultiplayerGameState === "function") {
        window.requestMultiplayerGameState();
    }

    animate();

    console.log(
        "[JEU] Paris est prêt. Personnage :",
        currentHero
    );

    return true;
}

// ============================================
// SOL DE PARIS
// ============================================

function createParisGround() {

    const groundGeometry = new THREE.PlaneGeometry(
        500,
        500
    );

    const groundMaterial = new THREE.MeshStandardMaterial({
        color: 0x78a66b,
        roughness: 1
    });

    const ground = new THREE.Mesh(
        groundGeometry,
        groundMaterial
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.15;
    ground.receiveShadow = true;

    scene.add(ground);
    worldObjects.push(ground);

    // Routes principales.
    createRoad(0, 0, 500, 14);
    createRoad(0, 0, 14, 500);

    // Trottoirs.
    createSidewalk(0, 9, 500, 3);
    createSidewalk(0, -9, 500, 3);
    createSidewalk(9, 0, 3, 500);
    createSidewalk(-9, 0, 3, 500);
}

// ============================================
// CRÉER UNE ROUTE
// ============================================

function createRoad(x, z, width, depth) {

    const geometry = new THREE.BoxGeometry(
        width,
        0.12,
        depth
    );

    const material = new THREE.MeshStandardMaterial({
        color: 0x34383d,
        roughness: 1
    });

    const road = new THREE.Mesh(
        geometry,
        material
    );

    road.position.set(x, -0.04, z);
    road.receiveShadow = true;

    scene.add(road);
    worldObjects.push(road);
}

// ============================================
// CRÉER UN TROTTOIR
// ============================================

function createSidewalk(x, z, width, depth) {

    const geometry = new THREE.BoxGeometry(
        width,
        0.2,
        depth
    );

    const material = new THREE.MeshStandardMaterial({
        color: 0xb9b5ae,
        roughness: 1
    });

    const sidewalk = new THREE.Mesh(
        geometry,
        material
    );

    sidewalk.position.set(x, 0, z);
    sidewalk.receiveShadow = true;

    scene.add(sidewalk);
    worldObjects.push(sidewalk);
}

// ============================================
// FIN DE LA PARTIE 1/3
// ============================================// ============================================
// CONSTRUCTION DE PARIS
// PARTIE 2/3
// ============================================

// ============================================
// CRÉER PARIS
// ============================================

function createParis() {

    const buildingColors = [
        0xd9b99b,
        0xe7c9a5,
        0xc9a68b,
        0xf0d7b8,
        0xbba18c,
        0xe3c4a4
    ];

    for (let x = -100; x <= 100; x += 25) {

        for (let z = -100; z <= 100; z += 25) {

            if (Math.abs(x) < 15 || Math.abs(z) < 15) {
                continue;
            }

            const height = 12 + Math.random() * 22;

            const color = buildingColors[
                Math.floor(Math.random() * buildingColors.length)
            ];

            createBuilding(x, z, height, color);
        }
    }

    createEiffelTower();
    createPark(-45, -45);
}

// ============================================
// CRÉER UN IMMEUBLE
// ============================================

function createBuilding(x, z, height, color) {

    const width = 13;
    const depth = 13;

    const building = new THREE.Group();

    const bodyGeometry = new THREE.BoxGeometry(
        width,
        height,
        depth
    );

    const bodyMaterial = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.9
    });

    const body = new THREE.Mesh(
        bodyGeometry,
        bodyMaterial
    );

    body.position.y = height / 2;
    body.castShadow = true;
    body.receiveShadow = true;

    building.add(body);

    // Toit parisien.
    const roofGeometry = new THREE.BoxGeometry(
        width + 0.5,
        1,
        depth + 0.5
    );

    const roofMaterial = new THREE.MeshStandardMaterial({
        color: 0x45404a
    });

    const roof = new THREE.Mesh(
        roofGeometry,
        roofMaterial
    );

    roof.position.y = height + 0.5;
    building.add(roof);

    // Fenêtres.
    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x8bc4e8,
        emissive: 0x18364a,
        roughness: 0.3
    });

    for (let floor = 1; floor < height / 4; floor++) {

        for (let column = -1; column <= 1; column++) {

            const windowGeometry = new THREE.BoxGeometry(
                1.5,
                2,
                0.15
            );

            const frontWindow = new THREE.Mesh(
                windowGeometry,
                windowMaterial
            );

            frontWindow.position.set(
                column * 3.5,
                floor * 3.5,
                depth / 2 + 0.08
            );

            building.add(frontWindow);

            const sideWindow = new THREE.Mesh(
                windowGeometry,
                windowMaterial
            );

            sideWindow.rotation.y = Math.PI / 2;

            sideWindow.position.set(
                width / 2 + 0.08,
                floor * 3.5,
                column * 3.5
            );

            building.add(sideWindow);
        }
    }

    building.position.set(x, 0, z);

    scene.add(building);
    worldObjects.push(building);
}

// ============================================
// TOUR EIFFEL
// ============================================

function createEiffelTower() {

    const tower = new THREE.Group();

    const metalMaterial = new THREE.MeshStandardMaterial({
        color: 0x594b3d,
        metalness: 0.7,
        roughness: 0.4
    });

    const legPositions = [
        [-5, -5],
        [5, -5],
        [-5, 5],
        [5, 5]
    ];

    // Quatre grandes jambes inclinées.
    legPositions.forEach(([x, z]) => {

        const leg = new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.18,
                0.75,
                30,
                8
            ),
            metalMaterial
        );

        leg.position.set(x * 0.35, 15, z * 0.35);

        leg.rotation.z = -x * 0.045;
        leg.rotation.x = z * 0.045;

        leg.castShadow = true;

        tower.add(leg);
    });

    // Plateformes.
    const platforms = [
        { y: 9, size: 9 },
        { y: 18, size: 5 },
        { y: 29, size: 2 }
    ];

    platforms.forEach((platform) => {

        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(
                platform.size,
                0.5,
                platform.size
            ),
            metalMaterial
        );

        mesh.position.y = platform.y;

        tower.add(mesh);
    });

    // Antenne.
    const antenna = new THREE.Mesh(
        new THREE.CylinderGeometry(
            0.12,
            0.25,
            10,
            8
        ),
        metalMaterial
    );

    antenna.position.y = 34;

    tower.add(antenna);

    tower.position.set(0, 0, -55);

    scene.add(tower);
    worldObjects.push(tower);
}

// ============================================
// PARC PARISIEN
// ============================================

function createPark(x, z) {

    const park = new THREE.Group();

    const grass = new THREE.Mesh(
        new THREE.BoxGeometry(35, 0.15, 35),
        new THREE.MeshStandardMaterial({
            color: 0x4e9850
        })
    );

    grass.position.y = 0.05;
    park.add(grass);

    // Arbres décoratifs.
    for (let i = 0; i < 12; i++) {

        const tree = new THREE.Group();

        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.35, 0.5, 3, 8),
            new THREE.MeshStandardMaterial({
                color: 0x79502e
            })
        );

        trunk.position.y = 1.5;
        tree.add(trunk);

        const leaves = new THREE.Mesh(
            new THREE.SphereGeometry(2.2, 10, 10),
            new THREE.MeshStandardMaterial({
                color: 0x27843a
            })
        );

        leaves.position.y = 4;
        tree.add(leaves);

        tree.position.set(
            (Math.random() - 0.5) * 28,
            0,
            (Math.random() - 0.5) * 28
        );

        park.add(tree);
    }

    park.position.set(x, 0, z);

    scene.add(park);
    worldObjects.push(park);
}

// ============================================
// CRÉER LE PERSONNAGE DU JOUEUR
// ============================================

function createPlayer() {

    player = new THREE.Group();

    const color = heroColors[currentHero] || 0xe52343;

    const bodyMaterial = new THREE.MeshStandardMaterial({
        color,
        roughness: 0.55
    });

    const bodyGeometry = new THREE.CapsuleGeometry(
        0.65,
        1.2,
        4,
        8
    );

    playerBody = new THREE.Mesh(
        bodyGeometry,
        bodyMaterial
    );

    playerBody.position.y = 1.2;
    playerBody.castShadow = true;

    player.add(playerBody);

    // Tête.
    const head = new THREE.Mesh(
        new THREE.SphereGeometry(0.55, 20, 20),
        new THREE.MeshStandardMaterial({
            color: 0xf1c6a5
        })
    );

    head.position.y = 2.45;
    head.castShadow = true;

    player.add(head);

    // Cheveux stylisés.
    const hair = new THREE.Mesh(
        new THREE.SphereGeometry(0.57, 16, 12),
        new THREE.MeshStandardMaterial({
            color: 0x25212b
        })
    );

    hair.scale.set(1, 0.55, 1);
    hair.position.y = 2.8;

    player.add(hair);

    // Repère sous le personnage.
    const marker = new THREE.Mesh(
        new THREE.CircleGeometry(0.9, 24),
        new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.35
        })
    );

    marker.rotation.x = -Math.PI / 2;
    marker.position.y = 0.05;

    player.add(marker);

    player.position.set(0, 0, 0);

    scene.add(player);
}

// ============================================
// CHANGER DE HÉROS
// ============================================

function changeHero(heroId) {

    const hero = getHeroById(heroId);

    if (!hero || !playerBody) {
        console.warn("Héros introuvable :", heroId);
        return false;
    }

    currentHero = heroId;

    const color = heroColors[heroId] || 0xe52343;

    playerBody.material.color.setHex(color);

    console.log("[JEU] Personnage changé :", hero.name);

    return true;
}

// ============================================
// FIN DE LA PARTIE 2/3
// ============================================// ============================================
// CONTRÔLES, TRANSFORMATIONS ET MULTIJOUEUR
// PARTIE 3/3
// ============================================

// ============================================
// TRANSFORMATION DU HÉROS
// ============================================

let isTransformed = false;

function transformHero(heroId = currentHero) {

    if (!player || !gameStarted) return;

    if (heroId && heroColors[heroId]) {
        changeHero(heroId);
    }

    isTransformed = !isTransformed;

    if (isTransformed) {
        playTransformation();

        if (typeof window.transformMultiplayerPlayer === "function") {
            window.transformMultiplayerPlayer();
        }
    } else {
        if (typeof window.cancelMultiplayerTransformation === "function") {
            window.cancelMultiplayerTransformation();
        }
    }

    return isTransformed;
}

// ============================================
// ANIMATION DE TRANSFORMATION
// ============================================

function playTransformation() {

    if (!scene || !player) return;

    const sphere = new THREE.Mesh(
        new THREE.SphereGeometry(0.8, 24, 24),
        new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8
        })
    );

    sphere.position.copy(player.position);
    sphere.position.y += 1.5;

    scene.add(sphere);

    let scale = 0.8;
    let opacity = 0.8;

    function animateTransformation() {

        scale += 0.12;
        opacity -= 0.035;

        sphere.scale.setScalar(scale);
        sphere.material.opacity = Math.max(0, opacity);

        if (opacity <= 0 || !gameStarted) {
            scene.remove(sphere);
            sphere.geometry.dispose();
            sphere.material.dispose();
            return;
        }

        requestAnimationFrame(animateTransformation);
    }

    animateTransformation();
}

// ============================================
// COMMANDES CLAVIER
// ============================================

function setupKeyboardControls() {

    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
}

function handleKeyDown(event) {

    const key = event.key.toLowerCase();

    keysPressed[key] = true;

    if (
        ["arrowup", "arrowdown", "arrowleft", "arrowright", " "]
        .includes(key)
    ) {
        event.preventDefault();
    }
}

function handleKeyUp(event) {

    const key = event.key.toLowerCase();

    keysPressed[key] = false;
}

// ============================================
// COMMANDES TACTILES
// ============================================

function setupTouchControls() {

    const controls = {
        up: ["up", "move-up", "btn-up"],
        down: ["down", "move-down", "btn-down"],
        left: ["left", "move-left", "btn-left"],
        right: ["right", "move-right", "btn-right"]
    };

    Object.entries(controls).forEach(([direction, ids]) => {

        const element = ids
            .map(id => document.getElementById(id))
            .find(Boolean);

        if (!element) return;

        const start = (event) => {
            event.preventDefault();
            movement[
                direction === "up" ? "forward" :
                direction === "down" ? "backward" :
                direction
            ] = true;
        };

        const end = (event) => {
            event.preventDefault();
            movement[
                direction === "up" ? "forward" :
                direction === "down" ? "backward" :
                direction
            ] = false;
        };

        element.addEventListener("pointerdown", start);
        element.addEventListener("pointerup", end);
        element.addEventListener("pointercancel", end);
        element.addEventListener("pointerleave", end);
    });
}

// ============================================
// DÉPLACEMENT DU JOUEUR
// ============================================

function updatePlayerMovement(delta) {

    if (!player) return;

    let forward = 0;
    let sideways = 0;

    if (
        keysPressed["w"] ||
        keysPressed["arrowup"] ||
        movement.forward
    ) {
        forward += 1;
    }

    if (
        keysPressed["s"] ||
        keysPressed["arrowdown"] ||
        movement.backward
    ) {
        forward -= 1;
    }

    if (
        keysPressed["a"] ||
        keysPressed["arrowleft"] ||
        movement.left
    ) {
        sideways -= 1;
    }

    if (
        keysPressed["d"] ||
        keysPressed["arrowright"] ||
        movement.right
    ) {
        sideways += 1;
    }

    const direction = new THREE.Vector3(
        sideways,
        0,
        -forward
    );

    if (direction.lengthSq() > 0) {

        direction.normalize();

        player.position.addScaledVector(
            direction,
            playerSpeed * delta
        );

        player.rotation.y = Math.atan2(
            direction.x,
            direction.z
        );

        player.position.x = THREE.MathUtils.clamp(
            player.position.x,
            -240,
            240
        );

        player.position.z = THREE.MathUtils.clamp(
            player.position.z,
            -240,
            240
        );

        if (typeof window.sendPlayerPosition === "function") {
            window.sendPlayerPosition({
                x: player.position.x,
                y: player.position.y,
                z: player.position.z
            });
        }
    }
}

// ============================================
// CAMÉRA
// ============================================

function updateCamera() {

    if (!player || !camera) return;

    const targetPosition = new THREE.Vector3(
        player.position.x,
        player.position.y + 5,
        player.position.z + cameraDistance
    );

    camera.position.lerp(targetPosition, 0.08);

    camera.lookAt(
        player.position.x,
        player.position.y + 1.5,
        player.position.z
    );
}

// ============================================
// ÉVÉNEMENTS MULTIJOUEURS
// ============================================

function setupMultiplayerEvents() {

    if (multiplayerListenersRegistered) return;

    multiplayerListenersRegistered = true;

    window.addEventListener(
        "multiplayerPlayerJoined",
        (event) => {

            const remote = event.detail?.player;

            if (!remote || !multiplayerVisuals) return;

            multiplayerVisuals.addRemotePlayer(remote);
        }
    );

    window.addEventListener(
        "multiplayerPlayerLeft",
        (event) => {

            const id = event.detail?.id;

            if (!id || !multiplayerVisuals) return;

            multiplayerVisuals.removeRemotePlayer(id);
        }
    );

    window.addEventListener(
        "multiplayerPlayerMoved",
        (event) => {

            const data = event.detail;

            if (!data || !multiplayerVisuals) return;

            multiplayerVisuals.moveRemotePlayer(
                data.id,
                data.position
            );
        }
    );

    window.addEventListener(
        "multiplayerPlayerUpdated",
        (event) => {

            const remote = event.detail?.player;

            if (!remote || !multiplayerVisuals) return;

            multiplayerVisuals.updateRemotePlayerRole(
                remote.id,
                remote.role
            );
        }
    );

    window.addEventListener(
        "multiplayerGameState",
        (event) => {

            const data = event.detail;

            if (!data || !multiplayerVisuals) return;

            multiplayerVisuals.syncInitialPlayers(
                data.players || []
            );

            console.log(
                "[MULTIJOUEUR] Joueurs synchronisés."
            );
        }
    );

    window.addEventListener(
        "multiplayerPlayerTransformed",
        (event) => {

            const data = event.detail;

            if (!data || !multiplayerVisuals) return;

            multiplayerVisuals.setRemotePlayerTransformed(
                data.id,
                true
            );
        }
    );

    window.addEventListener(
        "multiplayerTransformationCancelled",
        (event) => {

            const data = event.detail;

            if (!data || !multiplayerVisuals) return;

            multiplayerVisuals.setRemotePlayerTransformed(
                data.id,
                false
            );
        }
    );

    window.addEventListener(
        "multiplayerPlayerLocationChanged",
        (event) => {
            console.log(
                "[MULTIJOUEUR] Changement de lieu :",
                event.detail
            );
        }
    );

    window.addEventListener(
        "multiplayerNPCAkumatized",
        (event) => {
            console.log("[AKUMA]", event.detail);
        }
    );

    window.addEventListener(
        "multiplayerNPCAmokized",
        (event) => {
            console.log("[AMOK]", event.detail);
        }
    );

    window.addEventListener(
        "multiplayerNPCControlled",
        (event) => {
            console.log("[PNJ CONTRÔLÉ]", event.detail);
        }
    );

    window.addEventListener(
        "multiplayerNPCReleased",
        (event) => {
            console.log("[PNJ LIBÉRÉ]", event.detail);
        }
    );

    window.addEventListener(
        "multiplayerNPCPurified",
        (event) => {
            console.log("[PNJ PURIFIÉ]", event.detail);
        }
    );
}

// ============================================
// BOUCLE 3D
// ============================================

function animate() {

    if (!gameStarted) return;

    animationFrame = requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    updatePlayerMovement(delta);
    updateCamera();

    if (multiplayerVisuals) {
        multiplayerVisuals.update(delta);
    }

    renderer.render(scene, camera);
}

// ============================================
// REDIMENSIONNEMENT
// ============================================

function handleResize() {

    if (!camera || !renderer) return;

    const container = document.getElementById("game-screen");

    if (!container) return;

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    renderer.setSize(width, height);
}

// ============================================
// VITESSE DU JOUEUR
// ============================================

function setPlayerSpeed(speed) {

    if (!Number.isFinite(speed)) return;

    playerSpeed = THREE.MathUtils.clamp(speed, 1, 25);
}

// ============================================
// TÉLÉPORTATION
// ============================================

function teleportPlayer(x, y = 0, z = 0) {

    if (!player) return;

    if (
        !Number.isFinite(x) ||
        !Number.isFinite(y) ||
        !Number.isFinite(z)
    ) {
        return;
    }

    player.position.set(x, y, z);

    if (typeof window.sendPlayerPosition === "function") {
        window.sendPlayerPosition({ x, y, z });
    }
}

// ============================================
// UTILISER UN POUVOIR
// ============================================

function useHeroPower() {

    if (!player || !scene) return;

    const effect = new THREE.Mesh(
        new THREE.SphereGeometry(1.2, 20, 20),
        new THREE.MeshBasicMaterial({
            color: heroColors[currentHero] || 0xffffff,
            transparent: true,
            opacity: 0.7
        })
    );

    effect.position.copy(player.position);
    effect.position.y += 1.5;

    scene.add(effect);

    let scale = 1;
    let opacity = 0.7;

    function animatePower() {

        scale += 0.08;
        opacity -= 0.025;

        effect.scale.setScalar(scale);
        effect.material.opacity = Math.max(0, opacity);

        if (opacity <= 0 || !gameStarted) {
            scene.remove(effect);
            effect.geometry.dispose();
            effect.material.dispose();
            return;
        }

        requestAnimationFrame(animatePower);
    }

    animatePower();
}

// ============================================
// CHANGER DE LIEU
// ============================================

function changeLocation(location) {

    if (!location) return;

    if (typeof window.sendPlayerLocation === "function") {
        window.sendPlayerLocation(location);
    }
}

// ============================================
// ARRÊTER LE JEU
// ============================================

function stopGame() {

    gameStarted = false;

    if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
        animationFrame = null;
    }

    window.removeEventListener("resize", handleResize);

    window.removeEventListener("keydown", handleKeyDown);
    window.removeEventListener("keyup", handleKeyUp);

    if (renderer) {

        const canvas = renderer.domElement;

        renderer.dispose();

        if (canvas.parentNode) {
            canvas.parentNode.removeChild(canvas);
        }

        renderer = null;
    }

    scene = null;
    camera = null;
    player = null;
    playerBody = null;

    multiplayerVisuals = null;

    Object.keys(keysPressed).forEach((key) => {
        delete keysPressed[key];
    });

    movement.forward = false;
    movement.backward = false;
    movement.left = false;
    movement.right = false;
}

// ============================================
// FONCTIONS ACCESSIBLES DEPUIS INDEX.HTML
// ============================================

window.initializeGame = initializeGame;
window.changeHero = changeHero;
window.transformHero = transformHero;
window.playTransformation = playTransformation;
window.useHeroPower = useHeroPower;
window.setPlayerSpeed = setPlayerSpeed;
window.teleportPlayer = teleportPlayer;
window.changeLocation = changeLocation;
window.stopGame = stopGame;

// ============================================
// FIN DE GAME.JS
// ============================================
