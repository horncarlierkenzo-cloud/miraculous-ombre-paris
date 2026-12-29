
// =============================================
// MIRACULOUS : L'OMBRE DE PARIS
// MOTEUR 3D - PARTIE 1/3
// =============================================

import * as THREE from
"https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

// =============================================
// VARIABLES PRINCIPALES
// =============================================

let scene;
let camera;
let renderer;
let player;
let playerGroup;
let clock = new THREE.Clock();

let gameInitialized = false;
let currentHero = null;

const gameState = {
  moving: false,
  running: false,
  transforming: false,
  powerActive: false,
  speed: 6,
  direction: new THREE.Vector3()
};

// =============================================
// COULEURS DES HÉROS
// =============================================

const heroColors = {
  "Ladybug": 0xe52343,
  "Chat Noir": 0x171717,
  "Rena Rouge": 0xe87525,
  "Carapace": 0x168c54,
  "Queen Bee": 0xf2c51a,
  "Vesperia": 0xd8ae18,
  "Ryuko": 0xc52d39,
  "Pegasus": 0x293d91,
  "Bunnyx": 0x75c6ed,
  "King Monkey": 0xe7a52b,
  "Purple Tigress": 0x8746b9,
  "Pigella": 0xed91bc,
  "Minotaurox": 0x846044,
  "Caprikid": 0xeeeeee,
  "Rooster Bold": 0xbd3434,
  "Miss Hound": 0x9b713f,
  "Polymouse": 0x777777,
  "Argos": 0x344c8b
};

// =============================================
// INITIALISATION DU JEU
// =============================================

window.initializeGame = function(hero) {
  currentHero = hero;

  if (gameInitialized) {
    updateHeroAppearance(hero);
    return;
  }

  gameInitialized = true;

  const container = document.getElementById("game-world");

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87ceeb);
  scene.fog = new THREE.Fog(0x87ceeb, 45, 180);

  camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    500
  );

  camera.position.set(0, 7, 12);

  renderer = new THREE.WebGLRenderer({
    antialias: true,
    powerPreference: "high-performance"
  });

  renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
  );

  renderer.setSize(
    container.clientWidth || window.innerWidth,
    container.clientHeight || window.innerHeight
  );

  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  container.appendChild(renderer.domElement);

  // Lumière naturelle
  const sunlight = new THREE.DirectionalLight(
    0xffffff,
    2.2
  );

  sunlight.position.set(30, 45, 20);
  sunlight.castShadow = true;
  scene.add(sunlight);

  // Lumière ambiante
  const ambient = new THREE.HemisphereLight(
    0xffffff,
    0x566080,
    1.5
  );

  scene.add(ambient);

  // Création du monde
  createParis();
  createPlayer();

  updateHeroAppearance(hero);

  camera.position.set(0, 6, 11);

  animateGame();
};

// =============================================
// CRÉATION DU SOL
// =============================================

function createGround() {
  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(300, 300),
    new THREE.MeshStandardMaterial({
      color: 0x8c918f,
      roughness: 1
    })
  );

  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;

  scene.add(ground);
}

// =============================================
// ROUTES DE PARIS
// =============================================

function createRoad() {
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 300),
    new THREE.MeshStandardMaterial({
      color: 0x292d34,
      roughness: 0.9
    })
  );

  road.rotation.x = -Math.PI / 2;
  road.position.y = 0.025;

  scene.add(road);

  // Marquages de la route
  for (let z = -140; z < 150; z += 12) {
    const line = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.03, 5),
      new THREE.MeshStandardMaterial({
        color: 0xf5f0d7
      })
    );

    line.position.set(0, 0.05, z);
    scene.add(line);
  }

  // Trottoirs
  for (const x of [-10, 10]) {
    const sidewalk = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.2, 300),
      new THREE.MeshStandardMaterial({
        color: 0xb9b0a3
      })
    );

    sidewalk.position.set(x, 0.1, 0);
    scene.add(sidewalk);
  }
}

// =============================================
// CRÉATION DE PARIS
// =============================================

function createParis() {
  createGround();
  createRoad();
  createBuildings();
  createEiffelTower();
}

// =============================================
// IMMEUBLES PARISIENS
// =============================================

