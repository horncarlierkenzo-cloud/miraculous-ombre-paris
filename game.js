// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// JEU 3D
// Fichier : game.js
// Partie 1/3
// ============================================

import * as THREE from
  "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

import { createMultiplayerVisuals } from "./multiplayer-visuals.js";

import { heroDatabase } from "./heroes.js";

// ============================================
// VARIABLES PRINCIPALES
// ============================================

let scene;
let camera;
let renderer;
let clock;

let player;
let playerBody;
let playerHead;

let multiplayerVisuals = null;

let currentHero = null;
let currentHeroId = "ladybug";

let gameStarted = false;
let isTransformed = false;

let movement = {
  forward: false,
  backward: false,
  left: false,
  right: false
};

let playerSpeed = 5;
let cameraDistance = 7;

const worldObjects = [];
const keysPressed = {};

// ============================================
// COULEURS DES HÉROS
// ============================================

const heroColors = {
  ladybug: 0xe52b43,
  "chat-noir": 0x222222,
  "rena-rouge": 0xed762d,
  carapace: 0x258c48,
  "queen-bee": 0xf2c52b,
  vesperia: 0xf5d12e,
  ryuko: 0xc62828,
  pegasus: 0x4b55bd,
  bunnyx: 0x55b9e8,
  "king-monkey": 0xe7bb25,
  "purple-tigress": 0x9b43a8,
  pigella: 0xed83bb,
  minotaurox: 0xa77a4b,
  caprikid: 0xe5a0ca,
  "rooster-bold": 0xd49a36,
  "miss-hound": 0xa66b42,
  polymouse: 0xd7a3d8,
  argos: 0x344d85,
  papillon: 0x54246f,
  "papillon-ombre": 0x171326
};

// ============================================
// INITIALISATION DU JEU
// ============================================

function initializeGame(hero) {

  const gameContainer =
    document.getElementById("game-screen") ||
    document.body;

  if (renderer) {
    renderer.dispose();

    if (renderer.domElement.parentElement) {
      renderer.domElement.parentElement.removeChild(
        renderer.domElement
      );
    }
  }

  currentHero = hero || {
    id: "ladybug",
    name: "Ladybug"
  };

  currentHeroId =
    currentHero.id || "ladybug";

  scene = new THREE.Scene();

  scene.background =
    new THREE.Color(0x9bc8e8);

  scene.fog = new THREE.Fog(
    0x9bc8e8,
    35,
    180
  );

  clock = new THREE.Clock();

  // ========================================
  // CAMÉRA
  // ========================================

  camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
  );

  camera.position.set(
    0,
    5,
    cameraDistance
  );

  // ========================================
  // RENDU 3D
  // ========================================

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio || 1, 2)
  );

  renderer.setSize(
    gameContainer.clientWidth || window.innerWidth,
    gameContainer.clientHeight || window.innerHeight
  );

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;

  renderer.outputColorSpace =
    THREE.SRGBColorSpace;

  renderer.domElement.id = "game-canvas";

  renderer.domElement.style.width = "100%";
  renderer.domElement.style.height = "100%";
  renderer.domElement.style.display = "block";

  gameContainer.appendChild(renderer.domElement);

  // ========================================
  // LUMIÈRES
  // ========================================

  const ambientLight = new THREE.AmbientLight(
    0xffffff,
    1.5
  );

  scene.add(ambientLight);

  const sun = new THREE.DirectionalLight(
    0xffffff,
    2
  );

  sun.position.set(30, 50, 20);
  sun.castShadow = true;

  sun.shadow.mapSize.width = 2048;
  sun.shadow.mapSize.height = 2048;

  scene.add(sun);

  // ========================================
  // SOL DE PARIS
  // ========================================

  createParisGround();

  // ========================================
  // DÉCOR DE PARIS
  // ========================================

  createParis();

  // ========================================
  // CRÉATION DU JOUEUR
  // ========================================

  createPlayer(currentHeroId);

  // ========================================
  // SYSTÈME MULTIJOUEUR VISUEL
  // ========================================

  multiplayerVisuals =
    createMultiplayerVisuals(THREE, scene);

  // ========================================
  // ÉVÉNEMENTS
  // ========================================

  setupKeyboardControls();
  setupTouchControls();
  setupWindowEvents();

  window.addEventListener(
    "resize",
    handleResize
  );

  gameStarted = true;

  animate();

  console.log(
    "Miraculous : L'Ombre de Paris - Jeu 3D initialisé."
  );

  return true;
}

