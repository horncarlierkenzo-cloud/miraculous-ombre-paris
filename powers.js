// ==========================================
// MIRACULOUS : L'OMBRE DE PARIS
// FICHIER : POWERS.JS
// PARTIE 1/3
// ==========================================

import { heroDatabase } from "./heroes.js";

// ==========================================
// BASE DES POUVOIRS DES HEROS
// ==========================================

export const heroPowers = {

  "ladybug": [
    {
      id: "lucky-charm",
      name: "Lucky Charm",
      description: "Invoque un objet magique qui aide à résoudre une situation.",
      type: "special",
      color: "#e9273f",
      cooldown: 30,
      effect: "lucky-object"
    },
    {
      id: "miraculous-ladybug",
      name: "Miraculous Ladybug",
      description: "Déclenche une vague magique qui répare les dégâts du combat.",
      type: "ultimate",
      color: "#ff334f",
      cooldown: 60,
      effect: "restoration-wave"
    },
    {
      id: "yo-yo",
      name: "Yo-yo",
      description: "Utilise le yo-yo pour atteindre une cible ou interagir avec le décor.",
      type: "basic",
      color: "#e9273f",
      cooldown: 5,
      effect: "yo-yo-action"
    }
  ],

  "chat-noir": [
    {
      id: "cataclysm",
      name: "Cataclysme",
      description: "Libère une énergie destructrice fictive sur un objet du décor.",
      type: "special",
      color: "#171717",
      cooldown: 30,
      effect: "black-energy"
    },
    {
      id: "staff",
      name: "Bâton",
      description: "Utilise son bâton pour se déplacer et réaliser des mouvements acrobatiques.",
      type: "basic",
      color: "#303030",
      cooldown: 5,
      effect: "staff-action"
    }
  ],

  "rena-rouge": [
    {
      id: "mirage",
      name: "Mirage",
      description: "Crée une illusion visuelle pour tromper les adversaires du jeu.",
      type: "special",
      color: "#f07824",
      cooldown: 25,
      effect: "illusion"
    },
    {
      id: "flute",
      name: "Flûte",
      description: "Utilise sa flûte comme équipement de héros.",
      type: "basic",
      color: "#f07824",
      cooldown: 5,
      effect: "flute-action"
    }
  ],

  "carapace": [
    {
      id: "shell-ter",
      name: "Carapace",
      description: "Déploie une protection autour du héros et de ses alliés.",
      type: "special",
      color: "#279b54",
      cooldown: 25,
      effect: "green-shield"
    },
    {
      id: "shield",
      name: "Bouclier",
      description: "Utilise son bouclier pour bloquer les attaques fictives.",
      type: "basic",
      color: "#279b54",
      cooldown: 5,
      effect: "shield-action"
    }
  ],

  "queen-bee": [
    {
      id: "venom",
      name: "Venin",
      description: "Immobilise temporairement un adversaire dans le jeu.",
      type: "special",
      color: "#f6d52d",
      cooldown: 25,
      effect: "golden-stun"
    }
  ],

  "vesperia": [
    {
      id: "venom",
      name: "Venin",
      description: "Immobilise temporairement un adversaire dans le jeu.",
      type: "special",
      color: "#f5d42d",
      cooldown: 25,
      effect: "golden-stun"
    }
  ],

  "ryuko": [
    {
      id: "elemental-dragon",
      name: "Dragon",
      description: "Permet de changer temporairement d'affinité élémentaire.",
      type: "special",
      color: "#d93a43",
      cooldown: 25,
      effect: "elemental-aura"
    }
  ],

  "pegasus": [
    {
      id: "voyage",
      name: "Voyage",
      description: "Ouvre un portail permettant de rejoindre un autre endroit du niveau.",
      type: "special",
      color: "#3789e8",
      cooldown: 30,
      effect: "blue-portal"
    }
  ],

  "bunnyx": [
    {
      id: "burrow",
      name: "Burrow",
      description: "Ouvre une fenêtre temporelle vers une zone du jeu.",
      type: "special",
      color: "#73d9ed",
      cooldown: 35,
      effect: "time-portal"
    }
  ],

  "king-monkey": [
    {
      id: "uproar",
      name: "Uproar",
      description: "Invoque un objet imprévisible qui perturbe les capacités adverses.",
      type: "special",
      color: "#f4c52b",
      cooldown: 25,
      effect: "golden-chaos"
    }
  ]

};