function createBuildings() {
  const colors = [
    0xd8c1a8,
    0xe5d0b8,
    0xcbb69f,
    0xd9c8b4,
    0xbca58e
  ];

  for (let z = -130; z <= 130; z += 16) {
    createBuilding(
      -17,
      z,
      12 + Math.random() * 12,
      colors[Math.floor(Math.random() * colors.length)]
    );

    createBuilding(
      17,
      z,
      14 + Math.random() * 15,
      colors[Math.floor(Math.random() * colors.length)]
    );
  }
}

// =============================================
// CONSTRUCTION D'UN IMMEUBLE
// =============================================

function createBuilding(x, z, height, color) {
  const building = new THREE.Group();

  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.85
  });

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(7, height, 7),
    material
  );

  body.position.y = height / 2;
  body.castShadow = true;
  body.receiveShadow = true;

  building.add(body);

  // Toit
  const roof = new THREE.Mesh(
    new THREE.BoxGeometry(7.4, 0.5, 7.4),
    new THREE.MeshStandardMaterial({
      color: 0x37343b
    })
  );

  roof.position.y = height + 0.2;
  building.add(roof);

  // Fenêtres
  for (let y = 2; y < height - 1; y += 3) {
    for (let i = -2; i <= 2; i++) {
      const windowMesh = new THREE.Mesh(
        new THREE.BoxGeometry(0.9, 1.3, 0.12),
        new THREE.MeshStandardMaterial({
          color: 0x83b9d8,
          metalness: 0.2,
          roughness: 0.3
        })
      );

      windowMesh.position.set(
        i * 1.25,
        y,
        3.56
      );

      building.add(windowMesh);
    }
  }

  building.position.set(x, 0, z);
  scene.add(building);
}

// =============================================
// TOUR EIFFEL
// =============================================

function createEiffelTower() {
  const tower = new THREE.Group();

  const metal = new THREE.MeshStandardMaterial({
    color: 0x66594b,
    metalness: 0.65,
    roughness: 0.45
  });

  // Pieds de la tour
  for (const x of [-2, 2]) {
    for (const z of [-2, 2]) {
      const leg = new THREE.Mesh(
        new THREE.CylinderGeometry(0.12, 0.65, 16, 8),
        metal
      );

      leg.position.set(x, 8, z);
      tower.add(leg);
    }
  }

  // Plateformes
  const platforms = [
    { y: 5, size: 5 },
    { y: 10, size: 3.2 },
    { y: 15, size: 1.8 }
  ];

  platforms.forEach(platform => {
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(
        platform.size,
        0.35,
        platform.size
      ),
      metal
    );

    mesh.position.y = platform.y;
    tower.add(mesh);
  });

  // Sommet
  const top = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.55, 9, 8),
    metal
  );

  top.position.y = 20;
  tower.add(top);

  tower.position.set(0, 0, -75);
  scene.add(tower);
}

// =============================================
// PERSONNAGE DU JOUEUR
// =============================================

function createPlayer() {
  player = new THREE.Group();
  playerGroup = new THREE.Group();

  player.add(playerGroup);

  createHeroModel(0xe52343);

  player.position.set(0, 0, 5);
  scene.add(player);
}

// =============================================
// MODÈLE 3D DU HÉROS
// =============================================