// ============================================
// SOL DE PARIS
// ============================================

function createParisGround() {

  const groundGeometry =
    new THREE.PlaneGeometry(300, 300);

  const groundMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x777777,
      roughness: 1
    });

  const ground = new THREE.Mesh(
    groundGeometry,
    groundMaterial
  );

  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.05;
  ground.receiveShadow = true;

  scene.add(ground);

  // Routes principales
  createRoad(0, 0, 300, 12);
  createRoad(0, 0, 12, 300);

  // Trottoirs
  createSidewalk(0, 9, 300, 3);
  createSidewalk(0, -9, 300, 3);
  createSidewalk(9, 0, 3, 300);
  createSidewalk(-9, 0, 3, 300);
}

// ============================================
// CRÉER UNE ROUTE
// ============================================

function createRoad(x, z, width, depth) {

  const geometry =
    new THREE.PlaneGeometry(width, depth);

  const material =
    new THREE.MeshStandardMaterial({
      color: 0x33363c,
      roughness: 1
    });

  const road = new THREE.Mesh(
    geometry,
    material
  );

  road.rotation.x = -Math.PI / 2;
  road.position.set(x, 0, z);
  road.receiveShadow = true;

  scene.add(road);
}

// ============================================
// CRÉER UN TROTTOIR
// ============================================

function createSidewalk(x, z, width, depth) {

  const geometry =
    new THREE.BoxGeometry(width, 0.2, depth);

  const material =
    new THREE.MeshStandardMaterial({
      color: 0xb9b9b9
    });

  const sidewalk = new THREE.Mesh(
    geometry,
    material
  );

  sidewalk.position.set(x, 0.05, z);
  sidewalk.receiveShadow = true;

  scene.add(sidewalk);
}

// ============================================
// CRÉER UN BÂTIMENT
// ============================================

function createBuilding(x, z, width, height, depth) {

  const building = new THREE.Group();

  const colors = [
    0xd7b99b,
    0xc7a68b,
    0xe0c7a8,
    0xbca28c,
    0xd9c1a5
  ];

  const color =
    colors[
      Math.floor(Math.random() * colors.length)
    ];

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(
      width,
      height,
      depth
    ),
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.9
    })
  );

  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;

  building.add(body);

  // Fenêtres
  const windowMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x8bc4e8,
      metalness: 0.15,
      roughness: 0.35
    });

  const columns = Math.max(
    1,
    Math.floor(width / 2.5)
  );

  const rows = Math.max(
    1,
    Math.floor(height / 3)
  );

  for (let row = 0; row < rows; row++) {

    for (let column = 0; column < columns; column++) {

      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.8, 1.1, 0.08),
        windowMaterial
      );

      windowMesh.position.set(
        -width / 2 +
          (column + 0.5) * (width / columns),

        1.8 + row * 2.5,

        depth / 2 + 0.05
      );

      building.add(windowMesh);
    }
  }

  // Toit
  const roof = new THREE.Mesh(
    new THREE.ConeGeometry(
      Math.max(width, depth) * 0.7,
      1.5,
      4
    ),
    new THREE.MeshStandardMaterial({
      color: 0x56515a
    })
  );

  roof.rotation.y = Math.PI / 4;
  roof.position.y = height + 0.6;

  building.add(roof);

  building.position.set(x, 0, z);

  scene.add(building);
  worldObjects.push(building);

  return building;
}

