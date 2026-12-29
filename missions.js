// ==========================================
// MIRACULOUS : L'OMBRE DE PARIS
// FICHIER : MISSIONS.JS
// PARTIE 1/3
// ==========================================

import { heroDatabase } from "./heroes.js";

// ==========================================
// ROLES DES JOUEURS
// ==========================================

export const playerRoles = [
  {
    id: "ladybug",
    name: "Ladybug",
    type: "hero",
    playable: true,
    team: "heroes"
  },
  {
    id: "chat-noir",
    name: "Chat Noir",
    type: "hero",
    playable: true,
    team: "heroes"
  },
  {
    id: "papillon",
    name: "Papillon",
    type: "villain",
    playable: true,
    team: "villains"
  },
  {
    id: "papillon-ombre",
    name: "Papillon Ombre",
    type: "villain",
    playable: true,
    team: "villains"
  }
];

// Ajouter automatiquement les autres héros
heroDatabase.forEach(hero => {
  if (!playerRoles.some(role => role.id === hero.id)) {
    playerRoles.push({
      id: hero.id,
      name: hero.name,
      type: "hero",
      playable: true,
      team: "heroes"
    });
  }
});

// ==========================================
// PERSONNAGES NON-JOUEURS
// ==========================================

export const parisNPCs = [
  {
    id: "marinette-npc",
    name: "Marinette",
    location: "boulangerie",
    status: "normal",
    canAkumatize: true,
    canReceiveAmok: true,
    controlledBy: "npc"
  },
  {
    id: "adrien-npc",
    name: "Adrien",
    location: "college",
    status: "normal",
    canAkumatize: true,
    canReceiveAmok: true,
    controlledBy: "npc"
  },
  {
    id: "alya-npc",
    name: "Alya",
    location: "paris",
    status: "normal",
    canAkumatize: true,
    canReceiveAmok: true,
    controlledBy: "npc"
  },
  {
    id: "nino-npc",
    name: "Nino",
    location: "paris",
    status: "normal",
    canAkumatize: true,
    canReceiveAmok: true,
    controlledBy: "npc"
  },
  {
    id: "sabrina-npc",
    name: "Sabrina",
    location: "college",
    status: "normal",
    canAkumatize: true,
    canReceiveAmok: true,
    controlledBy: "npc"
  },
  {
    id: "rose-npc",
    name: "Rose",
    location: "paris",
    status: "normal",
    canAkumatize: true,
    canReceiveAmok: true,
    controlledBy: "npc"
  }
];

// ==========================================
// SYSTEME DE SELECTION DES ROLES
// ==========================================

export function getPlayableRoles() {
  return playerRoles.filter(role => role.playable);
}

export function getHeroRoles() {
  return playerRoles.filter(role => role.team === "heroes");
}

export function getVillainRoles() {
  return playerRoles.filter(role => role.team === "villains");
}

export function getRoleById(roleId) {
  return playerRoles.find(role => role.id === roleId) || null;
}

// ==========================================
// RECHERCHE DES PNJ
// ==========================================

export function getNPCById(npcId) {
  return parisNPCs.find(npc => npc.id === npcId) || null;
}

export function getAvailableNPCs() {
  return parisNPCs.filter(
    npc => npc.status === "normal" &&
    npc.controlledBy === "npc"
  );
}

export function getNPCsAtLocation(location) {
  return parisNPCs.filter(npc => npc.location === location);
}// ==========================================
// SYSTEME D'AKUMATISATION
// ==========================================

export const akumatizationSystem = {

  enabled: true,

  canAkumatize(npc) {
    return Boolean(
      npc &&
      npc.canAkumatize &&
      npc.status === "normal"
    );
  },

  transform(npc, villainId, villainName, powerName) {
    if (!this.canAkumatize(npc)) {
      return {
        success: false,
        message: "Ce personnage ne peut pas être akumatisé."
      };
    }

    npc.status = "akumatized";
    npc.akumaOwner = villainId;
    npc.villainName = villainName;
    npc.specialPower = powerName;

    return {
      success: true,
      npcId: npc.id,
      npcName: npc.name,
      villain: villainName,
      power: powerName,
      message: `${npc.name} est devenu un super-vilain !`
    };
  }
};

// ==========================================
// SYSTEME D'AMOK
// ==========================================

export const amokSystem = {

  enabled: true,

  canReceiveAmok(npc) {
    return Boolean(
      npc &&
      npc.canReceiveAmok &&
      npc.status === "normal"
    );
  },

  transform(npc, villainId, villainName, sentimonsterName) {
    if (!this.canReceiveAmok(npc)) {
      return {
        success: false,
        message: "Ce personnage ne peut pas recevoir d'Amok."
      };
    }

    npc.status = "sentimonster";
    npc.amokOwner = villainId;
    npc.villainName = villainName;
    npc.sentimonsterName = sentimonsterName;

    return {
      success: true,
      npcId: npc.id,
      npcName: npc.name,
      sentimonster: sentimonsterName,
      message: `${npc.name} est maintenant lié à un Amok !`
    };
  }
};

// ==========================================
// ATTRIBUTION D'UN JOUEUR A UN PNJ
// ==========================================

export function assignPlayerToNPC(npcId, playerId) {
  const npc = getNPCById(npcId);

  if (!npc) {
    return {
      success: false,
      message: "PNJ introuvable."
    };
  }

  if (npc.controlledBy !== "npc") {
    return {
      success: false,
      message: "Ce personnage est déjà contrôlé."
    };
  }

  if (!playerId) {
    return {
      success: false,
      message: "Identifiant du joueur manquant."
    };
  }

  npc.controlledBy = "player";
  npc.playerId = playerId;

  return {
    success: true,
    message: `${npc.name} est maintenant contrôlé par un joueur.`
  };
}