// ==========================================
// VERIFICATION DES DONNEES
// ==========================================

export function getPowersForHero(heroId) {
  if (!heroDatabase.some(hero => hero.id === heroId)) {
    return [];
  }

  return heroPowers[heroId] || [];
}// ==========================================
// AUTRES POUVOIRS DES HEROS
// ==========================================

Object.assign(heroPowers, {

  "purple-tigress": [
    {
      id: "clout",
      name: "Clout",
      description: "Déclenche une attaque spéciale avec une animation de puissance.",
      type: "special",
      color: "#8d4bc7",
      cooldown: 25,
      effect: "purple-impact"
    }
  ],

  "pigella": [
    {
      id: "gift",
      name: "Gift",
      description: "Fait apparaître une vision symbolique destinée à aider un personnage.",
      type: "special",
      color: "#ed91bc",
      cooldown: 25,
      effect: "pink-vision"
    }
  ],

  "minotaurox": [
    {
      id: "resistance",
      name: "Résistance",
      description: "Rend le héros temporairement insensible aux effets spéciaux du jeu.",
      type: "special",
      color: "#987044",
      cooldown: 30,
      effect: "brown-aura"
    }
  ],

  "caprikid": [
    {
      id: "genesis",
      name: "Genesis",
      description: "Fait apparaître un objet imaginé par le héros.",
      type: "special",
      color: "#e7e1d4",
      cooldown: 25,
      effect: "creation"
    }
  ],

  "rooster-bold": [
    {
      id: "sublimation",
      name: "Sublimation",
      description: "Permet de choisir une capacité spéciale temporaire.",
      type: "special",
      color: "#d94c3e",
      cooldown: 30,
      effect: "red-power"
    }
  ],

  "miss-hound": [
    {
      id: "fetch",
      name: "Fetch",
      description: "Permet de récupérer un objet marqué dans le niveau.",
      type: "special",
      color: "#a77a4b",
      cooldown: 25,
      effect: "object-recall"
    }
  ],

  "polymouse": [
    {
      id: "multitude",
      name: "Multitude",
      description: "Crée plusieurs petites versions du héros dans le jeu.",
      type: "special",
      color: "#9b9b9b",
      cooldown: 30,
      effect: "multiple-copies"
    }
  ],

  "argos": [
    {
      id: "amok",
      name: "Amok",
      description: "Fait apparaître une sentimonstre fictive contrôlée par le scénario.",
      type: "special",
      color: "#4778bd",
      cooldown: 35,
      effect: "blue-summon"
    }
  ]

});

// ==========================================
// EFFETS VISUELS DES POUVOIRS
// ==========================================

export const powerEffects = {

  "lucky-object": {
    color: "#e9273f",
    shape: "glowing-sphere",
    particles: true,
    duration: 2500
  },

  "restoration-wave": {
    color: "#ff334f",
    shape: "expanding-ring",
    particles: true,
    duration: 3500
  },

  "yo-yo-action": {
    color: "#e9273f",
    shape: "energy-trail",
    particles: false,
    duration: 1000
  },

  "black-energy": {
    color: "#171717",
    shape: "dark-aura",
    particles: true,
    duration: 2000
  },

  "staff-action": {
    color: "#303030",
    shape: "energy-trail",
    particles: false,
    duration: 1000
  },

  "illusion": {
    color: "#f07824",
    shape: "illusion-clone",
    particles: true,
    duration: 3000
  },

  "green-shield": {
    color: "#279b54",
    shape: "protective-dome",
    particles: true,
    duration: 3000
  },

  "shield-action": {
    color: "#279b54",
    shape: "shield-flash",
    particles: false,
    duration: 1200
  },

  "golden-stun": {
    color: "#f6d52d",
    shape: "golden-flash",
    particles: true,
    duration: 2000
  },

  "elemental-aura": {
    color: "#d93a43",
    shape: "elemental-aura",
    particles: true,
    duration: 3000
  },

  "blue-portal": {
    color: "#3789e8",
    shape: "portal",
    particles: true,
    duration: 3000
  },

  "time-portal": {
    color: "#73d9ed",
    shape: "time-ring",
    particles: true,
    duration: 3500
  },

  "golden-chaos": {
    color: "#f4c52b",
    shape: "golden-burst",
    particles: true,
    duration: 2500
  },

  "purple-impact": {
    color: "#8d4bc7",
    shape: "purple-wave",
    particles: true,
    duration: 1800
  },

  "pink-vision": {
    color: "#ed91bc",
    shape: "pink-orb",
    particles: true,
    duration: 3000
  },

  "brown-aura": {
    color: "#987044",
    shape: "protective-aura",
    particles: true,
    duration: 3000
  },

  "creation": {
    color: "#e7e1d4",
    shape: "object-materialize",
    particles: true,
    duration: 2500
  },

  "red-power": {
    color: "#d94c3e",
    shape: "red-aura",
    particles: true,
    duration: 3000
  },

  "object-recall": {
    color: "#a77a4b",
    shape: "object-trail",
    particles: true,
    duration: 2000
  },

  "multiple-copies": {
    color: "#9b9b9b",
    shape: "clones",
    particles: true,
    duration: 3000
  },

  "blue-summon": {
    color: "#4778bd",
    shape: "summon-aura",
    particles: true,
    duration: 3000
  }

};// ==========================================
// GESTION DES POUVOIRS
// ==========================================