// ============================================
// FIN DE LA PARTIE 1/3
// ============================================// ============================================
// CRÉATION DE PARIS
// ============================================

function createParis() {

  // Quartiers de bâtiments autour des routes
  for (let x = -120; x <= 120; x += 25) {

    for (let z = -120; z <= 120; z += 25) {

      if (Math.abs(x) < 15 || Math.abs(z) < 15) {
        continue;
      }

      const width = 10 + Math.random() * 5;
      const depth = 10 + Math.random() * 5;
      const height = 12 + Math.random() * 25;

      createBuilding(
        x + (Math.random() - 0.5) * 5,
        z + (Math.random() - 0.5) * 5,
        width,
        height,
        depth
      );
    }
  }

  createEiffelTower();

  createPark(-55, 55);
  createPark(65, -65);
}

// ============================================
// TOUR EIFFEL
// ============================================

function createEiffelTower() {

  const tower = new THREE.Group();

  const metalMaterial =
    new THREE.MeshStandardMaterial({
      color: 0x55443b,
      metalness: 0.65,
      roughness: 0.45
    });

  // Quatre pieds inclinés
  const footPositions = [
    [-5, -5],
    [5, -5],
    [-5, 5],
    [5, 5]
  ];

  footPositions.forEach(([x, z]) => {

    const foot = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.18,
        0.8,
        24,
        8
      ),
      metalMaterial
    );

    foot.position.set(
      x * 0.45,
      12,
      z * 0.45
    );

    foot.rotation.z = -x * 0.035;
    foot.rotation.x = z * 0.035;

    tower.add(foot);
  });

  // Étages de la tour
  const levels = [
    { y: 8, radius: 5.5 },
    { y: 15, radius: 3.5 },
    { y: 22, radius: 1.8 }
  ];

  levels.forEach(level => {

    const platform = new THREE.Mesh(
      new THREE.CylinderGeometry(
        level.radius,
        level.radius,
        0.5,
        12
      ),
      metalMaterial
    );

    platform.position.y = level.y;

    tower.add(platform);
  });

  // Sommet
  const top = new THREE.Mesh(
    new THREE.ConeGeometry(1, 8, 8),
    metalMaterial
  );

  top.position.y = 28;

  tower.add(top);

  tower.position.set(45, 0, 45);

  scene.add(tower);

  worldObjects.push(tower);
}

// ============================================
// PARCS
// ============================================

function createPark(x, z) {

  const park = new THREE.Mesh(
    new THREE.BoxGeometry(28, 0.15, 28),
    new THREE.MeshStandardMaterial({
      color: 0x4b8c48
    })
  );

  park.position.set(x, 0.02, z);

  scene.add(park);

  // Arbres
  for (let i = 0; i < 12; i++) {

    const tree = new THREE.Group();

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(
        0.2,
        0.3,
        2,
        8
      ),
      new THREE.MeshStandardMaterial({
        color: 0x75452a
      })
    );

    trunk.position.y = 1;

    const leaves = new THREE.Mesh(
      new THREE.SphereGeometry(1.4, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0x267c3b
      })
    );

    leaves.position.y = 2.5;

    tree.add(trunk, leaves);

    tree.position.set(
      x + (Math.random() - 0.5) * 22,
      0,
      z + (Math.random() - 0.5) * 22
    );

    scene.add(tree);
  }
}

// ============================================
// CRÉATION DU JOUEUR
// ============================================

