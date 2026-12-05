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
    meterTarget: document.querySelector(".meter-target")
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
      initialDivision: .5,
      start: { x: 120, y: 430 },
      winch: { x: 814, y: 465 },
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
    }
  ];
  let activePhase = PHASES[0];
  const OBJECTIVES = activePhase.objectives.length;
  const PLAYER_START = activePhase.start;
  const platforms = activePhase.platforms.map(platform => ({ ...platform }));
  const bridgeCarriage = { x: 497, y: 402, width: 86, height: 26, kind: "carriage" };
  const collisionPlatforms = [...platforms, bridgeCarriage];
  const player = { x: PLAYER_START.x, y: PLAYER_START.y, width: 28, height: 39, vx: 0, vy: 0, grounded: false, groundPlatform: null, facing: 1, walkTime: 0 };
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
  let audioMuted = false;
  const state = {
    completed: 0,
    tutorial: 0,
    tutorialElapsed: 0,
    jumpUsed: false,
    jumpBuffer: 0,
    coyoteTimer: 0,
    windForce: 0,
    checkpoint: { x: PLAYER_START.x, y: PLAYER_START.y, label: "START" },
    winchActive: false,
    tuning: false,
    tuned: false,
    division: .5,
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
    ui.tutorialMessage.textContent = state.tutorial === 5
      ? `Adjust the bridge to divide the string into a ${activePhase.target.left}:${activePhase.target.right} ratio.`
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
    renderObjectives();
  }

  function syncBridgeCarriage() {
    const bridge = platforms.find(platform => platform.kind === "bridge");
    bridgeCarriage.x = bridge.x + state.division * bridge.width - bridgeCarriage.width / 2;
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
    ui.scenePrompt.textContent = "A perfect first flight. The sky is yours.";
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
    } catch (error) {
      console.warn("Could not initialize game audio.", error);
    }
    if (audioContext && audioContext.state === "suspended") {
      audioContext.resume().catch(error => console.warn("Could not resume game audio.", error));
    }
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
    envelope.connect(audioContext.destination);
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
  }

  function tryJump() {
    if (state.tuning || (!player.grounded && state.coyoteTimer <= 0)) return false;
    player.vy = -WORLD.jumpSpeed;
    player.grounded = false;
    player.groundPlatform = null;
    state.coyoteTimer = 0;
    state.checkpoint = { x: PLAYER_START.x, y: PLAYER_START.y, label: "START" };
    ui.checkpointStatus.textContent = "START";
    state.jumpBuffer = 0;
    state.jumpUsed = true;
    playTone(440, .12, .025);
    if (state.completed === 1 && state.tutorial < 2) showTutorial(2);
    setPrompt("Nice and easy — land on the wooden bridge.");
    return true;
  }

  function targetNearWinch() {
    return Math.abs((player.x + player.width / 2) - (activePhase.winch.x + 22)) < 70
      && Math.abs(player.y + player.height - activePhase.winch.y) < 85;
  }

  function updateRatio() {
    const left = Math.max(1, Math.round(state.division * 300));
    const right = Math.max(1, Math.round((1 - state.division) * 300));
    const gcd = greatestCommonDivisor(left, right);
    const ratioText = state.tuned
      ? `${activePhase.target.left} <span>:</span> ${activePhase.target.right}`
      : `${Math.round(left / gcd)} <span>:</span> ${Math.round(right / gcd)}`;
    ui.targetRatio.innerHTML = `${activePhase.target.left} <span>:</span> ${activePhase.target.right}`;
    ui.meterTarget.style.left = `calc(${activePhase.target.left / (activePhase.target.left + activePhase.target.right) * 100}% - 5px)`;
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
      ui.winchStatus.textContent = "WINCH ACTIVE · TUNE WITH A / D";
      document.querySelector(".winch-status").classList.add("active");
      advanceObjective();
      showTutorial(5);
      setPrompt("A / D adjusts the bridge. Line up the green guide, then press E.");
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
      ui.winchStatus.textContent = "STRING LOCKED · 1 : 2";
      setPrompt("Beautifully tuned. The sky-whale sings along.");
      advanceObjective();
    } else {
      setPrompt("Not quite! Follow the green guide to find the 1 : 2 sweet spot.");
    }
  }

  function restart() {
    state.completed = 0;
    state.jumpUsed = false;
    state.jumpBuffer = 0;
    state.coyoteTimer = 0;
    state.winchActive = false;
    state.tuning = false;
    state.tuned = false;
    state.division = activePhase.initialDivision;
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
  }

  function handleKeyDown(event) {
    const key = event.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", " "].includes(key)) event.preventDefault();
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
      if (state.completed >= 3 && targetNearWinch()) activateWinch();
      else if (state.completed < 3) setPrompt("Follow the path to the monochord winch.");
      else setPrompt("Move a little closer to the winch to interact.");
    }
  }

  function handleKeyUp(event) { keys.delete(event.key.toLowerCase()); }

  function update(dt) {
    if (state.paused) return;

    state.time += dt;
    state.windForce = Math.sin(state.time * .42) * 16;
    ui.windArrow.textContent = state.windForce > 1.5 ? "→" : state.windForce < -1.5 ? "←" : "·";
    ui.windState.textContent = Math.abs(state.windForce) > 5 ? "GENTLE BREEZE" : "CALM AIR";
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

    if (state.tuning) {
      const direction = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
      if (direction !== 0) {
        const previousX = bridgeCarriage.x;
        state.division = Math.max(.22, Math.min(.72, state.division + direction * dt * .34));
        syncBridgeCarriage();
        if (player.groundPlatform === bridgeCarriage) player.x += bridgeCarriage.x - previousX;
        const ratio = state.division / (1 - state.division);
        const targetRatio = activePhase.target.left / activePhase.target.right;
        state.tuned = Math.abs(ratio - targetRatio) <= .045;
        if (state.tuned) setPrompt(`That's the ${activePhase.target.left} : ${activePhase.target.right} sweet spot! Press E to lock it in.`);
        else if (state.tutorial === 5) setPrompt("Follow the green marker. A moves the division left; D moves it right.");
        updateRatio();
      }
      player.vx = 0;
      return;
    }
    if (state.jumpBuffer > 0) tryJump();

    const horizontal = (keys.has("d") || keys.has("arrowright") ? 1 : 0) - (keys.has("a") || keys.has("arrowleft") ? 1 : 0);
    const windAssist = horizontal !== 0 || !player.grounded ? state.windForce : 0;
    player.vx = horizontal * WORLD.moveSpeed + windAssist;
    if (horizontal) {
      player.facing = horizontal > 0 ? 1 : -1;
      player.walkTime += dt * 10;
    }
    player.x = Math.max(0, Math.min(WORLD.width - player.width, player.x + player.vx * dt));

    const previousBottom = player.y + player.height;
    player.vy += WORLD.gravity * dt;
    player.y += player.vy * dt;
    player.grounded = false;
    player.groundPlatform = null;
    for (const platform of collisionPlatforms) {
      const overlapsX = player.x + player.width > platform.x && player.x < platform.x + platform.width;
      const crossedTop = previousBottom <= platform.y && player.y + player.height >= platform.y;
      if (overlapsX && crossedTop && player.vy >= 0) {
        player.y = platform.y - player.height;
        player.vy = 0;
        player.grounded = true;
        player.groundPlatform = platform;
      }
    }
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
    if (state.completed === 0 && center > activePhase.landmarks.exploreX) {
      advanceObjective();
      showTutorial(1);
      setPrompt("Lovely. The bridge is just a little hop away.");
    }
    if (state.completed === 1 && state.jumpUsed && player.grounded
      && player.y + player.height <= activePhase.landmarks.bridgeTop
      && center >= activePhase.landmarks.bridgeLeft && center <= activePhase.landmarks.bridgeRight) {
      state.checkpoint = { x: activePhase.landmarks.checkpointX, y: activePhase.landmarks.bridgeTop - player.height, label: "WOODEN BRIDGE" };
      ui.checkpointStatus.textContent = state.checkpoint.label;
      advanceObjective();
      showTutorial(4);
      setPrompt("Bridge reached! Your checkpoint is saved here.");
    }
    if (state.completed === 2 && center > activePhase.landmarks.assemblyX) {
      advanceObjective();
      showTutorial(4);
      setPrompt("The winch is right here. Press E to wake it up.");
    }

    ui.playerPosition.textContent = player.y + player.height <= 410 ? "WOODEN BRIDGE" : center > 755 ? "CLOUD DOCK" : center > 270 ? "ISLAND'S EDGE" : "STARTING ISLAND";
    ui.altitude.textContent = String(Math.max(0, Math.floor((WORLD.height - player.y - player.height) / 10))).padStart(2, "0");
    if (state.completed === 1 && state.jumpUsed && player.grounded && state.tutorial === 2) {
      showTutorial(3);
    }
    if (state.completed === 1 && player.grounded && state.jumpUsed && player.x < activePhase.landmarks.bridgeLeft - 15) setPrompt("Try jumping right onto the wooden bridge.");
    if (state.completed === 2 && player.x < activePhase.landmarks.bridgeRight + 30) setPrompt("Keep heading right along the wooden bridge.");
  }

  function drawSky() {
    const sky = ctx.createLinearGradient(0, 0, 0, WORLD.height);
    sky.addColorStop(0, "#add7e2");
    sky.addColorStop(.52, "#c8e5e5");
    sky.addColorStop(1, "#f1e7d0");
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
    ctx.globalAlpha = .53;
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
    ctx.strokeStyle = "rgba(74,64,52,.24)";
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(leftAnchor, -61);
    ctx.lineTo(rightAnchor, -61);
    ctx.stroke();
    const vibration = state.winchActive ? Math.sin(state.time * 32) * 3 : 0;
    ctx.strokeStyle = state.tuned ? "#72aa87" : (state.winchActive ? "#d28e62" : "#c9ab7c");
    ctx.lineWidth = state.winchActive ? 2 : 1.5;
    ctx.beginPath();
    ctx.moveTo(leftAnchor, -60);
    for (let i = 1; i < 12; i++) {
      const t = i / 12;
      const wave = state.winchActive ? Math.sin(state.time * 33 - i * .72) * vibration * Math.sin(Math.PI * t) : 0;
      ctx.lineTo(leftAnchor + (rightAnchor - leftAnchor) * t, -60 + wave);
    }
    ctx.lineTo(rightAnchor, -60);
    ctx.stroke();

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
    drawDecoration();
    platforms.forEach(drawPlatform);
    drawBridgeCarriage();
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
  document.getElementById("restart-button").addEventListener("click", restart);
  document.getElementById("replay-button").addEventListener("click", restart);
  ui.soundToggle.addEventListener("click", () => {
    audioMuted = !audioMuted;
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
    state.unlocked = true;
    try { localStorage.setItem("harpoon-monochord-phase-2-unlocked", "true"); }
    catch (error) { console.warn("Could not save phase unlock progress.", error); }
    ui.unlockMessage.classList.remove("hidden");
    ui.nextPhase.textContent = "Phase 2 unlocked";
    ui.nextPhase.disabled = true;
    ui.nextPhase.style.opacity = ".78";
  });

  try { state.unlocked = localStorage.getItem("harpoon-monochord-phase-2-unlocked") === "true"; }
  catch (error) { console.warn("Could not read saved phase progress.", error); }
  try { audioMuted = localStorage.getItem("harpoon-monochord-muted") === "true"; }
  catch (error) { console.warn("Could not read audio preference.", error); }
  updateSoundToggle();
  renderPhaseHeader();
  updateRatio();
  requestAnimationFrame(frame);
})();