function createHeroModel(color) {
  // Nettoyer l'ancien costume
  while (playerGroup.children.length > 0) {
    const object = playerGroup.children[0];

    playerGroup.remove(object);

    object.traverse(child => {
      if (child.geometry) child.geometry.dispose();
      if (child.material) {
        if (Array.isArray(child.material)) {
          child.material.forEach(material => material.dispose());
        } else {
          child.material.dispose();
        }
      }
    });
  }

  const suit = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.6
  });

  const skin = new THREE.MeshStandardMaterial({
    color: 0xe9b58e
  });

  // Corps
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.42, 0.65, 6, 12),
    suit
  );

  body.position.y = 1.45;
  body.castShadow = true;
  playerGroup.add(body);

  // Tête
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.4, 24, 24),
    skin
  );

  head.position.y = 2.45;
  head.castShadow = true;
  playerGroup.add(head);

  // Masque
  const mask = new THREE.Mesh(
    new THREE.SphereGeometry(0.415, 24, 16),
    suit
  );

  mask.scale.set(1.02, 0.48, 1.02);
  mask.position.set(0, 2.52, 0.12);
  playerGroup.add(mask);

  // Bras et jambes
  const limbs = [];

  for (const side of [-1, 1]) {
    const arm = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.14, 0.65, 5, 10),
      suit
    );

    arm.position.set(side * 0.58, 1.5, 0);
    arm.rotation.z = side * -0.15;
    arm.castShadow = true;
    playerGroup.add(arm);

    limbs.push(arm);

    const leg = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.16, 0.65, 5, 10),
      suit
    );

    leg.position.set(side * 0.23, 0.48, 0);
    leg.castShadow = true;
    playerGroup.add(leg);

    limbs.push(leg);
  }

  // Ceinture
  const belt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.46, 0.46, 0.12, 16),
    new THREE.MeshStandardMaterial({
      color: 0x252525
    })
  );

  belt.position.y = 1.03;
  playerGroup.add(belt);

  // Décoration du torse
  const emblem = new THREE.Mesh(
    new THREE.CircleGeometry(0.16, 20),
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide
    })
  );

  emblem.position.set(0, 1.65, 0.415);
  playerGroup.add(emblem);

  playerGroup.userData.limbs = limbs;
  playerGroup.userData.body = body;
}

// =============================================
// CHANGEMENT DE COSTUME
// =============================================

function updateHeroAppearance(hero) {
  if (!hero || !playerGroup) return;

  currentHero = hero;

  const color = heroColors[hero.name] || 0xe52343;

  createHeroModel(color);

  const nameElement = document.getElementById("hero-name");

  if (nameElement) {
    nameElement.textContent = hero.name;
  }
}

// =============================================
// TRANSFORMATION DU HÉROS
// =============================================

window.transformHero = function() {
  if (!currentHero || !player) return;

  if (typeof playTransformation === "function") {
    playTransformation();
  }

  updateHeroAppearance(currentHero);
};

// =============================================
// CHANGEMENT DE PERSONNAGE
// =============================================

window.changeHero = function(hero) {
  if (!hero) return;

  currentHero = hero;

  if (gameInitialized) {
    updateHeroAppearance(hero);
  }
};

// =============================================
// DÉPLACEMENTS DU JOUEUR
// =============================================

const keys = {
  up: false,
  down: false,
  left: false,
  right: false
};

const keyMap = {
  ArrowUp: "up",
  KeyW: "up",
  ArrowDown: "down",
  KeyS: "down",
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right"
};

window.addEventListener("keydown", event => {
  const direction = keyMap[event.code];

  if (direction) {
    keys[direction] = true;
    event.preventDefault();
  }
});

window.addEventListener("keyup", event => {
  const direction = keyMap[event.code];

  if (direction) {
    keys[direction] = false;
  }
});

window.addEventListener("blur", () => {
  Object.keys(keys).forEach(key => {
    keys[key] = false;
  });
});

// =============================================
// COMMANDES TACTILES
// =============================================

document.querySelectorAll("[data-move]").forEach(button => {
  const direction = button.dataset.move;

  button.addEventListener("pointerdown", event => {
    event.preventDefault();
    keys[direction] = true;
    button.setPointerCapture(event.pointerId);
  });

  const release = event => {
    event.preventDefault();
    keys[direction] = false;
  };

  button.addEventListener("pointerup", release);
  button.addEventListener("pointercancel", release);
  button.addEventListener("lostpointercapture", release);
});

// =============================================
// ANIMATION DE MARCHE
// =============================================

function animatePlayer(delta) {
  if (!playerGroup) return;

  const limbs = playerGroup.userData.limbs;

  if (!limbs) return;

  if (gameState.moving) {
    const time = clock.elapsedTime * 10;

    limbs.forEach((limb, index) => {
      limb.rotation.x =
        Math.sin(time + (index % 2) * Math.PI) * 0.45;
    });

    playerGroup.position.y =
      Math.abs(Math.sin(time * 2)) * 0.06;
  } else {
    limbs.forEach(limb => {
      limb.rotation.x *= 0.85;
    });

    playerGroup.position.y *= 0.85;
  }
}

// =============================================
// DÉPLACEMENT DANS LE MONDE
// =============================================