function createPlayer(heroId) {

  player = new THREE.Group();

  const color =
    heroColors[heroId] || 0xe52b43;

  const bodyMaterial =
    new THREE.MeshStandardMaterial({
      color,
      roughness: 0.6
    });

  // Corps
  playerBody = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.35, 0.7, 4, 8),
    bodyMaterial
  );

  playerBody.position.y = 0.85;
  playerBody.castShadow = true;

  player.add(playerBody);

  // Tête
  playerHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 16, 16),
    new THREE.MeshStandardMaterial({
      color: 0xffd2b0
    })
  );

  playerHead.position.y = 1.55;

  player.add(playerHead);

  // Yeux
  const eyeMaterial =
    new THREE.MeshBasicMaterial({
      color: 0x111111
    });

  [-0.1, 0.1].forEach(x => {

    const eye = new THREE.Mesh(
      new THREE.SphereGeometry(0.035, 8, 8),
      eyeMaterial
    );

    eye.position.set(
      x,
      1.58,
      0.25
    );

    player.add(eye);
  });

  // Point lumineux au-dessus du héros
  const marker = new THREE.Mesh(
    new THREE.SphereGeometry(0.08, 12, 12),
    new THREE.MeshBasicMaterial({
      color: 0xffffff
    })
  );

  marker.position.y = 2.05;

  player.add(marker);

  player.position.set(0, 0, 0);

  scene.add(player);
}

// ============================================
// CHANGER DE HÉROS
// ============================================

function changeHero(heroId) {

  if (!player) return;

  if (!heroColors[heroId]) {
    console.warn("Héros inconnu :", heroId);
    return;
  }

  currentHeroId = heroId;

  currentHero =
    heroDatabase.find(hero => hero.id === heroId) ||
    { id: heroId, name: heroId };

  playerBody.material.color.setHex(
    heroColors[heroId]
  );

  window.dispatchEvent(
    new CustomEvent("heroChanged", {
      detail: {
        heroId,
        hero: currentHero
      }
    })
  );
}

// ============================================
// TRANSFORMATION DU HÉROS
// ============================================

function transformHero(heroId) {

  if (heroId) {
    changeHero(heroId);
  }

  if (!player) return;

  isTransformed = !isTransformed;

  const scale = isTransformed ? 1.08 : 1;

  player.scale.set(
    scale,
    scale,
    scale
  );

  playTransformation();

  if (window.isMultiplayerConnected?.()) {
    if (isTransformed) {
      window.transformMultiplayerPlayer?.();
    } else {
      window.cancelMultiplayerTransformation?.();
    }
  }
}

// ============================================
// ANIMATION DE TRANSFORMATION
// ============================================

function playTransformation() {

  if (!player) return;

  const flash = new THREE.Mesh(
    new THREE.SphereGeometry(0.5, 16, 16),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.8
    })
  );

  flash.position.y = 1;

  player.add(flash);

  let elapsed = 0;

  function animateFlash() {

    elapsed += 0.05;

    flash.scale.setScalar(
      1 + elapsed * 3
    );

    flash.material.opacity =
      Math.max(0, 0.8 - elapsed);

    if (elapsed < 0.8) {
      requestAnimationFrame(animateFlash);
    } else {
      player.remove(flash);
      flash.geometry.dispose();
      flash.material.dispose();
    }
  }

  animateFlash();
}

// ============================================
// CONTRÔLES CLAVIER
// ============================================

function setupKeyboardControls() {

  window.addEventListener("keydown", event => {

    keysPressed[event.code] = true;

    if (
      ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]
        .includes(event.code)
    ) {
      event.preventDefault();
    }

  });

  window.addEventListener("keyup", event => {

    keysPressed[event.code] = false;

  });

}

// ============================================
// CONTRÔLES TACTILES
// ============================================

function setupTouchControls() {

  const controls = {
    up: ["up", "move-up", "btn-up"],
    down: ["down", "move-down", "btn-down"],
    left: ["left", "move-left", "btn-left"],
    right: ["right", "move-right", "btn-right"]
  };

  Object.entries(controls).forEach(
    ([direction, ids]) => {

      ids.forEach(id => {

        const button = document.getElementById(id);

        if (!button) return;

        button.addEventListener("pointerdown", event => {

          event.preventDefault();

          movement[direction] = true;

        });

        const stop = event => {

          event.preventDefault();

          movement[direction] = false;

        };

        button.addEventListener("pointerup", stop);
        button.addEventListener("pointerleave", stop);
        button.addEventListener("pointercancel", stop);

      });

    }
  );

}

// ============================================
// DÉPLACEMENT DU JOUEUR
// ============================================