// ==========================================
// LIBERER UN PNJ
// ==========================================

export function releaseNPC(npcId) {
  const npc = getNPCById(npcId);

  if (!npc) {
    return false;
  }

  npc.controlledBy = "npc";
  npc.playerId = null;

  return true;
}

// ==========================================
// LIBERATION D'UNE AKUMA
// ==========================================

export function purifyNPC(npcId) {
  const npc = getNPCById(npcId);

  if (!npc || npc.status !== "akumatized") {
    return {
      success: false,
      message: "Aucune Akuma à purifier."
    };
  }

  npc.status = "normal";
  npc.akumaOwner = null;
  npc.villainName = null;
  npc.specialPower = null;

  return {
    success: true,
    message: `${npc.name} a été libéré de son Akuma !`
  };
}

// ==========================================
// LIBERATION D'UN AMOK
// ==========================================

export function releaseAmok(npcId) {
  const npc = getNPCById(npcId);

  if (!npc || npc.status !== "sentimonster") {
    return {
      success: false,
      message: "Aucun Amok à libérer."
    };
  }

  npc.status = "normal";
  npc.amokOwner = null;
  npc.villainName = null;
  npc.sentimonsterName = null;

  return {
    success: true,
    message: `${npc.name} est libéré de son Amok !`
  };
}// ==========================================
// MISSIONS PRINCIPALES
// ==========================================

export const missions = [

  {
    id: "first-patrol",
    title: "Première patrouille",
    description: "Découvre Paris et familiarise-toi avec tes pouvoirs.",
    category: "tutorial",
    objectives: [
      "Explorer les rues de Paris",
      "Rencontrer un personnage",
      "Utiliser un pouvoir"
    ],
    reward: {
      experience: 100,
      coins: 50
    }
  },

  {
    id: "akuma-alert",
    title: "Alerte Akuma",
    description: "Un super-vilain est apparu dans Paris.",
    category: "main",
    objectives: [
      "Trouver le personnage akumatisé",
      "Rejoindre la zone de mission",
      "Aider à libérer le personnage"
    ],
    reward: {
      experience: 250,
      coins: 100
    }
  },

  {
    id: "shadow-threat",
    title: "La menace de l'ombre",
    description: "Papillon Ombre prépare un nouvel événement.",
    category: "main",
    objectives: [
      "Découvrir les indices",
      "Localiser le super-vilain",
      "Protéger les habitants"
    ],
    reward: {
      experience: 400,
      coins: 200
    }
  },

  {
    id: "paris-protection",
    title: "Protéger Paris",
    description: "Plusieurs incidents sont signalés dans la ville.",
    category: "side",
    objectives: [
      "Visiter trois quartiers",
      "Aider les habitants",
      "Terminer les événements"
    ],
    reward: {
      experience: 150,
      coins: 75
    }
  }

];

// ==========================================
// SUIVI DES MISSIONS
// ==========================================

export const missionProgress = new Map();

export function startMission(missionId, playerId) {
  const mission = missions.find(item => item.id === missionId);

  if (!mission) {
    return {
      success: false,
      message: "Mission introuvable."
    };
  }

  if (!playerId) {
    return {
      success: false,
      message: "Joueur introuvable."
    };
  }

  const key = `${playerId}:${missionId}`;

  missionProgress.set(key, {
    missionId,
    playerId,
    completedObjectives: [],
    completed: false
  });

  return {
    success: true,
    message: `Mission commencée : ${mission.title}`
  };
}

// ==========================================
// VALIDER UN OBJECTIF
// ==========================================

export function completeObjective(
  missionId,
  playerId,
  objectiveIndex
) {
  const mission = missions.find(item => item.id === missionId);

  if (!mission) {
    return {
      success: false,
      message: "Mission introuvable."
    };
  }

  const key = `${playerId}:${missionId}`;
  const progress = missionProgress.get(key);

  if (!progress) {
    return {
      success: false,
      message: "Cette mission n'a pas été commencée."
    };
  }

  if (
    objectiveIndex < 0 ||
    objectiveIndex >= mission.objectives.length
  ) {
    return {
      success: false,
      message: "Objectif invalide."
    };
  }

  if (!progress.completedObjectives.includes(objectiveIndex)) {
    progress.completedObjectives.push(objectiveIndex);
  }

  const allCompleted =
    progress.completedObjectives.length === mission.objectives.length;

  progress.completed = allCompleted;

  return {
    success: true,
    completed: allCompleted,
    objective: mission.objectives[objectiveIndex],
    message: allCompleted
      ? "Tous les objectifs sont terminés !"
      : "Objectif accompli !"
  };
}

// ==========================================
// RECUPERER LA PROGRESSION
// ==========================================

export function getMissionProgress(missionId, playerId) {
  const key = `${playerId}:${missionId}`;
  const progress = missionProgress.get(key);

  if (!progress) {
    return null;
  }

  const mission = missions.find(item => item.id === missionId);

  if (!mission) {
    return null;
  }

  return {
    ...progress,
    totalObjectives: mission.objectives.length,
    percentage: Math.round(
      progress.completedObjectives.length /
      mission.objectives.length * 100
    )
  };
}

// ==========================================
// RECOMPENSES
// ==========================================

export function getMissionReward(missionId) {
  const mission = missions.find(item => item.id === missionId);

  if (!mission) {
    return null;
  }

  return mission.reward;
}

// ==========================================
// RECUPERER LES MISSIONS
// ==========================================

export function getAllMissions() {
  return missions;
}

export function getMissionById(missionId) {
  return missions.find(item => item.id === missionId) || null;
}

export function getMissionsByCategory(category) {
  return missions.filter(item => item.category === category);
}

// ==========================================
// FIN DU FICHIER MISSIONS.JS
// ==========================================