function updateMovement(delta) {
  if (!player) return;

  const direction = new THREE.Vector3();

  if (keys.up) direction.z -= 1;
  if (keys.down) direction.z += 1;
  if (keys.left) direction.x -= 1;
  if (keys.right) direction.x += 1;

  gameState.moving = direction.lengthSq() > 0;

  if (!gameState.moving) return;

  direction.normalize();

  const speed = gameState.running ? 10 : gameState.speed;

  player.position.addScaledVector(
    direction,
    speed * delta
  );

  player.rotation.y = Math.atan2(
    direction.x,
    direction.z
  );

  // Limites de la zone
  player.position.x = THREE.MathUtils.clamp(
    player.position.x,
    -120,
    120
  );

  player.position.z = THREE.MathUtils.clamp(
    player.position.z,
    -140,
    140
  );
}

// =============================================
// CAMÉRA QUI SUIT LE HÉROS
// =============================================

function updateCamera(delta) {
  if (!player || !camera) return;

  const offset = new THREE.Vector3(0, 6, 10);

  offset.applyAxisAngle(
    new THREE.Vector3(0, 1, 0),
    player.rotation.y
  );

  const targetPosition = player.position.clone().add(offset);

  camera.position.lerp(
    targetPosition,
    Math.min(delta * 5, 1)
  );

  const lookTarget = player.position.clone();
  lookTarget.y += 1.5;

  camera.lookAt(lookTarget);
}

// =============================================
// EFFET DE TRANSFORMATION
// =============================================

window.playTransformation = function() {
  if (!player || gameState.transforming) return;

  gameState.transforming = true;

  const overlay = document.createElement("div");

  overlay.style.position = "fixed";
  overlay.style.inset = "0";
  overlay.style.zIndex = "1000";
  overlay.style.pointerEvents = "none";
  overlay.style.background =
    "radial-gradient(circle, white, rgba(255,255,255,0.2), transparent)";
  overlay.style.animation = "heroFlash 1.1s ease forwards";

  document.body.appendChild(overlay);

  const style = document.createElement("style");

  style.textContent = `
    @keyframes heroFlash {
      0% { opacity: 0; transform: scale(0.2); }
      35% { opacity: 1; transform: scale(1.2); }
      100% { opacity: 0; transform: scale(2); }
    }
  `;

  document.head.appendChild(style);

  setTimeout(() => {
    overlay.remove();
    style.remove();
    gameState.transforming = false;
  }, 1100);
};

// =============================================
// POUVOIR DU HÉROS
// =============================================

window.useHeroPower = function() {
  if (!player || gameState.powerActive) return;

  gameState.powerActive = true;

  const color = heroColors[currentHero?.name] || 0xe52343;

  const geometry = new THREE.SphereGeometry(1.3, 24, 24);

  const material = new THREE.MeshBasicMaterial({
    color,
    transparent: true,
    opacity: 0.55,
    wireframe: true
  });

  const effect = new THREE.Mesh(geometry, material);

  effect.position.copy(player.position);
  effect.position.y += 1.5;

  scene.add(effect);

  const start = performance.now();

  function animatePower(now) {
    const progress = (now - start) / 900;

    effect.scale.setScalar(1 + progress * 2);
    material.opacity = Math.max(0, 0.55 * (1 - progress));

    if (progress < 1) {
      requestAnimationFrame(animatePower);
    } else {
      scene.remove(effect);
      geometry.dispose();
      material.dispose();
      gameState.powerActive = false;
    }
  }

  requestAnimationFrame(animatePower);
};

// =============================================
// BOUTONS DE JEU
// =============================================

document.getElementById("transform-button")
  .addEventListener("click", () => {
    window.transformHero();
  });

document.getElementById("power-button")
  .addEventListener("click", () => {
    window.useHeroPower();
  });

// =============================================
// BOUCLE PRINCIPALE
// =============================================

function animateGame() {
  requestAnimationFrame(animateGame);

  if (!gameInitialized || !renderer || !scene || !camera) {
    return;
  }

  const delta = Math.min(clock.getDelta(), 0.05);

  updateMovement(delta);
  animatePlayer(delta);
  updateCamera(delta);

  renderer.render(scene, camera);
}

// =============================================
// ADAPTATION DE L'ÉCRAN
// =============================================

window.addEventListener("resize", () => {
  if (!camera || !renderer) return;

  const container = document.getElementById("game-world");

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
});

// =============================================
// FIN DU MOTEUR 3D
// =============================================