function updatePlayerMovement(delta) {

  if (!player) return;

  let forward = 0;
  let sideways = 0;

  if (
    keysPressed["KeyW"] ||
    keysPressed["ArrowUp"] ||
    movement.up
  ) {
    forward += 1;
  }

  if (
    keysPressed["KeyS"] ||
    keysPressed["ArrowDown"] ||
    movement.down
  ) {
    forward -= 1;
  }

  if (
    keysPressed["KeyA"] ||
    keysPressed["ArrowLeft"] ||
    movement.left
  ) {
    sideways -= 1;
  }

  if (
    keysPressed["KeyD"] ||
    keysPressed["ArrowRight"] ||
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

    window.sendPlayerPosition?.({
      x: player.position.x,
      y: player.position.y,
      z: player.position.z
    });

  }
}

// ============================================
// CAMÉRA SUIVEUSE
// ============================================

function updateCamera() {

  if (!player || !camera) return;

  const target = new THREE.Vector3(
    player.position.x,
    player.position.y + 3,
    player.position.z + cameraDistance
  );

  camera.position.lerp(target, 0.08);

  camera.lookAt(
    player.position.x,
    player.position.y + 1,
    player.position.z
  );
}

// ============================================
// FIN DE LA PARTIE 2/3
// ============================================// ============================================
// MIRACULOUS : L'OMBRE DE PARIS
// JEU 3D
// Fichier : game.js
// Partie 3/3
// ============================================

// ============================================
// ÉVÉNEMENTS DE LA FENÊTRE
// ============================================

function setupWindowEvents() {

  // Nouveau joueur connecté
  window.addEventListener(
    "multiplayerPlayerJoined",
    event => {

      const remotePlayer = event.detail;

      multiplayerVisuals?.addRemotePlayer(
        remotePlayer
      );

    }
  );

  // Joueur déconnecté
  window.addEventListener(
    "multiplayerPlayerLeft",
    event => {

      multiplayerVisuals?.removeRemotePlayer(
        event.detail.id
      );

    }
  );

  // Déplacement d'un joueur distant
  window.addEventListener(
    "multiplayerPlayerMoved",
    event => {

      const data = event.detail;

      multiplayerVisuals?.moveRemotePlayer(
        data.id,
        data.position
      );

    }
  );

  // Mise à jour du joueur distant
  window.addEventListener(
    "multiplayerPlayerUpdated",
    event => {

      const remotePlayer = event.detail;

      if (remotePlayer.role) {
        multiplayerVisuals?.updateRemotePlayerRole(
          remotePlayer.id,
          remotePlayer.role
        );
      }

      if (remotePlayer.position) {
        multiplayerVisuals?.moveRemotePlayer(
          remotePlayer.id,
          remotePlayer.position
        );
      }

    }
  );

  // État initial du monde
  window.addEventListener(
    "multiplayerGameState",
    event => {

      const state = event.detail;

      multiplayerVisuals?.syncInitialPlayers(
        state.players || []
      );

    }
  );

  // Transformation d'un joueur
  window.addEventListener(
    "multiplayerPlayerTransformed",
    event => {

      const data = event.detail;

      if (!data?.id) return;

      multiplayerVisuals?.setRemotePlayerTransformed(
        data.id,
        data.transformed
      );

    }
  );

  // Annulation de transformation
  window.addEventListener(
    "multiplayerTransformationCancelled",
    event => {

      const data = event.detail;

      if (!data?.id) return;

      multiplayerVisuals?.setRemotePlayerTransformed(
        data.id,
        false
      );

    }
  );

  // Akumatisation d'un PNJ
  window.addEventListener(
    "multiplayerNPCAkumatized",
    event => {

      console.log(
        "PNJ akumatisé :",
        event.detail
      );

    }
  );

  // Transmission d'un Amok
  window.addEventListener(
    "multiplayerNPCAmokized",
    event => {

      console.log(
        "PNJ porteur d'un Amok :",
        event.detail
      );

    }
  );

  // PNJ contrôlé
  window.addEventListener(
    "multiplayerNPCControlled",
    event => {

      console.log(
        "Contrôle du PNJ :",
        event.detail
      );

    }
  );

  // PNJ libéré
  window.addEventListener(
    "multiplayerNPCReleased",
    event => {

      console.log(
        "PNJ libéré :",
        event.detail
      );

    }
  );

  // PNJ purifié
  window.addEventListener(
    "multiplayerNPCPurified",
    event => {

      console.log(
        "PNJ purifié :",
        event.detail
      );

    }
  );

}