// Recuperer un pouvoir par son identifiant
export function getPowerById(heroId, powerId) {
  const powers = getPowersForHero(heroId);

  return powers.find(power => power.id === powerId) || null;
}

// Recuperer un pouvoir par son nom
export function getPowerByName(heroId, powerName) {
  const powers = getPowersForHero(heroId);

  return powers.find(
    power => power.name.toLowerCase() === powerName.toLowerCase()
  ) || null;
}

// Recuperer les informations visuelles d'un pouvoir
export function getPowerEffect(powerId) {
  const allPowers = Object.values(heroPowers).flat();

  const power = allPowers.find(item => item.id === powerId);

  if (!power) {
    return null;
  }

  return powerEffects[power.effect] || null;
}

// Recuperer tous les pouvoirs disponibles
export function getAllPowers() {
  return heroPowers;
}

// Verifier si un pouvoir existe
export function powerExists(heroId, powerId) {
  return Boolean(getPowerById(heroId, powerId));
}

// ==========================================
// TEMPS DE RECHARGE
// ==========================================

export const powerCooldowns = new Map();

export function isPowerReady(heroId, powerId) {
  const key = `${heroId}:${powerId}`;
  const availableAt = powerCooldowns.get(key) || 0;

  return Date.now() >= availableAt;
}

export function startPowerCooldown(heroId, powerId) {
  const power = getPowerById(heroId, powerId);

  if (!power) {
    return false;
  }

  const key = `${heroId}:${powerId}`;

  powerCooldowns.set(
    key,
    Date.now() + power.cooldown * 1000
  );

  return true;
}

export function getRemainingCooldown(heroId, powerId) {
  const key = `${heroId}:${powerId}`;
  const availableAt = powerCooldowns.get(key) || 0;

  return Math.max(0, Math.ceil((availableAt - Date.now()) / 1000));
}

// ==========================================
// UTILISATION D'UN POUVOIR
// ==========================================

export function usePower(heroId, powerId) {
  const power = getPowerById(heroId, powerId);

  if (!power) {
    return {
      success: false,
      message: "Ce pouvoir n'existe pas."
    };
  }

  if (!isPowerReady(heroId, powerId)) {
    return {
      success: false,
      message: "Ce pouvoir est encore en recharge.",
      remaining: getRemainingCooldown(heroId, powerId)
    };
  }

  startPowerCooldown(heroId, powerId);

  return {
    success: true,
    heroId,
    powerId,
    name: power.name,
    effect: powerEffects[power.effect] || null,
    message: `${power.name} activé !`
  };
}

// ==========================================
// VERIFICATION DE LA BASE DES POUVOIRS
// ==========================================

export function validatePowerDatabase() {
  const errors = [];

  heroDatabase.forEach(hero => {
    const powers = heroPowers[hero.id];

    if (!powers || powers.length === 0) {
      errors.push(`Aucun pouvoir défini pour ${hero.name}.`);
      return;
    }

    powers.forEach(power => {
      if (!power.id || !power.name || !power.effect) {
        errors.push(`Pouvoir incomplet pour ${hero.name}.`);
      }

      if (!powerEffects[power.effect]) {
        errors.push(`Effet manquant pour ${power.name}.`);
      }
    });
  });

  return {
    valid: errors.length === 0,
    totalHeroes: heroDatabase.length,
    totalPowers: Object.values(heroPowers).flat().length,
    errors
  };
}

// ==========================================
// FIN DU FICHIER POWERS.JS
// ==========================================
