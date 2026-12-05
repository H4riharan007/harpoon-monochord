(() => {
  "use strict";

  const canvas = document.getElementById("game-canvas");
  const ctx = canvas.getContext("2d");
  const ui = {
    objectives: Array.from(document.querySelectorAll(".objective")),
    objectivesList: document.getElementById("objectives"),
    progressCount: document.getElementById("progress-count"),
    progressFill: document.getElementById("progress-fill"),
    currentRatio: document.getElementById("current-ratio"),
    meterKnob: document.getElementById("meter-knob"),
    stringMeter: document.querySelector(".string-meter"),
    winchDot: document.getElementById("winch-dot"),
    winchStatus: document.getElementById("winch-status"),
    playerPosition: document.getElementById("player-position"),
    checkpointStatus: document.getElementById("checkpoint-status"),
    hazardStatus: document.getElementById("hazard-status"),
    chimeCount: document.getElementById("chime-count"),
    windArrow: document.getElementById("wind-arrow"),
    windState: document.getElementById("wind-state"),
    tutorialMessage: document.getElementById("tutorial-message"),
    tutorialStep: document.getElementById("tutorial-step"),
    objectiveToast: document.getElementById("objective-toast"),
    toastMessage: document.getElementById("toast-message"),
    scenePrompt: document.getElementById("scene-prompt"),
    altitude: document.getElementById("altitude"),
    pauseOverlay: document.getElementById("pause-overlay"),
    victoryOverlay: document.getElementById("victory-overlay"),
    unlockMessage: document.getElementById("unlock-message"),
    nextPhase: document.getElementById("next-phase-button"),
    soundToggle: document.getElementById("sound-toggle"),
    phaseMeta: document.getElementById("phase-meta"),
    phaseName: document.getElementById("phase-name"),
    targetRatio: document.getElementById("target-ratio"),
    meterTarget: document.querySelector(".meter-target"),
    victoryKicker: document.getElementById("victory-kicker"),
    victoryCopy: document.getElementById("victory-copy"),
    completedPhaseLabel: document.getElementById("completed-phase-label"),
    menuButton: document.getElementById("menu-button"),
    menuOverlay: document.getElementById("menu-overlay"),
    levelGrid: document.getElementById("level-grid"),
    masterVolume: document.getElementById("master-volume"),
    sfxVolume: document.getElementById("sfx-volume"),
    musicVolume: document.getElementById("music-volume"),
    masterValue: document.getElementById("master-volume-value"),
    sfxValue: document.getElementById("sfx-volume-value"),
    musicValue: document.getElementById("music-volume-value"),
    settingsMute: document.getElementById("settings-mute")
  };

  const WORLD = { width: 1100, height: 600, gravity: 1550, moveSpeed: 245, jumpSpeed: 560 };
  const JUMP_BUFFER_DURATION = 0.14;
  const COYOTE_DURATION = 0.11;
  const PHASES = [
    {
      level: 1,
      phase: 1,
      phaseCount: 20,
      name: "First Flight",
      target: { left: 1, right: 2 },
      puzzles: [{ left: 1, right: 2 }],
      initialDivision: .5,
      start: { x: 120, y: 430 },
      winch: { x: 814, y: 465 },
      sky: { top: "#add7e2", middle: "#c8e5e5", bottom: "#f1e7d0" },
      windStrength: 16,
      hazards: { spotlight: false, cable: false, weight: false },
      victory: { kicker: "A PERFECT FIRST FLIGHT", message: "You found your footing, tuned the string, and made a friend of the sky." },
      landmarks: { exploreX: 260, bridgeLeft: 345, bridgeRight: 735, bridgeTop: 402, assemblyX: 790, checkpointX: 410 },
      objectives: [
        { label: "Explore the starting platform" },
        { label: "Hop onto the wooden bridge" },
        { label: "Find the monochord assembly" },
        { label: "Wake up the winch", key: "E" },
        { label: "Tune the string to 1 : 2" }
      ],
      completionMessages: [
        "Starting platform explored!",
        "Bridge reached!",
        "Monochord assembly found!",
        "Winch activated!",
        "String tuned to 1 : 2!"
      ],
      platforms: [
        { x: -30, y: 470, width: 355, height: 150, kind: "island" },
        { x: 345, y: 402, width: 390, height: 26, kind: "bridge" },
        { x: 755, y: 465, width: 390, height: 160, kind: "island" },
        { x: 920, y: 420, width: 180, height: 45, kind: "destination" }
      ],
      collectibles: [
        { x: 292, y: 450, phase: .2 },
        { x: 528, y: 374, phase: 2.1 },
        { x: 986, y: 391, phase: 4.2 }
      ]
    },
    {
      level: 1,
      phase: 2,
      phaseCount: 20,
      name: "Bridge Introduction",
      mechanics: { bridgeLesson: true },
      movingBridge: true,
      target: { left: 1, right: 3 },
      puzzles: [{ left: 1, right: 3 }],
      initialDivision: .5,
      start: { x: 105, y: 430 },
      winch: { x: 850, y: 465 },
      sky: { top: "#a8cfdf", middle: "#bddde7", bottom: "#e9e3d5" },
      windStrength: 22,
      hazards: { spotlight: false, cable: false, weight: false },
      victory: { kicker: "A STEADY HAND IN THE WIND", message: "You crossed the cloud gap and found the calm in the crosswind." },
      landmarks: { exploreX: 220, bridgeLeft: 315, bridgeRight: 775, bridgeTop: 398, assemblyX: 835, checkpointX: 425 },
      objectives: [
        { label: "Explore the breezy dock" },
        { label: "Board the moving bridge shuttle" },
        { label: "Reach the far-side winch" },
        { label: "Wake up the winch", key: "E" },
        { label: "Tune the string to 1 : 3" }
      ],
      completionMessages: [
        "Breezy dock explored!",
        "Moving bridge boarded!",
        "Far-side winch found!",
        "Winch activated!",
        "String tuned to 1 : 3!"
      ],
      platforms: [
        { x: -30, y: 470, width: 310, height: 150, kind: "island" },
        { x: 315, y: 398, width: 460, height: 26, kind: "bridge" },
        { x: 790, y: 465, width: 355, height: 160, kind: "island" },
        { x: 970, y: 420, width: 150, height: 45, kind: "destination" }
      ],
      collectibles: [
        { x: 250, y: 450, phase: .8 },
        { x: 550, y: 369, phase: 2.8 },
        { x: 1020, y: 391, phase: 5.1 }
      ]
    }
  ];
  const remainingPhaseNames = [
    "The Monochord", "First Ratio Challenge",
    "Moving Bridges", "Twin Monochords", "Balance Mechanism", "Bridge Master",
    "The Watchtower", "Shadow Crossing", "Hidden Mechanisms", "Light and Sound",
    "Unstable Winch", "Cable Failure", "Emergency Bridge", "The Final Mechanism",
    "The Sky Whale Dock", "Three-String Challenge", "The Mechanical Storm", "The Master Monochord"
  ];
  const levelPalettes = [
    { top: "#add7e2", middle: "#c8e5e5", bottom: "#f1e7d0" },
    { top: "#a9c8dc", middle: "#c3dce2", bottom: "#eee2cf" },
    { top: "#9bbcd5", middle: "#b7d5e0", bottom: "#e9e4d7" },
    { top: "#a4b9d1", middle: "#c1d2dc", bottom: "#eadcc9" },
    { top: "#94bdcf", middle: "#b6dadd", bottom: "#f2e3c9" }
  ];
  const laterRatios = [
    [2, 3], [1, 4], [3, 4], [2, 5],
    [1, 3], [2, 3], [3, 5], [1, 4],
    [2, 5], [3, 4], [1, 5], [2, 3],
    [3, 5], [1, 4], [2, 5], [3, 4],
    [1, 5], [2, 3]
  ];
  const companionRatios = [[2, 3], [1, 4], [3, 5]];
  for (let phaseNumber = 3; phaseNumber <= 20; phaseNumber++) {
    const level = Math.ceil(phaseNumber / 4);
    const phaseName = remainingPhaseNames[phaseNumber - 3];
    const ratio = laterRatios[phaseNumber - 3];
    const bridgeTop = 402 - (phaseNumber % 3) * 8;
    const movingBridge = phaseNumber >= 5;
    const preservePhaseSix = phaseNumber === 6;
    const layoutVariant = phaseNumber % 4;
    const bridgeWidth = movingBridge && !preservePhaseSix ? 250 : 390 + (phaseNumber % 4) * 24;
    const bridgeLeft = preservePhaseSix
      ? 310
      : movingBridge
        ? [310, 290, 280, 335][layoutVariant]
        : 310;
    const bridgePlatformX = preservePhaseSix ? 305 : bridgeLeft;
    const startWidth = preservePhaseSix ? 335 : movingBridge ? [335, 310, 300, 365][layoutVariant] : 335;
    const islandX = preservePhaseSix
      ? 800
      : movingBridge
        ? [820, 800, 790, 830][layoutVariant]
        : bridgeLeft + bridgeWidth + 15;
    const bridgeRight = preservePhaseSix
      ? bridgeLeft + 390 + (phaseNumber % 4) * 24
      : movingBridge
        ? islandX + 35
        : bridgeLeft + bridgeWidth;
    const winchX = preservePhaseSix ? 835 : movingBridge ? Math.max(835, islandX + 50) : 835;
    const balanceChallenge = phaseNumber === 7;
    const bridgeAlignment = phaseNumber === 5;
    const spotlightCount = phaseNumber >= 9
      ? ([11, 12, 19, 20].includes(phaseNumber) ? 2 : 1)
      : 0;
    const cableRecovery = phaseNumber >= 13
      ? Math.min(4, 1.8 + (phaseNumber - 13) * .35)
      : 0;
    const multiStringCount = [6, 8, 12, 16, 18, 19, 20].includes(phaseNumber)
      ? (phaseNumber >= 18 ? 3 : 2)
      : 1;
    PHASES.push({
      level,
      phase: phaseNumber,
      phaseCount: 20,
      name: phaseName,
      target: { left: ratio[0], right: ratio[1] },
      mechanics: {
        stringLesson: phaseNumber === 3,
        balanceChallenge,
        bridgeAlignment,
        spotlightCount,
        spotlightEscape: [10, 12, 19].includes(phaseNumber),
        cableRecovery,
        storm: phaseNumber >= 19
      },
      puzzles: Array.from({ length: multiStringCount }, (_, index) => {
        const target = index === 0 ? ratio : companionRatios[(phaseNumber + index) % companionRatios.length];
        return { left: target[0], right: target[1] };
      }),
      initialDivision: .5,
      start: { x: 95 + (phaseNumber % 3) * 12, y: 430 },
      winch: { x: winchX, y: 465 },
      sky: levelPalettes[level - 1],
      windStrength: Math.min(34, 12 + level * 4 + phaseNumber % 4 * 3),
      hazards: {
        spotlight: spotlightCount > 0,
        cable: phaseNumber >= 13,
        weight: phaseNumber >= 5
      },
      victory: {
        kicker: phaseNumber === 20 ? "THE MASTER MONOCHORD SINGS" : `LEVEL ${level} · ${phaseName.toUpperCase()}`,
        message: phaseNumber === 20 ? "You brought the sky-whale's song into perfect harmony. The whole sky celebrates you." : `You mastered ${phaseName.toLowerCase()} and carried the melody onward.`
      },
      landmarks: {
        exploreX: 225,
        bridgeLeft: preservePhaseSix ? bridgeLeft : bridgePlatformX,
        bridgeRight,
        bridgeTop,
        assemblyX: movingBridge ? winchX - 10 : 790,
        checkpointX: bridgePlatformX + 70
      },
      objectives: [
        { label: `Explore ${phaseName.toLowerCase()}` },
        { label: phaseNumber === 5 || phaseNumber === 8 ? "Align and cross the movable bridge" : "Cross the suspended bridge" },
        { label: multiStringCount > 1 ? `Reach ${multiStringCount} monochord strings` : "Reach the monochord assembly" },
        { label: "Wake up the winch", key: "E" },
        {
          label: balanceChallenge
              ? `Balance both scales and tune ${ratio[0]} : ${ratio[1]}`
              : bridgeAlignment
                ? `Tune ${ratio[0]} : ${ratio[1]} and board the aligned bridge`
              : [10, 12, 19].includes(phaseNumber)
                ? phaseNumber >= 19
                  ? `Escape two spotlights and tune all ${multiStringCount} strings before the cable snaps`
                  : multiStringCount > 1
                    ? `Escape the spotlight and tune all ${multiStringCount} strings`
                    : `Escape the spotlight and tune ${ratio[0]} : ${ratio[1]}`
                : phaseNumber >= 13 && multiStringCount > 1
                  ? `Tune all ${multiStringCount} strings before the cable snaps`
                  : phaseNumber >= 13
                    ? `Tune ${ratio[0]} : ${ratio[1]} before the cable snaps`
                    : multiStringCount > 1
                      ? `Tune all ${multiStringCount} strings`
                      : `Tune the string to ${ratio[0]} : ${ratio[1]}`
        }
      ],
      completionMessages: [
        "Dock explored!",
        "Suspended bridge crossed!",
        "Monochord assembly reached!",
        "Winch activated!",
        balanceChallenge
            ? `Both scales balanced at ${ratio[0]} : ${ratio[1]}!`
            : bridgeAlignment
              ? "Bridge aligned and boarded!"
            : multiStringCount > 1
              ? `All ${multiStringCount} strings harmonized!`
              : `String tuned to ${ratio[0]} : ${ratio[1]}!`
      ],
      movingBridge,
      platforms: movingBridge ? [
        { x: -30, y: 470, width: startWidth, height: 150, kind: "island" },
        { x: bridgePlatformX, y: bridgeTop, width: 250, height: 26, kind: "bridge" },
        { x: islandX, y: 465, width: 1100 - islandX, height: 160, kind: "island" },
        { x: islandX + 125, y: 420, width: 1100 - islandX - 125, height: 45, kind: "destination" }
      ] : [
        { x: -30, y: 470, width: 335, height: 150, kind: "island" },
        { x: bridgeLeft, y: bridgeTop, width: bridgeWidth, height: 26, kind: "bridge" },
        { x: bridgeRight + 15, y: 465, width: 1100 - bridgeRight, height: 160, kind: "island" },
        { x: Math.max(850, bridgeRight + 45), y: 420, width: Math.max(110, 1100 - Math.max(850, bridgeRight + 45)), height: 45, kind: "destination" }
      ],
      collectibles: [
        { x: phaseNumber <= 6 ? 255 : Math.max(255, bridgePlatformX - 35), y: 450, phase: phaseNumber * .3 },
        { x: bridgeLeft + bridgeWidth * .5, y: bridgeTop - 28, phase: phaseNumber * .7 },
        { x: 990, y: 391, phase: phaseNumber * .9 }
      ]
    });
  }
  const SAVE_KEY = "harpoon-monochord-progress-v2";
  function readProgress() {
    try {
      const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (saved && Array.isArray(saved.unlocked) && saved.unlocked.includes(1)) {
        const unlocked = saved.unlocked.filter(value => Number.isInteger(value) && value >= 1 && value <= 20);
        const completed = saved.completed && typeof saved.completed === "object" ? saved.completed : {};
        for (let phaseNumber = 1; phaseNumber < 20; phaseNumber++) {
          if (completed[phaseNumber] && !unlocked.includes(phaseNumber + 1)) unlocked.push(phaseNumber + 1);
        }
        unlocked.sort((a, b) => a - b);
        return {
          unlocked,
          completed,
          bestTimes: saved.bestTimes && typeof saved.bestTimes === "object" ? saved.bestTimes : {},
          checkpoints: saved.checkpoints && typeof saved.checkpoints === "object" ? saved.checkpoints : {},
          current: Number.isInteger(saved.current) ? saved.current : 1,
          gameComplete: saved.gameComplete === true
        };
      }
    } catch (error) {
      console.warn("Could not load saved game progress.", error);
    }
    return { unlocked: [1], completed: {}, bestTimes: {}, checkpoints: {}, current: 1, gameComplete: false };
  }
  let progress = readProgress();
  let activePhase = PHASES.find(phase => phase.phase === progress.current && progress.unlocked.includes(phase.phase)) || PHASES[0];
  progress.current = activePhase.phase;
  const OBJECTIVES = activePhase.objectives.length;
  let PLAYER_START = activePhase.start;
  const platforms = activePhase.platforms.map(platform => ({ ...platform }));
  const bridgeCarriage = { x: 497, y: 402, width: 86, height: 26, kind: "carriage" };
  const collisionPlatforms = [
    ...platforms.filter(platform => !(activePhase.mechanics && activePhase.mechanics.bridgeLesson && platform.kind === "bridge")),
    bridgeCarriage
  ];
  const savedCheckpoint = progress.checkpoints[activePhase.phase];
  const player = {
    x: savedCheckpoint ? savedCheckpoint.x : PLAYER_START.x,
    y: savedCheckpoint ? savedCheckpoint.y : PLAYER_START.y,
    width: 28, height: 39, vx: 0, vy: 0, grounded: false, groundPlatform: null, facing: 1, walkTime: 0
  };
  const collectibles = activePhase.collectibles.map(chime => ({ ...chime, collected: false }));
  const clouds = [
    { x: 100, y: 104, scale: 1.0, speed: 5 },
    { x: 430, y: 174, scale: .72, speed: 8 },
    { x: 782, y: 94, scale: 1.15, speed: 4 },
    { x: 1005, y: 218, scale: .62, speed: 6 },
    { x: 335, y: 70, scale: .48, speed: 3 }
  ];
  const keys = new Set();
  let audioContext = null;
  let masterGain = null;
  let effectsGain = null;
  let musicGain = null;
  let musicNodes = [];
  let audioMuted = false;
  let previousMenuView = "home";
  const state = {
    completed: 0,
    puzzleIndex: 0,
    tutorial: 0,
    tutorialElapsed: 0,
    jumpUsed: false,
    jumpBuffer: 0,
    coyoteTimer: 0,
    windForce: 0,
    spotlightExposure: 0,
    spotlightCooldown: 0,
    snappedCableCycle: -1,
    cableBrokenUntil: 0,
    balancePads: new Set(),
    spotlightEscapeComplete: false,
    bridgeAlignmentComplete: false,
    finalPuzzleSolved: false,
    nextPitchAt: 0,
    checkpoint: savedCheckpoint || { x: PLAYER_START.x, y: PLAYER_START.y, label: "START" },
    winchActive: false,
    tuning: false,
    tuned: false,
    division: activePhase.initialDivision,
    paused: false,
    won: false,
    unlocked: false,
    score: 1000,
    time: 0,
    shake: 0,
    toastTimer: 0,
    lastFrame: 0
  };
  const tutorials = [
    "Welcome to Harpoon Monochord!",
    "Use A and D to move.",
    "Press SPACE to jump.",
    "Move towards the wooden bridge.",
    "Press E near the winch to interact.",
    "Adjust the bridge to divide the string into a 1:2 ratio."
  ];
  function showTutorial(index) {
    state.tutorial = Math.max(0, Math.min(index, tutorials.length - 1));
    ui.tutorialMessage.textContent = state.tutorial === 5 && activePhase.mechanics && activePhase.mechanics.stringLesson
      ? `A shorter string section sounds higher. Tune to ${currentPuzzle().left}:${currentPuzzle().right}.`
      : state.tutorial === 5
        ? `Adjust the bridge to divide the string into a ${currentPuzzle().left}:${currentPuzzle().right} ratio.`
        : tutorials[state.tutorial];
    ui.tutorialStep.textContent = `${String(state.tutorial + 1).padStart(2, "0")} / ${String(tutorials.length).padStart(2, "0")}`;
    state.tutorialElapsed = 0;
  }

  function renderObjectives() {
    ui.objectivesList.replaceChildren();
    ui.objectives = activePhase.objectives.map((objective, index) => {
      const item = document.createElement("li");
      item.className = `objective${index === 0 ? " active" : ""}`;
      item.dataset.objective = String(index);
      const check = document.createElement("span");
      check.className = "objective-check";
      const label = document.createElement("span");
      label.textContent = objective.label;
      if (objective.key) {
        const key = document.createElement("kbd");
        key.textContent = objective.key;
        label.append(" ", key);
      }
      item.append(check, label);
      ui.objectivesList.appendChild(item);
      return item;
    });
  }

  function renderPhaseHeader() {
    ui.phaseMeta.innerHTML = `LEVEL ${activePhase.level} <i>•</i> PHASE ${activePhase.phase} OF ${activePhase.phaseCount}`;
    ui.phaseName.textContent = activePhase.name;
    document.title = `Harpoon Monochord — ${activePhase.name}`;
    renderObjectives();
  }

  function currentPuzzle() {
    return activePhase.puzzles[state.puzzleIndex] || activePhase.target;
  }

  function saveProgress() {
    progress.current = activePhase.phase;
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(progress));
    } catch (error) {
      console.warn("Could not save game progress.", error);
    }
  }

  function saveCheckpoint(x, y, label) {
    state.checkpoint = { x, y, label };
    ui.checkpointStatus.textContent = label;
    progress.checkpoints = progress.checkpoints || {};
    progress.checkpoints[activePhase.phase] = { x, y, label };
    saveProgress();
  }

  function renderLevelGrid() {
    ui.levelGrid.replaceChildren();
    for (const phase of PHASES) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "level-card";
      card.disabled = !progress.unlocked.includes(phase.phase);
      const title = document.createElement("strong");
      title.textContent = `L${phase.level} · P${phase.phase} · ${phase.name}`;
      const count = document.createElement("span");
      count.textContent = progress.completed[phase.phase]
        ? `COMPLETED · BEST ${progress.bestTimes[phase.phase] || "—"} SEC`
        : phase.phase === activePhase.phase ? "CURRENT FLIGHT" : "PLAY PHASE";
      const status = document.createElement("span");
      status.className = "level-status";
      status.textContent = card.disabled ? "LOCKED" : progress.completed[phase.phase] ? "REPLAY" : "UNLOCKED";
      card.append(title, count, status);
      card.addEventListener("click", () => {
        if (!progress.unlocked.includes(phase.phase)) return;
        activePhase = phase;
        progress.current = activePhase.phase;
        restart();
        closeMenu();
        setPrompt(`Now flying ${activePhase.name}.`);
      });
      ui.levelGrid.appendChild(card);
    }
  }

  function showMenuView(name, fromView) {
    if (fromView) previousMenuView = fromView;
    document.querySelectorAll(".menu-view").forEach(view => {
      view.classList.toggle("hidden", view.dataset.menuView !== name);
    });
    if (name === "levels") renderLevelGrid();
    ui.menuOverlay.classList.remove("hidden");
    state.paused = true;
    keys.clear();
  }

  function closeMenu() {
    ui.menuOverlay.classList.add("hidden");
    state.paused = false;
    ui.pauseOverlay.classList.add("hidden");
  }

  function loadPhaseWorld() {
    PLAYER_START = activePhase.start;
    platforms.splice(0, platforms.length, ...activePhase.platforms.map(platform => ({ ...platform })));
    const solidPlatforms = activePhase.mechanics && activePhase.mechanics.bridgeLesson
      ? platforms.filter(platform => platform.kind !== "bridge")
      : platforms;
    collisionPlatforms.splice(0, collisionPlatforms.length, ...solidPlatforms, bridgeCarriage);
    const bridge = platforms.find(platform => platform.kind === "bridge");
    bridgeCarriage.y = bridge.y;
    collectibles.splice(0, collectibles.length, ...activePhase.collectibles.map(chime => ({ ...chime, collected: false })));
  }

  function syncBridgeCarriage() {
    const bridge = platforms.find(platform => platform.kind === "bridge");
    if (activePhase.mechanics && activePhase.mechanics.bridgeLesson) {
      const previousX = bridgeCarriage.x;
      const island = platforms.find(platform => platform.kind === "island" && platform.x > bridge.x);
      bridgeCarriage.width = 160;
      const minX = bridge.x;
      const maxX = island.x - bridgeCarriage.width;
      bridgeCarriage.x = minX + (1 - Math.cos(state.time * .55)) * .5 * (maxX - minX);
      bridgeCarriage.y = bridge.y;
      const riderDelta = bridgeCarriage.x - previousX;
      if (player.groundPlatform === bridgeCarriage) player.x += riderDelta;
      return;
    }
    if (activePhase.movingBridge) {
      const island = platforms.find(platform => platform.kind === "island" && platform.x > bridge.x);
      if (state.cableBrokenUntil > state.time) {
        bridgeCarriage.width = 88;
        bridgeCarriage.x = bridge.x + bridge.width - bridgeCarriage.width / 2;
        bridgeCarriage.y = bridge.y + 32;
        return;
      }
      bridgeCarriage.width = 260;
      const minX = bridge.x + bridge.width - 24;
      const maxX = island.x - bridgeCarriage.width + 24;
      const position = (state.division - .12) / .66;
      bridgeCarriage.x = minX + (maxX - minX) * Math.max(0, Math.min(1, position));
      bridgeCarriage.y = bridge.y;
      return;
    }
    bridgeCarriage.width = 86;
    bridgeCarriage.x = bridge.x + state.division * bridge.width - bridgeCarriage.width / 2;
    bridgeCarriage.y = bridge.y;
  }

  function advanceObjective() {
    if (state.completed >= OBJECTIVES) return;
    const completedIndex = state.completed;
    ui.objectives[state.completed].classList.remove("active");
    ui.objectives[state.completed].classList.add("done");
    state.completed++;
    ui.progressCount.textContent = `${state.completed} / ${OBJECTIVES}`;
    ui.progressFill.style.width = `${(state.completed / OBJECTIVES) * 100}%`;
    if (state.completed < OBJECTIVES) ui.objectives[state.completed].classList.add("active");
    ui.toastMessage.textContent = activePhase.completionMessages[completedIndex];
    ui.objectiveToast.classList.add("visible");
    state.toastTimer = 2.6;
    if (state.completed === OBJECTIVES) completePhase();
  }

  function completePhase() {
    state.won = true;
    state.tuning = false;
    state.score = Math.max(700, state.score - Math.max(0, Math.floor(state.time / 30)) * 10);
    document.getElementById("completion-score").textContent = state.score.toLocaleString("en-US");
    ui.victoryOverlay.classList.remove("hidden");
    const levelComplete = activePhase.phase % 4 === 0;
    ui.victoryKicker.textContent = activePhase.phase === 20
      ? "THE MASTER MONOCHORD SINGS"
      : levelComplete ? `LEVEL ${activePhase.level} COMPLETE` : activePhase.victory.kicker;
    ui.victoryCopy.textContent = activePhase.phase === 20
      ? `All 20 flights complete. You scored ${state.score.toLocaleString("en-US")} points in ${Math.round(state.time)} seconds. The sky-whale's song is yours.`
      : activePhase.victory.message;
    ui.completedPhaseLabel.textContent = `Phase ${activePhase.phase}`;
    ui.scenePrompt.textContent = `Phase ${activePhase.phase} complete. The sky is yours.`;
    progress.completed[activePhase.phase] = true;
    progress.bestTimes[activePhase.phase] = Math.min(progress.bestTimes[activePhase.phase] || Infinity, Math.round(state.time));
    if (activePhase.phase < PHASES.length && !progress.unlocked.includes(activePhase.phase + 1)) {
      progress.unlocked.push(activePhase.phase + 1);
      progress.unlocked.sort((a, b) => a - b);
    }
    if (activePhase.phase === 20) progress.gameComplete = true;
    saveProgress();
    ui.nextPhase.textContent = activePhase.phase === 20 ? "Return to main menu" : "Next Phase";
    renderLevelGrid();
    state.shake = 0;
    playVictorySound();
  }

  function setPrompt(text) { ui.scenePrompt.textContent = text; }

  function ensureAudio() {
    if (audioContext) return;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextConstructor) return;
    try {
      audioContext = new AudioContextConstructor();
      masterGain = audioContext.createGain();
      effectsGain = audioContext.createGain();
      musicGain = audioContext.createGain();
      effectsGain.connect(masterGain);
      musicGain.connect(masterGain);
      masterGain.connect(audioContext.destination);
      applyAudioVolumes();
      const lower = audioContext.createOscillator();
      const upper = audioContext.createOscillator();
      lower.type = "sine";
      upper.type = "sine";
      lower.frequency.value = 110;
      upper.frequency.value = 164.81;
      lower.connect(musicGain);
      upper.connect(musicGain);
      lower.start();
      upper.start();
      musicNodes = [lower, upper];
    } catch (error) {
      console.warn("Could not initialize game audio.", error);
    }
    if (audioContext && audioContext.state === "suspended") {
      audioContext.resume().catch(error => console.warn("Could not resume game audio.", error));
    }
  }

  function applyAudioVolumes() {
    if (!masterGain || !effectsGain || !musicGain) return;
    masterGain.gain.setTargetAtTime(audioMuted ? 0 : Number(ui.masterVolume.value) / 100, audioContext.currentTime, .04);
    effectsGain.gain.setTargetAtTime(Number(ui.sfxVolume.value) / 100, audioContext.currentTime, .04);
    musicGain.gain.setTargetAtTime(Number(ui.musicVolume.value) / 100 * .025, audioContext.currentTime, .08);
  }

  function loadAudioPreferences() {
    try {
      audioMuted = localStorage.getItem("harpoon-monochord-muted") === "true";
      const master = Number(localStorage.getItem("harpoon-monochord-master-volume"));
      const effects = Number(localStorage.getItem("harpoon-monochord-sfx-volume"));
      const music = Number(localStorage.getItem("harpoon-monochord-music-volume"));
      if (Number.isFinite(master) && master >= 0 && master <= 100) ui.masterVolume.value = String(master);
      if (Number.isFinite(effects) && effects >= 0 && effects <= 100) ui.sfxVolume.value = String(effects);
      if (Number.isFinite(music) && music >= 0 && music <= 100) ui.musicVolume.value = String(music);
    } catch (error) {
      console.warn("Could not load audio settings.", error);
    }
    updateAudioSettingLabels();
    updateSoundToggle();
  }

  function updateAudioSettingLabels() {
    ui.masterValue.value = `${ui.masterVolume.value}%`;
    ui.sfxValue.value = `${ui.sfxVolume.value}%`;
    ui.musicValue.value = `${ui.musicVolume.value}%`;
    ui.settingsMute.textContent = audioMuted ? "Unmute all sound" : "Mute all sound";
  }

  function updateSoundToggle() {
    ui.soundToggle.textContent = audioMuted ? "♪×" : "♪";
    ui.soundToggle.setAttribute("aria-label", audioMuted ? "Unmute game sounds" : "Mute game sounds");
    ui.soundToggle.title = audioMuted ? "Unmute game sounds" : "Mute game sounds";
  }

  function playTone(frequency, duration, volume) {
    if (audioMuted || !audioContext || audioContext.state === "closed") return;
    const start = audioContext.currentTime;
    const oscillator = audioContext.createOscillator();
    const envelope = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(frequency, start);
    envelope.gain.setValueAtTime(.0001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + .025);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + duration);
    oscillator.connect(envelope);
    envelope.connect(effectsGain);
    oscillator.start(start);
    oscillator.stop(start + duration + .02);
  }

  function playVictorySound() {
    [523, 659, 784].forEach((frequency, index) => {
      setTimeout(() => playTone(frequency, .32, .035), index * 110);
    });
  }

  function collectNearbyChimes() {
    const centerX = player.x + player.width / 2;
    const centerY = player.y + player.height / 2;
    for (const chime of collectibles) {
      if (chime.collected || Math.hypot(centerX - chime.x, centerY - chime.y) > 24) continue;
      chime.collected = true;
      state.score += 100;
      playTone(659, .18, .04);
      setTimeout(() => playTone(880, .22, .035), 75);
      const collected = collectibles.filter(item => item.collected).length;
      ui.chimeCount.textContent = `${collected} / ${collectibles.length}`;
      setPrompt("A sky chime! Your flight score is up by 100.");
    }
    completeFinalObjectiveIfReady();
  }

  function phaseChallengeReady() {
    const mechanics = activePhase.mechanics;
    if (!mechanics) return true;
    if (mechanics.balanceChallenge && state.balancePads.size < 2) return false;
    if (mechanics.bridgeAlignment && !state.bridgeAlignmentComplete) return false;
    if (mechanics.spotlightEscape && !state.spotlightEscapeComplete) return false;
    return true;
  }

  function completeFinalObjectiveIfReady() {
    if (!state.finalPuzzleSolved || state.completed !== OBJECTIVES - 1 || state.won) return;
    if (phaseChallengeReady()) {
      advanceObjective();
      return;
    }
    const mechanics = activePhase.mechanics || {};
    if (mechanics.balanceChallenge && state.balancePads.size < 2) {
      setPrompt(`Walk across both marked balance plates (${state.balancePads.size}/2), then return to the winch.`);
    } else if (mechanics.bridgeAlignment && !state.bridgeAlignmentComplete) {
      setPrompt("The ratio aligned the bridge. Let the far dock catch you, then jump back onto the moving carriage.");
    } else if (mechanics.spotlightEscape) {
      setPrompt("Cross the spotlight sweep and reach the far dock without being caught.");
    }
  }

  function updatePhaseChallenge(center) {
    const mechanics = activePhase.mechanics || {};
    if (mechanics.bridgeAlignment && state.finalPuzzleSolved && player.grounded
      && player.groundPlatform === bridgeCarriage) {
      state.bridgeAlignmentComplete = true;
      completeFinalObjectiveIfReady();
    }
    if (mechanics.balanceChallenge && player.grounded) {
      const [leftPad, rightPad] = balancePlatePositions();
      if (Math.abs(center - leftPad) < 20) state.balancePads.add(0);
      if (Math.abs(center - rightPad) < 20) state.balancePads.add(1);
      ui.hazardStatus.textContent = `BALANCE PLATES · ${state.balancePads.size} / 2`;
      completeFinalObjectiveIfReady();
    }
    if (mechanics.spotlightEscape && center > activePhase.landmarks.assemblyX + 30
      && state.spotlightExposure < .25) {
      state.spotlightEscapeComplete = true;
      completeFinalObjectiveIfReady();
    }
  }

  function balancePlatePositions() {
    return [activePhase.landmarks.bridgeLeft + 52, activePhase.landmarks.bridgeRight - 52];
  }

  function tryJump() {
    if (state.tuning || (!player.grounded && state.coyoteTimer <= 0)) return false;
    player.vy = -WORLD.jumpSpeed;
    player.grounded = false;
    player.groundPlatform = null;
    state.coyoteTimer = 0;
    state.jumpBuffer = 0;
    state.jumpUsed = true;
    playTone(440, .12, .025);
    if (state.completed === 1 && state.tutorial < 2) showTutorial(2);
    setPrompt("Nice and easy — land on the wooden bridge.");
    return true;
  }

  function targetNearWinch() {
    const activeWinch = currentPuzzle().winch || activePhase.winch;
    return Math.abs((player.x + player.width / 2) - (activeWinch.x + 22)) < 70
      && Math.abs(player.y + player.height - activePhase.winch.y) < 85;
  }

  function updateRatio() {
    const left = Math.max(1, Math.round(state.division * 300));
    const right = Math.max(1, Math.round((1 - state.division) * 300));
    const gcd = greatestCommonDivisor(left, right);
    const target = currentPuzzle();
    const ratioText = state.tuned
      ? `${target.left} <span>:</span> ${target.right}`
      : `${Math.round(left / gcd)} <span>:</span> ${Math.round(right / gcd)}`;
    ui.targetRatio.innerHTML = `${target.left} <span>:</span> ${target.right}`;
    ui.meterTarget.style.left = `calc(${target.left / (target.left + target.right) * 100}% - 5px)`;
    ui.winchStatus.dataset.puzzle = `STRING ${state.puzzleIndex + 1} / ${activePhase.puzzles.length}`;
    ui.currentRatio.innerHTML = ratioText;
    ui.meterKnob.style.left = `${state.division * 100}%`;
    ui.stringMeter.classList.toggle("tuned", state.tuned);
  }

  function greatestCommonDivisor(a, b) {
    while (b) [a, b] = [b, a % b];
    return a;
  }

  function activateWinch() {
    if (!state.winchActive) {
      state.winchActive = true;
      state.tuning = true;
      playTone(294, .2, .035);
      setTimeout(() => playTone(440, .24, .03), 100);
      ui.winchStatus.textContent = `STRING ${state.puzzleIndex + 1} / ${activePhase.puzzles.length} · TUNE WITH A / D`;
      document.querySelector(".winch-status").classList.add("active");
      advanceObjective();
      showTutorial(5);
      setPrompt(activePhase.mechanics && activePhase.mechanics.stringLesson
        ? "Listen to the vibrating string: a shorter section makes a higher note."
        : "A / D adjusts the bridge. Line up the green guide, then press E.");
      return;
    }
    if (!state.tuning) {
      state.tuning = true;
      setPrompt("A / D adjusts the bridge. Line up the green guide, then press E.");
      return;
    }
    if (state.tuned) {
      state.tuning = false;
      playTone(523, .35, .04);
      setTimeout(() => playTone(659, .35, .035), 110);
      const lockedPuzzle = currentPuzzle();
      ui.winchStatus.textContent = `STRING LOCKED · ${lockedPuzzle.left} : ${lockedPuzzle.right}`;
      if (state.puzzleIndex + 1 < activePhase.puzzles.length) {
        state.puzzleIndex++;
        state.division = activePhase.initialDivision;
        state.tuned = false;
        updateRatio();
        ui.winchStatus.textContent = `STRING ${state.puzzleIndex + 1} / ${activePhase.puzzles.length} READY · PRESS E`;
        setPrompt(`String ${state.puzzleIndex + 1} is tuned. Press E to activate the next monochord.`);
      } else {
        state.finalPuzzleSolved = true;
        completeFinalObjectiveIfReady();
        if (!state.won && phaseChallengeReady()) setPrompt("Beautifully tuned. The sky-whale sings along.");
      }
    } else {
      const target = currentPuzzle();
      setPrompt(`Not quite! Follow the green guide to find the ${target.left} : ${target.right} sweet spot.`);
    }
  }

  function restart() {
    loadPhaseWorld();
    renderPhaseHeader();
    state.completed = 0;
    state.puzzleIndex = 0;
    state.spotlightExposure = 0;
    state.spotlightCooldown = 0;
    state.snappedCableCycle = -1;
    state.cableBrokenUntil = 0;
    state.balancePads.clear();
    state.bridgeAlignmentComplete = false;
    state.spotlightEscapeComplete = false;
    state.finalPuzzleSolved = false;
    state.nextPitchAt = 0;
    state.jumpUsed = false;
    state.jumpBuffer = 0;
    state.coyoteTimer = 0;
    state.winchActive = false;
    state.tuning = false;
    state.tuned = false;
    state.division = activePhase.initialDivision;
    state.checkpoint = { x: PLAYER_START.x, y: PLAYER_START.y, label: "START" };
    delete progress.checkpoints[activePhase.phase];
    ui.checkpointStatus.textContent = "START";
    ui.hazardStatus.textContent = "CLEAR";
    state.paused = false;
    state.won = false;
    state.time = 0;
    state.toastTimer = 0;
    state.score = 1000;
    collectibles.forEach(chime => { chime.collected = false; });
    ui.chimeCount.textContent = `0 / ${collectibles.length}`;
    state.tutorialElapsed = 0;
    keys.clear();
    player.x = PLAYER_START.x;
    player.y = PLAYER_START.y;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.groundPlatform = null;
    player.facing = 1;
    ui.objectives.forEach((item, index) => {
      item.classList.toggle("active", index === 0);
      item.classList.remove("done");
    });
    ui.progressCount.textContent = `0 / ${OBJECTIVES}`;
    ui.progressFill.style.width = "0%";
    document.querySelector(".winch-status").classList.remove("active");
    ui.winchStatus.textContent = "WINCH STANDBY";
    ui.pauseOverlay.classList.add("hidden");
    ui.victoryOverlay.classList.add("hidden");
    ui.objectiveToast.classList.remove("visible");
    ui.toastMessage.textContent = "";
    ui.unlockMessage.classList.add("hidden");
    ui.nextPhase.textContent = "Next Phase";
    ui.nextPhase.disabled = false;
    ui.nextPhase.style.opacity = "";
    showTutorial(0);
    updateRatio();
    syncBridgeCarriage();
    setPrompt("A gentle breeze carries you into the clouds.");
    saveProgress();
  }

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) event.preventDefault();
    if (key === "escape" && !ui.menuOverlay.classList.contains("hidden")) {
      closeMenu();
      return;
    }
    if (key === "escape" && !event.repeat && !state.won) {
      state.paused = !state.paused;
      ui.pauseOverlay.classList.toggle("hidden", !state.paused);
      if (state.paused) keys.clear();
      return;
    }
    if ((key === "r") && !event.repeat) { restart(); return; }
    if (state.paused || state.won || event.repeat) return;
    keys.add(key);
    if (["a", "d", "arrowleft", "arrowright", "arrowup", "w", " ", "e"].includes(key)) ensureAudio();
    if (["arrowup", "w", " "].includes(key) && !state.tuning) {
      state.jumpBuffer = JUMP_BUFFER_DURATION;
      tryJump();
    }
    if (key === "e") {
      if (activePhase.hazards.cable && state.cableBrokenUntil > state.time) {
        setPrompt("The winch cable is snapped. Wait for the bridge to recover.");
      } else if (state.completed >= 3 && targetNearWinch()) activateWinch();
      else if (state.completed < 3) setPrompt("Follow the path to the monochord winch.");
      else setPrompt("Move a little closer to the winch to interact.");
    }
  }

  function handleKeyUp(event) { keys.delete(event.key.toLowerCase()); }

  function update(dt) {
    if (state.paused) return;

    state.time += dt;
    state.windForce = Math.sin(state.time * .42) * activePhase.windStrength;
    if (activePhase.mechanics && activePhase.mechanics.storm) state.windForce += Math.sin(state.time * 1.7) * 25;
    ui.windArrow.textContent = state.windForce > 1.5 ? "→" : state.windForce < -1.5 ? "←" : "·";
    ui.windState.textContent = activePhase.mechanics && activePhase.mechanics.storm && Math.abs(state.windForce) > 34
      ? "STORM GUST"
      : Math.abs(state.windForce) > 5 ? "GENTLE BREEZE" : "CALM AIR";
    state.jumpBuffer = Math.max(0, state.jumpBuffer - dt);
    state.coyoteTimer = player.grounded
      ? COYOTE_DURATION
      : Math.max(0, state.coyoteTimer - dt);
    state.tutorialElapsed += dt;
    if (state.toastTimer > 0) {
      state.toastTimer -= dt;
      if (state.toastTimer <= 0) ui.objectiveToast.classList.remove("visible");
    }
    if (state.tutorial === 0 && state.tutorialElapsed > 2.8) showTutorial(1);
    clouds.forEach(cloud => {
      cloud.x += cloud.speed * dt;
      if (cloud.x > WORLD.width + 120) cloud.x = -150;
    });

    if (state.won) {
      state.shake = Math.max(0, state.shake - dt);
      return;
    }
    updateHazards(dt);
    if (activePhase.movingBridge) syncBridgeCarriage();

    if (state.tuning) {
      const direction = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
      if (direction !== 0) {
        const previousX = bridgeCarriage.x;
        state.division = Math.max(.12, Math.min(.78, state.division + direction * dt * .34));
        syncBridgeCarriage();
        if (player.groundPlatform === bridgeCarriage) player.x += bridgeCarriage.x - previousX;
        const ratio = state.division / (1 - state.division);
        const target = currentPuzzle();
        const targetRatio = target.left / target.right;
        state.tuned = Math.abs(ratio - targetRatio) <= .045;
        if (activePhase.mechanics && activePhase.mechanics.stringLesson && state.time >= state.nextPitchAt) {
          playTone(196 / Math.min(state.division, 1 - state.division), .09, .018);
          state.nextPitchAt = state.time + .14;
        }
        if (state.tuned) setPrompt(`That's the ${target.left} : ${target.right} sweet spot! Press E to lock it in.`);
        else if (state.tutorial === 5) setPrompt("Follow the green marker. A moves the division left; D moves it right.");
        updateRatio();
      }
      player.vx = 0;
      return;
    }
    if (state.jumpBuffer > 0) tryJump();

    const horizontal = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    if (activePhase.mechanics && activePhase.mechanics.bridgeLesson
      && player.grounded && player.groundPlatform === bridgeCarriage && horizontal === 0) player.vx = 0;
    const windAssist = horizontal !== 0 || !player.grounded ? state.windForce : 0;
    const targetSpeed = horizontal * WORLD.moveSpeed + windAssist;
    const acceleration = player.grounded ? 1550 : 850;
    const speedDelta = targetSpeed - player.vx;
    player.vx += Math.sign(speedDelta) * Math.min(Math.abs(speedDelta), acceleration * dt);
    if (horizontal) {
      player.facing = horizontal > 0 ? 1 : -1;
      player.walkTime += dt * 10;
    }
    player.x = Math.max(0, Math.min(WORLD.width - player.width, player.x + player.vx * dt));

    const previousBottom = player.y + player.height;
    const wasGrounded = player.grounded;
    const previousGroundPlatform = player.groundPlatform;
    player.vy += WORLD.gravity * dt;
    player.y += player.vy * dt;
    player.grounded = false;
    player.groundPlatform = null;
    for (const platform of collisionPlatforms) {
      const overlapsX = player.x + player.width > platform.x && player.x < platform.x + platform.width;
      const crossedTop = previousBottom <= platform.y && player.y + player.height >= platform.y;
      const staysOnPlatform = wasGrounded && previousGroundPlatform === platform
        && Math.abs(previousBottom - platform.y) <= 18;
      if (overlapsX && (crossedTop || staysOnPlatform) && player.vy >= 0) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.grounded = true;
        player.groundPlatform = platform;
      }
    }
    if (!wasGrounded && player.grounded && player.vy === 0) playTone(220, .08, .018);
    if (player.y > WORLD.height + 80) {
      player.x = state.checkpoint.x;
      player.y = state.checkpoint.y;
      player.vy = 0;
      player.groundPlatform = null;
      state.score = Math.max(700, state.score - 50);
      setPrompt(`The clouds caught you. Back to ${state.checkpoint.label.toLowerCase()}.`);
    }

    collectNearbyChimes();
    const center = player.x + player.width / 2;
    updatePhaseChallenge(center);
    if (state.completed === 0 && center > activePhase.landmarks.exploreX) {
      advanceObjective();
      showTutorial(1);
      setPrompt(activePhase.mechanics && activePhase.mechanics.bridgeLesson
        ? "A bridge shuttle is moving across the gap. Jump aboard and ride it to the far dock."
        : "Lovely. The bridge is just a little hop away.");
    }
    if (state.completed === 1 && state.jumpUsed && player.grounded
      && player.y + player.height <= activePhase.landmarks.bridgeTop
      && center >= activePhase.landmarks.bridgeLeft && center <= activePhase.landmarks.bridgeRight) {
      if (!(activePhase.mechanics && activePhase.mechanics.bridgeLesson)) {
        saveCheckpoint(activePhase.landmarks.checkpointX, activePhase.landmarks.bridgeTop - player.height, "WOODEN BRIDGE");
      }
      advanceObjective();
      showTutorial(4);
      setPrompt(activePhase.mechanics && activePhase.mechanics.bridgeLesson
        ? "Bridge shuttle boarded! Ride it to the far dock."
        : "Bridge reached! Your checkpoint is saved here.");
    }
    if (state.completed === 2 && center > activePhase.landmarks.assemblyX) {
      if (activePhase.mechanics && activePhase.mechanics.bridgeLesson) {
        const farIsland = platforms.find(platform => platform.kind === "island" && platform.x > activePhase.landmarks.bridgeRight);
        saveCheckpoint(farIsland.x + 20, farIsland.y - player.height, "CLOUD DOCK");
      }
      advanceObjective();
      showTutorial(4);
      setPrompt("The winch is right here. Press E to wake it up.");
    }

    const region = activePhase.mechanics && activePhase.mechanics.bridgeLesson && player.groundPlatform === bridgeCarriage
      ? "BRIDGE SHUTTLE"
      : player.y + player.height <= 410 ? "WOODEN BRIDGE" : center > 755 ? "CLOUD DOCK" : center > 270 ? "ISLAND'S EDGE" : "STARTING ISLAND";
    ui.playerPosition.textContent = `${region} · ${Math.round(center)}`;
    ui.altitude.textContent = String(Math.max(0, Math.floor((WORLD.height - player.y - player.height) / 10))).padStart(2, "0");
    if (state.completed === 1 && state.jumpUsed && player.grounded && state.tutorial === 2) {
      showTutorial(3);
    }
    if (state.completed === 1 && player.grounded && state.jumpUsed && player.x < activePhase.landmarks.bridgeLeft - 15) setPrompt("Try jumping right onto the wooden bridge.");
    if (state.completed === 2 && player.x < activePhase.landmarks.bridgeRight + 30) setPrompt("Keep heading right along the wooden bridge.");
  }

  function respawnAtCheckpoint(message, penalty) {
    player.x = state.checkpoint.x;
    player.y = state.checkpoint.y;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.groundPlatform = null;
    state.score = Math.max(0, state.score - penalty);
    state.shake = .24;
    setPrompt(message);
  }

  function spotlightBeams() {
    const count = activePhase.mechanics && activePhase.mechanics.spotlightCount || 1;
    return Array.from({ length: count }, (_, index) => {
      if (index === 0) {
        return { x: 620, y: 112, angle: Math.PI / 2 + Math.sin(state.time * .46) * .68 };
      }
      return { x: 430, y: 96, angle: Math.PI / 2 + Math.sin(state.time * .39 + Math.PI) * .78 };
    });
  }

  function updateHazards(dt) {
    if (activePhase.hazards.spotlight) {
      state.spotlightCooldown = Math.max(0, state.spotlightCooldown - dt);
      const illuminated = spotlightBeams().some(beam => {
        const beamX = player.x + player.width / 2 - beam.x;
        const beamY = player.y + player.height / 2 - beam.y;
        const distance = Math.hypot(beamX, beamY);
        const direction = Math.atan2(beamY, beamX);
        const difference = Math.atan2(Math.sin(direction - beam.angle), Math.cos(direction - beam.angle));
        return distance < 390 && Math.abs(difference) < .16;
      });
      state.spotlightExposure = illuminated ? state.spotlightExposure + dt : Math.max(0, state.spotlightExposure - dt * 1.2);
      ui.hazardStatus.textContent = illuminated ? "SPOTLIGHT · HIDE" : "SPOTLIGHT SWEEP";
      if (state.spotlightExposure > .8 && state.spotlightCooldown === 0) {
        respawnAtCheckpoint("The watchtower spotted you. Take cover before crossing the light.", 40);
        state.spotlightExposure = 0;
        state.spotlightCooldown = 2.5;
      }
    }

    if (activePhase.hazards.cable) {
      const cycle = Math.floor(state.time / 14);
      const cycleTime = state.time % 14;
      ui.hazardStatus.textContent = cycleTime >= 8.5 && cycleTime < 11.6 ? "CABLE TENSION · MOVE!" : "WINCH CABLE STABLE";
      if (state.cableBrokenUntil && state.time >= state.cableBrokenUntil) {
        state.cableBrokenUntil = 0;
        ui.winchStatus.textContent = state.winchActive ? "WINCH RESET · PRESS E" : "WINCH STANDBY";
        setPrompt("The bridge cable is repaired. Cross on the next safe beat.");
      }
      if (cycleTime >= 11.6 && state.snappedCableCycle !== cycle) {
        state.snappedCableCycle = cycle;
        state.cableBrokenUntil = state.time + activePhase.mechanics.cableRecovery;
        state.tuning = false;
        syncBridgeCarriage();
        respawnAtCheckpoint("Cable snap! The bridge is recovering; try again on the next safe beat.", 60);
        ui.hazardStatus.textContent = "CABLE SNAPPED · BRIDGE DROPPED";
      }
    }
  }

  function drawSky() {
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD.height);
    sky.addColorStop(0, activePhase.sky.top);
    sky.addColorStop(.52, activePhase.sky.middle);
    sky.addColorStop(1, activePhase.sky.bottom);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WORLD.width, WORLD.height);

    const sunlight = ctx.createRadialGradient(915, 106, 4, 915, 106, 340);
    sunlight.addColorStop(0, "rgba(255,245,206,.65)");
    sunlight.addColorStop(1, "rgba(255,245,206,0)");
    ctx.fillStyle = sunlight;
    ctx.fillRect(570, 0, 530, 450);
    drawSun(925, 104);
    drawDistantIslands();
    clouds.forEach(drawCloud);
    drawWhale();
  }

  function drawHazards() {
    if (activePhase.mechanics && activePhase.mechanics.storm) {
      ctx.save();
      ctx.strokeStyle = "rgba(222,239,238,.34)";
      ctx.lineWidth = 2;
      for (let index = 0; index < 7; index++) {
        const x = (index * 177 + state.time * state.windForce * .8 + WORLD.width) % (WORLD.width + 140) - 70;
        const y = 110 + index * 51;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.quadraticCurveTo(x + 24, y - 5, x + 45, y + 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (activePhase.hazards.spotlight) {
      const spread = .19;
      spotlightBeams().forEach((beam, index) => {
        ctx.save();
        ctx.fillStyle = index === 0
          ? `rgba(255,244,181,${state.spotlightExposure > 0 ? .2 : .13})`
          : "rgba(184,221,235,.13)";
        ctx.beginPath();
        ctx.moveTo(beam.x, beam.y);
        ctx.lineTo(beam.x + Math.cos(beam.angle - spread) * 405, beam.y + Math.sin(beam.angle - spread) * 405);
        ctx.lineTo(beam.x + Math.cos(beam.angle + spread) * 405, beam.y + Math.sin(beam.angle + spread) * 405);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = index === 0 ? "rgba(255,246,202,.55)" : "rgba(218,244,255,.45)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(beam.x, beam.y);
        ctx.lineTo(beam.x + Math.cos(beam.angle) * 52, beam.y + Math.sin(beam.angle) * 52);
        ctx.stroke();
        ctx.fillStyle = index === 0 ? "#637b77" : "#6e838f";
        ctx.fillRect(beam.x - 10, beam.y - 5, 20, 10);
        ctx.fillStyle = index === 0 ? "#f4e5ac" : "#d9eff7";
        ctx.beginPath();
        ctx.arc(beam.x, beam.y, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
    }

    if (activePhase.hazards.cable) {
      const bridge = platforms.find(platform => platform.kind === "bridge");
      const cycleTime = state.time % 14;
      const tense = cycleTime >= 8.5 && cycleTime < 11.6;
      ctx.save();
      ctx.strokeStyle = tense && Math.sin(state.time * 17) > 0 ? "#cb8068" : "#7d7764";
      ctx.lineWidth = tense ? 2.5 : 1.5;
      ctx.beginPath();
      ctx.moveTo(bridge.x + bridge.width * .58, bridge.y + 3);
      if (cycleTime < 11.6) {
        ctx.lineTo(activePhase.winch.x, activePhase.winch.y - 50);
      } else {
        ctx.lineTo(activePhase.winch.x - 12, activePhase.winch.y - 25);
        ctx.moveTo(activePhase.winch.x + 12, activePhase.winch.y - 25);
        ctx.lineTo(activePhase.winch.x, activePhase.winch.y);
      }
      ctx.stroke();
      ctx.restore();
    }

    if (activePhase.hazards.weight) {
      const bob = Math.sin(state.time * .8) * 5;
      ctx.save();
      ctx.strokeStyle = "#856e50";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(260, 265);
      ctx.lineTo(260, 322 + bob);
      ctx.stroke();
      ctx.fillStyle = "#bf9b68";
      ctx.beginPath();
      ctx.arc(260, 333 + bob, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#e7d2a6";
      ctx.beginPath();
      ctx.arc(257, 330 + bob, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawSun(x, y) {
    ctx.save();
    ctx.globalAlpha = .68;
    ctx.fillStyle = "#fff1bd";
    ctx.beginPath();
    ctx.arc(x, y, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = .19;
    ctx.beginPath();
    ctx.arc(x, y, 51, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawCloud(cloud) {
    const x = cloud.x, y = cloud.y, s = cloud.scale;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = "rgba(255,255,255,.68)";
    ctx.beginPath();
    ctx.ellipse(0, 10, 52, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(-28, 4, 25, 20, 0, 0, Math.PI * 2);
    ctx.ellipse(0, -6, 32, 29, 0, 0, Math.PI * 2);
    ctx.ellipse(31, 4, 25, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawDistantIslands() {
    const island = (x, y, s, shade) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ctx.fillStyle = shade;
      ctx.beginPath();
      ctx.moveTo(-92, 0);
      ctx.quadraticCurveTo(-78, -21, -48, -15);
      ctx.quadraticCurveTo(-28, -41, 1, -22);
      ctx.quadraticCurveTo(41, -38, 63, -13);
      ctx.quadraticCurveTo(91, -15, 98, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(76,120,110,.48)";
      ctx.beginPath();
      ctx.moveTo(-83, 4);
      ctx.lineTo(-53, 18);
      ctx.lineTo(-39, 43);
      ctx.lineTo(-10, 25);
      ctx.lineTo(10, 51);
      ctx.lineTo(40, 20);
      ctx.lineTo(74, 6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };
    island(187, 337, .82, "rgba(151,187,172,.48)");
    island(638, 315, .58, "rgba(168,196,177,.42)");
    island(1015, 358, .9, "rgba(142,178,164,.48)");
  }

  function drawWhale() {
    const bob = Math.sin(state.time * .5) * 5;
    ctx.save();
    ctx.translate(535, 252 + bob);
    if (activePhase.level === 5) ctx.scale(1.2, 1.2);
    ctx.globalAlpha = activePhase.level === 5 ? .62 : .53;
    ctx.fillStyle = "#6b9b9d";
    ctx.beginPath();
    ctx.ellipse(0, 0, 143, 49, -.035, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(132, -3);
    ctx.quadraticCurveTo(176, -43, 175, -54);
    ctx.quadraticCurveTo(209, -33, 187, 1);
    ctx.quadraticCurveTo(207, 32, 173, 53);
    ctx.quadraticCurveTo(173, 26, 132, 8);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(-27, 38);
    ctx.quadraticCurveTo(-5, 87, 41, 73);
    ctx.quadraticCurveTo(10, 54, 2, 36);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#d5b59c";
    ctx.beginPath();
    ctx.ellipse(-45, 28, 49, 8, .06, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#294f5a";
    ctx.beginPath();
    ctx.arc(107, -12, 3.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,.36)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -42);
    ctx.quadraticCurveTo(0, -68, -11, -76);
    ctx.moveTo(5, -42);
    ctx.quadraticCurveTo(19, -63, 23, -67);
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,.34)";
    for (let i = 0; i < 3; i++) {
      const bubbleY = -80 - ((state.time * 17 + i * 18) % 38);
      ctx.beginPath();
      ctx.arc(-7 + i * 11, bubbleY, 2 + i % 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawPlatform(platform) {
    if (activePhase.mechanics && activePhase.mechanics.bridgeLesson && platform.kind === "bridge") {
      ctx.strokeStyle = "#806c52";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(platform.x, platform.y + 5);
      ctx.lineTo(platform.x + platform.width, platform.y + 5);
      ctx.moveTo(platform.x, platform.y + 16);
      ctx.lineTo(platform.x + platform.width, platform.y + 16);
      ctx.moveTo(platform.x + 10, platform.y + 5);
      ctx.lineTo(platform.x + 10, platform.y - 28);
      ctx.moveTo(platform.x + platform.width - 10, platform.y + 5);
      ctx.lineTo(platform.x + platform.width - 10, platform.y - 28);
      ctx.stroke();
      for (let x = platform.x + 24; x < platform.x + platform.width; x += 32) {
        ctx.strokeStyle = "#ad9369";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x, platform.y + 5);
        ctx.lineTo(x, platform.y + 16);
        ctx.stroke();
      }
      return;
    }
    if (platform.kind === "island" || platform.kind === "destination") {
      ctx.fillStyle = "#788b68";
      ctx.beginPath();
      ctx.moveTo(platform.x, platform.y + 2);
      ctx.quadraticCurveTo(platform.x + 46, platform.y - 13, platform.x + 100, platform.y - 5);
      ctx.quadraticCurveTo(platform.x + 160, platform.y - 20, platform.x + 218, platform.y - 3);
      ctx.quadraticCurveTo(platform.x + 278, platform.y - 13, platform.x + platform.width, platform.y + 3);
      ctx.lineTo(platform.x + platform.width, platform.y + 18);
      ctx.lineTo(platform.x, platform.y + 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = platform.kind === "destination" ? "#ad9369" : "#c2a77b";
      ctx.beginPath();
      ctx.moveTo(platform.x, platform.y + 10);
      ctx.quadraticCurveTo(platform.x + platform.width * .42, platform.y + 4, platform.x + platform.width, platform.y + 11);
      ctx.lineTo(platform.x + platform.width, platform.y + 24);
      ctx.lineTo(platform.x, platform.y + 24);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#9c8768";
      ctx.beginPath();
      ctx.moveTo(platform.x + 18, platform.y + 21);
      ctx.lineTo(platform.x + 50, platform.y + 77);
      ctx.lineTo(platform.x + 84, platform.y + 89);
      ctx.lineTo(platform.x + 108, platform.y + 46);
      ctx.lineTo(platform.x + 154, platform.y + 85);
      ctx.lineTo(platform.x + 188, platform.y + 44);
      ctx.lineTo(platform.x + 218, platform.y + 93);
      ctx.lineTo(platform.x + 260, platform.y + 28);
      ctx.lineTo(platform.x + 290, platform.y + 76);
      ctx.lineTo(platform.x + 320, platform.y + 30);
      ctx.lineTo(platform.x + platform.width - 15, platform.y + 25);
      ctx.lineTo(platform.x + platform.width - 15, platform.y + 110);
      ctx.lineTo(platform.x + 12, platform.y + 110);
      ctx.closePath();
      ctx.fill();
      drawGrassAndFlowers(platform);
      drawIslandStones(platform);
      return;
    }

    ctx.fillStyle = "rgba(66,72,61,.19)";
    ctx.fillRect(platform.x + 7, platform.y + 15, platform.width - 14, 11);
    ctx.fillStyle = "#98734d";
    ctx.fillRect(platform.x, platform.y + 5, platform.width, 13);
    ctx.fillStyle = "#bf9662";
    ctx.fillRect(platform.x, platform.y, platform.width, 9);
    ctx.fillStyle = "#d7b17a";
    ctx.fillRect(platform.x + 2, platform.y + 1, platform.width - 4, 3);
    for (let x = platform.x + 24; x < platform.x + platform.width; x += 38) {
      ctx.strokeStyle = "rgba(118,84,53,.42)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x, platform.y + 2);
      ctx.lineTo(x, platform.y + 8);
      ctx.stroke();
      ctx.fillStyle = "#74593e";
      ctx.beginPath();
      ctx.arc(x + 2, platform.y + 4, 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    drawBridgeSupports(platform);
  }

  function drawBridgeCarriage() {
    const x = bridgeCarriage.x;
    const y = bridgeCarriage.y;
    ctx.fillStyle = "rgba(57,62,54,.22)";
    ctx.fillRect(x + 4, y + 9, bridgeCarriage.width - 8, 8);
    ctx.fillStyle = "#a77d50";
    ctx.fillRect(x, y + 1, bridgeCarriage.width, 8);
    ctx.fillStyle = "#d8b27d";
    ctx.fillRect(x + 2, y + 1, bridgeCarriage.width - 4, 3);
    ctx.fillStyle = "#806243";
    ctx.beginPath();
    ctx.arc(x + 8, y + 5, 1.5, 0, Math.PI * 2);
    ctx.arc(x + bridgeCarriage.width - 8, y + 5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#97764f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 11);
    ctx.lineTo(x + 12, y + 16);
    ctx.moveTo(x + bridgeCarriage.width - 12, y + 11);
    ctx.lineTo(x + bridgeCarriage.width - 12, y + 16);
    ctx.stroke();
  }

  function drawBalancePlates() {
    if (!activePhase.mechanics || !activePhase.mechanics.balanceChallenge) return;
    const bridge = platforms.find(platform => platform.kind === "bridge");
    const y = bridge.y;
    balancePlatePositions().forEach((x, index) => {
      const active = state.balancePads.has(index);
      ctx.fillStyle = active ? "rgba(110,164,132,.3)" : "rgba(90,84,66,.2)";
      ctx.beginPath();
      ctx.ellipse(x, y + 2, 22, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = active ? "#7eb28e" : "#b59a6c";
      ctx.fillRect(x - 15, y - 4, 30, 5);
      ctx.fillStyle = active ? "#e1f4d9" : "#ddc99f";
      ctx.beginPath();
      ctx.arc(x, y - 7, 3, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawGrassAndFlowers(platform) {
    const start = platform.x < 0 ? 9 : 14;
    const end = platform.width - 10;
    for (let offset = start; offset < end; offset += 25) {
      const x = platform.x + offset;
      const y = platform.y + Math.sin(offset * .08) * 2;
      const h = 5 + Math.abs(Math.sin(offset * .35)) * 8;
      ctx.strokeStyle = offset % 3 === 0 ? "#668a66" : "#8b9b65";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.quadraticCurveTo(x + 1, y - h * .55, x - 3, y - h);
      ctx.moveTo(x + 1, y);
      ctx.quadraticCurveTo(x + 3, y - h * .6, x + 5, y - h * .9);
      ctx.stroke();
      if (offset % 4 === 1) {
        ctx.fillStyle = "#e7bb9c";
        ctx.beginPath();
        ctx.arc(x + 3, y - h, 2.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#f4dfb1";
        ctx.beginPath();
        ctx.arc(x + 3, y - h, .8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawIslandStones(platform) {
    ctx.fillStyle = "#9b896d";
    for (let i = 0; i < 9; i++) {
      const x = platform.x + 28 + i * 43;
      const y = platform.y + 35 + (i % 3) * 19;
      ctx.beginPath();
      ctx.ellipse(x, y, 5 + (i % 3), 3 + (i % 2), -.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBridgeSupports(platform) {
    ctx.strokeStyle = "#896846";
    ctx.lineWidth = 5;
    for (const x of [platform.x + 26, platform.x + platform.width - 27]) {
      ctx.beginPath();
      ctx.moveTo(x, platform.y + 16);
      ctx.lineTo(x - 9, platform.y + 59);
      ctx.moveTo(x, platform.y + 16);
      ctx.lineTo(x + 9, platform.y + 59);
      ctx.stroke();
    }
    ctx.strokeStyle = "rgba(217,180,123,.7)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(platform.x + 37, platform.y + 23);
    ctx.lineTo(platform.x + platform.width - 37, platform.y + 23);
    ctx.stroke();
  }

  function drawWinch() {
    const { x, y } = activePhase.winch;
    ctx.save();
    ctx.translate(x, y);

    ctx.fillStyle = "rgba(46,70,65,.14)";
    ctx.beginPath();
    ctx.ellipse(0, 1, 38, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#916d4a";
    ctx.fillRect(-6, -52, 12, 51);
    ctx.fillStyle = "#c39a66";
    ctx.fillRect(-3, -48, 4, 44);
    ctx.fillStyle = "#795e43";
    ctx.fillRect(-17, -45, 34, 7);
    ctx.fillStyle = "#d0aa72";
    ctx.beginPath();
    ctx.arc(-13, -42, 3.5, 0, Math.PI * 2);
    ctx.arc(13, -42, 3.5, 0, Math.PI * 2);
    ctx.fill();

    const leftAnchor = -25;
    const rightAnchor = 25;
    const split = leftAnchor + (rightAnchor - leftAnchor) * state.division;
    const vibration = state.winchActive ? Math.sin(state.time * 32) * 3 : 0;
    for (let stringIndex = 0; stringIndex < activePhase.puzzles.length; stringIndex++) {
      const stringY = -60 - stringIndex * 12;
      const activeString = stringIndex === state.puzzleIndex;
      ctx.strokeStyle = activeString && state.tuned ? "#72aa87" : activeString && state.winchActive ? "#d28e62" : "#c9ab7c";
      ctx.lineWidth = activeString ? 2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(leftAnchor, stringY);
      for (let i = 1; i < 12; i++) {
        const t = i / 12;
        const wave = state.winchActive && activeString ? Math.sin(state.time * 33 - i * .72) * vibration * Math.sin(Math.PI * t) : 0;
        ctx.lineTo(leftAnchor + (rightAnchor - leftAnchor) * t, stringY + wave);
      }
      ctx.lineTo(rightAnchor, stringY);
      ctx.stroke();
      ctx.fillStyle = activeString ? "#fff0bc" : "#e5d6b7";
      ctx.font = "7px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText(String(stringIndex + 1), 0, stringY - 5);
    }

    ctx.strokeStyle = "#836444";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-6, -42);
    ctx.lineTo(-24, -61);
    ctx.moveTo(6, -42);
    ctx.lineTo(24, -61);
    ctx.stroke();
    ctx.fillStyle = "#e8d0a6";
    ctx.beginPath();
    ctx.arc(-25, -61, 4, 0, Math.PI * 2);
    ctx.arc(25, -61, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = state.tuned ? "#78ad8a" : "#c18e57";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(split, -60);
    ctx.lineTo(split, -34);
    ctx.stroke();
    ctx.fillStyle = state.tuned ? "#82b796" : "#e2b474";
    ctx.beginPath();
    ctx.arc(split, -61, 5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#9a7651";
    ctx.beginPath();
    ctx.arc(0, -40, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#d9b37c";
    ctx.beginPath();
    ctx.arc(0, -40, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#886945";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, -40);
    ctx.lineTo(12, -33);
    ctx.stroke();
    ctx.fillStyle = "#d1aa73";
    ctx.beginPath();
    ctx.arc(13, -32, 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#7a7862";
    ctx.beginPath();
    ctx.ellipse(0, -5, 39, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#9d9677";
    ctx.beginPath();
    ctx.ellipse(0, -8, 43, 7, 0, Math.PI * 1.05, Math.PI * 1.95);
    ctx.fill();
    ctx.restore();

    if (state.completed === 2 && !state.winchActive) {
      const pulse = (Math.sin(state.time * 3) + 1) / 2;
      ctx.strokeStyle = `rgba(255,245,207,${.45 + pulse * .45})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y - 52, 20 + pulse * 5, 0, Math.PI * 2);
      ctx.stroke();
    }
    if (targetNearWinch() && state.completed === 3 && !state.tuning) {
      drawSmallLabel("E  INTERACT", x, y - 87, "#fff9e9", "#627c6d");
    }
  }

  function drawCheckpoint() {
    if (state.checkpoint.label === "START") return;
    const checkpointX = activePhase.landmarks.checkpointX;
    const bridgeTop = activePhase.landmarks.bridgeTop;
    ctx.strokeStyle = "#80694f";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(checkpointX, bridgeTop);
    ctx.lineTo(checkpointX, bridgeTop - 39);
    ctx.stroke();
    ctx.fillStyle = "#87ad8e";
    ctx.beginPath();
    ctx.moveTo(checkpointX + 1, bridgeTop - 38);
    ctx.lineTo(checkpointX + 20, bridgeTop - 32);
    ctx.lineTo(checkpointX + 1, bridgeTop - 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#f4e3b1";
    ctx.beginPath();
    ctx.arc(checkpointX, bridgeTop - 41, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCollectibles() {
    for (const chime of collectibles) {
      if (chime.collected) continue;
      const y = chime.y + Math.sin(state.time * 2.2 + chime.phase) * 4;
      const glow = ctx.createRadialGradient(chime.x, y, 2, chime.x, y, 20);
      glow.addColorStop(0, "rgba(255,235,167,.48)");
      glow.addColorStop(1, "rgba(255,235,167,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(chime.x, y, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#b28a58";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(chime.x, y - 10);
      ctx.lineTo(chime.x, y + 1);
      ctx.stroke();
      ctx.fillStyle = "#e7c879";
      ctx.beginPath();
      ctx.moveTo(chime.x - 6, y - 8);
      ctx.lineTo(chime.x + 6, y - 8);
      ctx.lineTo(chime.x + 4, y + 3);
      ctx.quadraticCurveTo(chime.x, y + 8, chime.x - 4, y + 3);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "#fff2c2";
      ctx.beginPath();
      ctx.arc(chime.x, y + 1, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawSmallLabel(text, x, y, background, color) {
    ctx.save();
    ctx.font = "9px 'DM Mono', monospace";
    ctx.textAlign = "center";
    const width = ctx.measureText(text).width + 18;
    ctx.fillStyle = background;
    ctx.beginPath();
    ctx.roundRect(x - width / 2, y - 11, width, 22, 5);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.fillText(text, x, y + 3);
    ctx.restore();
  }

  function drawExplorer() {
    const moving = player.grounded && Math.abs(player.vx) > 0;
    const bob = moving ? Math.sin(player.walkTime) * 2 : 0;
    const stride = moving ? Math.sin(player.walkTime) * 4 : 0;
    const airborne = !player.grounded;
    const x = Math.round(player.x), y = Math.round(player.y + bob);
    ctx.save();
    ctx.translate(x + player.width / 2, y);
    ctx.scale(player.facing, 1);

    ctx.fillStyle = "rgba(61,74,63,.18)";
    ctx.beginPath();
    ctx.ellipse(0, player.height + 2 - bob, 15, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#725b49";
    ctx.beginPath();
    ctx.ellipse(0, 27, 11, 12, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#c77551";
    ctx.beginPath();
    ctx.moveTo(-9, 21);
    ctx.quadraticCurveTo(0, 16, 10, 22);
    ctx.lineTo(8, 34);
    ctx.quadraticCurveTo(0, 39, -9, 33);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#ebcc8b";
    ctx.fillRect(-6, 31, 12, 3);
    ctx.strokeStyle = "#537264";
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-4, 33);
    ctx.lineTo(airborne ? -7 : -4 + stride, airborne ? 36 : 39);
    ctx.moveTo(4, 33);
    ctx.lineTo(airborne ? 7 : 4 - stride, airborne ? 36 : 39);
    ctx.stroke();
    ctx.fillStyle = "#594a40";
    ctx.beginPath();
    ctx.ellipse(airborne ? -8 : -4 + stride, airborne ? 37 : 40, 5, 2.2, 0, 0, Math.PI * 2);
    ctx.ellipse(airborne ? 8 : 4 - stride, airborne ? 37 : 40, 5, 2.2, 0, 0, Math.PI * 2);
    ctx.fill();

    const armSwing = moving ? Math.sin(player.walkTime + Math.PI) * 3 : 0;
    ctx.strokeStyle = "#c7835e";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-8, 23);
    ctx.lineTo(airborne ? -13 : -11 + armSwing, airborne ? 25 : 31);
    ctx.stroke();
    ctx.fillStyle = "#e1b58d";
    ctx.beginPath();
    ctx.arc(airborne ? -13 : -11 + armSwing, airborne ? 25 : 31, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#e7bd97";
    ctx.beginPath();
    ctx.arc(0, 12, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#405c53";
    ctx.beginPath();
    ctx.arc(0, 7, 11, Math.PI, Math.PI * 2);
    ctx.quadraticCurveTo(14, 5, 11, 10);
    ctx.lineTo(-10, 11);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#cf9c64";
    ctx.fillRect(-12, 10, 25, 3);
    ctx.fillStyle = "#e9c985";
    ctx.fillRect(5, 9, 4, 3);
    ctx.fillStyle = "#355349";
    ctx.beginPath();
    ctx.ellipse(4, 14, 1.6, 2.1, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff2dd";
    ctx.beginPath();
    ctx.arc(4.5, 13.5, .6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#996d56";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(7, 18, 2.4, .2, 1.5);
    ctx.stroke();
    ctx.restore();

    if (targetNearWinch() && state.completed === 3 && !state.tuning && !state.winchActive) {
      ctx.save();
      ctx.globalAlpha = .85;
      ctx.fillStyle = "#fff9ec";
      ctx.beginPath();
      ctx.arc(x + 24, y - 2, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#658579";
      ctx.font = "9px 'DM Mono', monospace";
      ctx.textAlign = "center";
      ctx.fillText("E", x + 24, y + 1);
      ctx.restore();
    }
  }

  function drawDecoration() {
    ctx.save();
    ctx.strokeStyle = "rgba(246,239,215,.54)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 6; i++) {
      const x = 101 + i * 139 + Math.sin(state.time * .3 + i) * 10;
      const y = 295 + Math.sin(i * 5 + state.time * .27) * 20;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 5, y - 7);
      ctx.lineTo(x + 10, y);
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw() {
    ctx.clearRect(0, 0, WORLD.width, WORLD.height);
    ctx.save();
    if (state.shake > 0) ctx.translate(Math.sin(state.time * 38) * 2, 0);
    drawSky();
    drawHazards();
    drawDecoration();
    platforms.forEach(drawPlatform);
    drawBridgeCarriage();
    drawBalancePlates();
    drawCollectibles();
    drawCheckpoint();
    drawWinch();
    drawExplorer();
    ctx.restore();
  }

  function frame(timestamp) {
    const dt = Math.min((timestamp - (state.lastFrame || timestamp)) / 1000, 1 / 30);
    state.lastFrame = timestamp;
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("keyup", handleKeyUp);
  window.addEventListener("blur", () => keys.clear());
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) keys.clear();
  });
  document.getElementById("pause-button").addEventListener("click", () => {
    if (state.won) return;
    state.paused = !state.paused;
    ui.pauseOverlay.classList.toggle("hidden", !state.paused);
    if (state.paused) keys.clear();
  });
  document.getElementById("resume-button").addEventListener("click", () => {
    state.paused = false;
    ui.pauseOverlay.classList.add("hidden");
  });
  document.getElementById("pause-restart-button").addEventListener("click", restart);
  document.getElementById("pause-settings-button").addEventListener("click", () => showMenuView("settings", "home"));
  document.getElementById("pause-menu-button").addEventListener("click", () => showMenuView("home"));
  ui.menuButton.addEventListener("click", () => showMenuView("home"));
  ui.menuOverlay.addEventListener("click", event => {
    const action = event.target.closest("[data-menu-action]");
    if (!action) return;
    switch (action.dataset.menuAction) {
      case "start":
        if (state.won) restart();
        closeMenu();
        break;
      case "levels": showMenuView("levels", "home"); break;
      case "howto": showMenuView("howto", "home"); break;
      case "settings": showMenuView("settings", "home"); break;
      case "credits": showMenuView("credits", "home"); break;
      case "home": showMenuView("home"); break;
      case "back": showMenuView(previousMenuView); break;
    }
  });
  const volumeControls = [
    [ui.masterVolume, "harpoon-monochord-master-volume"],
    [ui.sfxVolume, "harpoon-monochord-sfx-volume"],
    [ui.musicVolume, "harpoon-monochord-music-volume"]
  ];
  volumeControls.forEach(([control, key]) => control.addEventListener("input", () => {
    updateAudioSettingLabels();
    applyAudioVolumes();
    try { localStorage.setItem(key, control.value); }
    catch (error) { console.warn("Could not save audio setting.", error); }
  }));
  ui.settingsMute.addEventListener("click", () => {
    audioMuted = !audioMuted;
    applyAudioVolumes();
    updateSoundToggle();
    updateAudioSettingLabels();
    try { localStorage.setItem("harpoon-monochord-muted", String(audioMuted)); }
    catch (error) { console.warn("Could not save audio preference.", error); }
  });
  document.getElementById("restart-button").addEventListener("click", restart);
  document.getElementById("replay-button").addEventListener("click", restart);
  ui.soundToggle.addEventListener("click", () => {
    audioMuted = !audioMuted;
    applyAudioVolumes();
    updateAudioSettingLabels();
    try {
      localStorage.setItem("harpoon-monochord-muted", String(audioMuted));
    } catch (error) {
      console.warn("Could not save audio preference.", error);
    }
    updateSoundToggle();
    if (!audioMuted) {
      ensureAudio();
      playTone(523, .12, .03);
    }
  });
  ui.nextPhase.addEventListener("click", () => {
    const nextPhase = PHASES.find(phase => phase.phase === activePhase.phase + 1);
    if (!nextPhase) {
      showMenuView("home");
      return;
    }
    activePhase = nextPhase;
    restart();
    closeMenu();
    setPrompt(`Welcome to Phase ${activePhase.phase}: ${activePhase.name}.`);
  });

  loadAudioPreferences();
  renderPhaseHeader();
  updateRatio();
  ui.checkpointStatus.textContent = state.checkpoint.label;
  ui.playerPosition.textContent = state.checkpoint.label === "START" ? "STARTING ISLAND" : state.checkpoint.label;
  renderLevelGrid();
  document.querySelectorAll(".menu-view").forEach(view => view.classList.toggle("hidden", view.dataset.menuView !== "home"));
  ui.menuOverlay.classList.remove("hidden");
  state.paused = true;
  requestAnimationFrame(frame);
})();