// ============================================
// SYNCHRONISATION INITIALE
// ============================================

function initializeMultiplayerVisuals() {

  if (!multiplayerVisuals) return;

  if (window.isMultiplayerConnected?.()) {

    window.requestMultiplayerGameState?.();

  }

}

// ============================================
// BOUCLE D'ANIMATION
// ============================================

function animate() {

  if (!gameStarted) return;

  requestAnimationFrame(animate);

  const delta = Math.min(
    clock.getDelta(),
    0.05
  );

  updatePlayerMovement(delta);

  updateCamera();

  multiplayerVisuals?.update(delta);

  renderer.render(scene, camera);

}

// ============================================
// REDIMENSIONNEMENT
// ============================================

function handleResize() {

  if (!camera || !renderer) return;

  const container =
    document.getElementById("game-screen") ||
    document.body;

  const width =
    container.clientWidth || window.innerWidth;

  const height =
    container.clientHeight || window.innerHeight;

  camera.aspect = width / height;

  camera.updateProjectionMatrix();

  renderer.setSize(width, height);

}

// ============================================
// CHANGER LA VITESSE
// ============================================

function setPlayerSpeed(speed) {

  const value = Number(speed);

  if (!Number.isFinite(value)) return;

  playerSpeed = Math.max(
    1,
    Math.min(20, value)
  );

}

// ============================================
// TÉLÉPORTATION DU JOUEUR
// ============================================

function teleportPlayer(x, y, z) {

  if (!player) return;

  if (
    !Number.isFinite(x) ||
    !Number.isFinite(y) ||
    !Number.isFinite(z)
  ) {
    return;
  }

  player.position.set(x, y, z);

  window.sendPlayerPosition?.({
    x,
    y,
    z
  });

}

// ============================================
// UTILISER UN POUVOIR
// ============================================

function useHeroPower(powerId) {

  if (!player) return;

  console.log(
    "Pouvoir utilisé :",
    powerId,
    "par",
    currentHeroId
  );

  const effect = new THREE.PointLight(
    heroColors[currentHeroId] || 0xffffff,
    4,
    12
  );

  effect.position.copy(player.position);
  effect.position.y += 1;

  scene.add(effect);

  let elapsed = 0;

  function animatePower() {

    elapsed += 0.04;

    effect.intensity =
      Math.max(0, 4 - elapsed * 5);

    effect.distance =
      12 + elapsed * 10;

    if (elapsed < 0.8) {
      requestAnimationFrame(animatePower);
    } else {
      scene.remove(effect);
    }

  }

  animatePower();

}

// ============================================
// CHANGER DE ZONE
// ============================================

function changeLocation(location) {

  window.sendPlayerLocation?.(location);

  console.log(
    "Nouvelle zone :",
    location
  );

}

// ============================================
// ARRÊTER LE JEU
// ============================================

function stopGame() {

  gameStarted = false;

  if (renderer) {

    renderer.dispose();

    if (renderer.domElement.parentElement) {
      renderer.domElement.parentElement.removeChild(
        renderer.domElement
      );
    }

  }

  if (multiplayerVisuals) {
    multiplayerVisuals.clearRemotePlayers();
  }

  window.removeEventListener(
    "resize",
    handleResize
  );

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
// FIN DU FICHIER
// ============================================

console.log(
  "Miraculous : L'Ombre de Paris — game.js chargé."
);
