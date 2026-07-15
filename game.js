const canvas = document.querySelector("#game-canvas");
const ctx = canvas.getContext("2d");

const startScreen = document.querySelector("#start-screen");
const howToScreen = document.querySelector("#how-to-screen");
const gameScreen = document.querySelector("#game-screen");
const gameOverScreen = document.querySelector("#game-over-screen");
const playButton = document.querySelector("#play-button");
const startMissionButton = document.querySelector("#start-mission-button");
const difficultyButtons = document.querySelectorAll(".difficulty-button");
const retryButton = document.querySelector("#retry-button");
const attackButton = document.querySelector("#attack-button");
const menuButton = document.querySelector("#menu-button");
const controlHint = document.querySelector("#control-hint");
const finalDragon = document.querySelector("#final-dragon");
const finalScore = document.querySelector("#final-score");

const monsterKinds = ["slime", "bat", "ghost", "spider", "orc", "mummy"];
const monsterPools = {
  day: ["slime", "orc", "spider"],
  sunset: ["slime", "orc", "spider", "bat"],
  dusk: ["spider", "bat", "ghost", "orc"],
  night: ["bat", "ghost", "mummy"]
};
const monsterWeights = {
  night: [
    { kind: "bat", weight: 35 },
    { kind: "ghost", weight: 35 },
    { kind: "mummy", weight: 30 }
  ]
};
const monsterSpriteFiles = {
  slime: "assets/mostro-melma.png",
  bat: "assets/mostro-pipistrello.png",
  ghost: "assets/mostro-fantasma.png",
  spider: "assets/mostro-ragno.png",
  orc: "assets/mostro-orchetto.png",
  mummy: "assets/mostro-mummia.png"
};
const monsterSprites = {};
const caveSprite = new Image();
let caveSpriteReady = false;
caveSprite.onload = () => {
  caveSpriteReady = true;
};
caveSprite.src = "assets/caverna-realistica.png";
const skySpriteFiles = {
  sun: "assets/sole-cgi.png",
  moon: "assets/luna-cgi.png",
  clouds: ["assets/nuvola-cgi-1.png", "assets/nuvola-cgi-2.png", "assets/nuvola-cgi-3.png"]
};
const skySprites = {
  sun: loadImage(skySpriteFiles.sun),
  moon: loadImage(skySpriteFiles.moon),
  clouds: skySpriteFiles.clouds.map(loadImage)
};
const grassSprite = loadImage("assets/erba-realistica.png");
const atmosphereCycleDuration = 180;
const skyKeyframes = [
  { time: 0, top: "#78d8ff", mid: "#aeeeff", low: "#ffe99d", ground: "#405f2d", groundDark: "#25331f" },
  { time: 45, top: "#6fc9f8", mid: "#ffd08e", low: "#ff9a76", ground: "#536a32", groundDark: "#293522" },
  { time: 90, top: "#66579e", mid: "#c86a8e", low: "#4d5d9d", ground: "#35472f", groundDark: "#1f2923" },
  { time: 135, top: "#17264d", mid: "#24366b", low: "#1a2850", ground: "#26342b", groundDark: "#151f1d" },
  { time: 165, top: "#07142f", mid: "#10244b", low: "#0b1835", ground: "#1f2b25", groundDark: "#101817" },
  { time: 180, top: "#78d8ff", mid: "#aeeeff", low: "#ffe99d", ground: "#405f2d", groundDark: "#25331f" }
];
const keys = { left: false, right: false, up: false, down: false };
const difficultySettings = {
  easy: {
    label: "Facile",
    visibleCap: Infinity,
    strongRatioStart: 0.12,
    strongRatioMid: 0.22,
    strongRatioLate: 0.32,
    speedBase: 18,
    speedGrowth: 0.28,
    scoreSpeed: 0.004,
    maxSpeedMobile: 56,
    maxSpeedDesktop: 76,
    targetMobile: 4,
    targetDesktop: 6,
    strongAggression: 0.92,
    weakSpeedFactor: 0.82,
    valueGrowth: 0.35,
    abbreviate: true,
    maxLives: 5,
    invulnerableStart: 3.2,
    hitCooldown: 1.8
  },
  normal: {
    label: "Normale",
    visibleCap: Infinity,
    strongRatioStart: 0.28,
    strongRatioMid: 0.4,
    strongRatioLate: 0.58,
    speedBase: 26,
    speedGrowth: 0.55,
    scoreSpeed: 0.012,
    maxSpeedMobile: 76,
    maxSpeedDesktop: 104,
    targetMobile: 5,
    targetDesktop: 8,
    strongAggression: 1.02,
    weakSpeedFactor: 0.9,
    valueGrowth: 1,
    abbreviate: true,
    maxLives: 3,
    invulnerableStart: 2.2,
    hitCooldown: 1.45
  },
  hard: {
    label: "Difficile",
    visibleCap: Infinity,
    strongRatioStart: 0.34,
    strongRatioMid: 0.52,
    strongRatioLate: 0.72,
    speedBase: 30,
    speedGrowth: 0.72,
    scoreSpeed: 0.018,
    maxSpeedMobile: 88,
    maxSpeedDesktop: 118,
    targetMobile: 5,
    targetDesktop: 8,
    strongAggression: 1.12,
    weakSpeedFactor: 0.95,
    valueGrowth: 1.25,
    abbreviate: true,
    maxLives: 2,
    invulnerableStart: 2,
    hitCooldown: 1.25
  }
};
const dragonSprite = new Image();
let dragonSpriteReady = false;
dragonSprite.onload = () => {
  dragonSpriteReady = true;
};
dragonSprite.src = "assets/drago-realistico.png";

Object.entries(monsterSpriteFiles).forEach(([kind, source]) => {
  const image = new Image();
  image.onload = () => {
    image.ready = true;
  };
  image.src = source;
  monsterSprites[kind] = image;
});

function loadImage(source) {
  const image = new Image();
  image.onload = () => {
    image.ready = true;
  };
  image.src = source;
  return image;
}

let width = 960;
let height = 540;
let groundY = 405;
let dragon;
let monsters = [];
let effects = [];
let score = 0;
let lives = 3;
let nightsSurvived = 0;
let lastTime = 0;
let gameTime = 0;
let spawnTimer = 0;
let running = false;
let attackState = null;
let animationFrameId = 0;
let audioContext = null;
let pointerMoveActive = false;
let selectedDifficulty = "easy";
let wasInCave = false;
let nextEasyBossTime = 0;
let nightMessageShown = false;
let wasNightPhase = false;
let nightRewardGranted = false;
const dragonMilestones = [
  { value: 100, title: "DRAGO POTENTE!", subtitle: "La tua forza cresce!" },
  { value: 500, title: "DRAGO LEGGENDARIO!", subtitle: "Continua la missione!" },
  { value: 1000, title: "DRAGO MITICO!", subtitle: "Nessun limite alla tua forza!" },
  { value: 5000, title: "DRAGO COLOSSALE!", subtitle: "I numeri diventano grandi!" }
];

function resizeCanvas() {
  const scale = window.devicePixelRatio || 1;
  width = window.innerWidth;
  height = window.innerHeight;
  groundY = height * 0.74;

  canvas.width = Math.floor(width * scale);
  canvas.height = Math.floor(height * scale);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);

  if (dragon) {
    dragon.homeY = clamp(dragon.homeY, dragonMinY(), dragonMaxY());
    dragon.homeX = clamp(dragon.homeX, dragonMinX(), dragonMaxX());
    if (!attackState) {
      dragon.x = dragon.homeX;
      dragon.y = dragon.homeY;
    }
  }
}

function currentSettings() {
  return difficultySettings[selectedDifficulty] || difficultySettings.easy;
}

function showHowTo() {
  startScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  gameScreen.classList.add("hidden");
  howToScreen.classList.remove("hidden");
}

function setDifficulty(difficulty) {
  selectedDifficulty = difficultySettings[difficulty] ? difficulty : "easy";
  difficultyButtons.forEach((button) => {
    const selected = button.dataset.difficulty === selectedDifficulty;
    button.classList.toggle("selected", selected);
    button.setAttribute("aria-pressed", selected ? "true" : "false");
  });
}

function getDragonHomeY() {
  return height * 0.34;
}

function dragonMinX() {
  return Math.max(90, width * 0.12);
}

function dragonMaxX() {
  return Math.max(dragonMinX(), width - (width < 600 ? 72 : 88));
}

function dragonMinY() {
  return Math.max(width < 600 ? 146 : 138, height * (width < 600 ? 0.19 : 0.18));
}

function dragonMaxY() {
  return Math.max(dragonMinY(), height - (width < 600 ? 156 : 132));
}

function getCave() {
  const caveWidth = width < 600
    ? Math.min(205, Math.max(150, width * 0.42))
    : Math.min(280, Math.max(185, width * 0.24));
  const caveHeight = width < 600
    ? Math.min(126, Math.max(90, height * 0.16))
    : Math.min(160, Math.max(112, height * 0.2));
  const bottomGap = width < 600 ? 108 : 20;
  return {
    x: Math.max(18, width * 0.06),
    y: height - caveHeight - bottomGap,
    width: caveWidth,
    height: caveHeight,
    mouthX: Math.max(18, width * 0.06) + caveWidth * 0.54,
    mouthY: height - caveHeight * 0.38 - bottomGap,
    radius: caveWidth * 0.46
  };
}

function newGame() {
  const settings = currentSettings();
  dragon = {
    value: 5,
    x: width * 0.5,
    y: getDragonHomeY(),
    homeX: width * 0.5,
    homeY: getDragonHomeY(),
    size: width < 600 ? 54 : 80,
    bob: 0,
    wingTime: 0,
    facing: 1,
    invulnerableUntil: settings.invulnerableStart,
    milestoneIndex: 0
  };

  monsters = [];
  effects = [];
  score = 0;
  lives = settings.maxLives;
  nightsSurvived = 0;
  gameTime = 0;
  spawnTimer = 250;
  attackState = null;
  wasInCave = false;
  nightMessageShown = false;
  wasNightPhase = false;
  nightRewardGranted = false;
  nextEasyBossTime = 18;
  lastTime = performance.now();
  running = true;

  startScreen.classList.add("hidden");
  howToScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  updateControlHint();
  resizeCanvas();
  unlockAudio();
  cancelAnimationFrame(animationFrameId);
  animationFrameId = requestAnimationFrame(loop);
}

function updateControlHint() {
  const coarsePointer = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
  controlHint.textContent = coarsePointer
    ? "Trascina - ATTACCA vicino - MENU per uscire"
    : "Frecce/WASD - Spazio per attaccare - ESC per il menu";
}

function returnToMenu() {
  if (!running && gameScreen.classList.contains("hidden")) return;
  running = false;
  cancelAnimationFrame(animationFrameId);
  attackState = null;
  pointerMoveActive = false;
  monsters = [];
  effects = [];
  gameScreen.classList.add("hidden");
  gameOverScreen.classList.add("hidden");
  startScreen.classList.add("hidden");
  howToScreen.classList.remove("hidden");
  updateControlHint();
}

function endGame() {
  running = false;
  cancelAnimationFrame(animationFrameId);
  finalDragon.textContent = `Valore finale del drago: ${formatPower(dragon.value)}`;
  finalScore.textContent = `Punteggio finale: ${formatScore(score)} - Notti superate: ${nightsSurvived}`;
  gameScreen.classList.add("hidden");
  gameOverScreen.classList.remove("hidden");
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function clamp01(value) {
  return clamp(value, 0, 1);
}

function smoothstep(value) {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
}

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16)
  };
}

function mixHex(from, to, amount) {
  const a = hexToRgb(from);
  const b = hexToRgb(to);
  const r = Math.round(lerp(a.r, b.r, amount)).toString(16).padStart(2, "0");
  const g = Math.round(lerp(a.g, b.g, amount)).toString(16).padStart(2, "0");
  const blue = Math.round(lerp(a.b, b.b, amount)).toString(16).padStart(2, "0");
  return `#${r}${g}${blue}`;
}

function visiblePower(value) {
  const cap = currentSettings().visibleCap;
  return Math.min(value, cap);
}

function formatPower(value, compareValue = null) {
  const settings = currentSettings();
  const visibleValue = visiblePower(value);
  if (selectedDifficulty === "easy" && visibleValue < 10000) return String(Math.floor(visibleValue));
  if (!settings.abbreviate || visibleValue < 1000) return String(Math.floor(visibleValue));

  const compact = compactPower(visibleValue);
  if (compareValue == null) return compact;

  const compareVisible = visiblePower(compareValue);
  const compareCompact = compactPower(compareVisible);
  if (compact === compareCompact && visibleValue !== compareVisible) {
    return fairCompactPower(visibleValue, compareVisible);
  }

  return compact;
}

function formatScore(value) {
  if (selectedDifficulty === "easy" && value < 10000) return String(Math.floor(value));
  if (value < 1000) return String(Math.floor(value));
  if (value < 1000000) return `${trimCompact(value / 1000)}K`;
  if (value < 1000000000) return `${trimCompact(value / 1000000)}M`;
  return `${trimCompact(value / 1000000000)}B`;
}

function compactPower(value, precise = false) {
  if (value < 1000000) return `${trimCompact(value / 1000, precise)}K`;
  if (value < 1000000000) return `${trimCompact(value / 1000000, precise)}M`;
  return `${trimCompact(value / 1000000000, precise)}B`;
}

function trimCompact(value, precise = false) {
  const text = precise
    ? value.toFixed(2).replace(/\.?0+$/, "")
    : value >= 10 ? Math.floor(value).toString() : value.toFixed(1).replace(".0", "");
  return text.replace(".", ",");
}

// Fairness first: compact K/M labels must never hide a real losing difference.
function fairCompactPower(value, compareValue) {
  if (value < 1000000 && compareValue < 1000000) {
    return String(Math.floor(value));
  }

  const maxValue = Math.max(value, compareValue);
  const unit = maxValue >= 1000000000 ? 1000000000 : maxValue >= 1000000 ? 1000000 : 1000;
  const suffix = unit === 1000000000 ? "B" : unit === 1000000 ? "M" : "K";
  for (let decimals = 2; decimals <= 4; decimals += 1) {
    const label = fixedCompact(value / unit, decimals);
    const compareLabel = fixedCompact(compareValue / unit, decimals);
    if (label !== compareLabel) return `${label}${suffix}`;
  }

  return String(Math.floor(value));
}

function fixedCompact(value, decimals) {
  return value.toFixed(decimals).replace(".", ",");
}

function makeMonster(power = chooseMonsterPower(), immediate = false) {
  const value = makeMonsterValue(power);

  const size = randomInt(width < 600 ? 35 : 50, width < 600 ? 47 : 68);
  const start = getSpawnPoint(randomInt(0, 3), size, immediate);
  const angle = angleTowardArena(start.x, start.y) + (Math.random() - 0.5) * 0.8;
  const baseSpeed = monsterBaseSpeed();
  const speed = clamp(baseSpeed * randomInt(86, 108) / 100, monsterMinSpeed(), monsterMaxSpeed());
  return {
    kind: chooseMonsterKind(),
    value,
    x: start.x,
    y: start.y,
    size,
    speed,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    wobble: Math.random() * Math.PI * 2,
    turnBias: Math.random() > 0.5 ? 1 : -1
  };
}

function makeEasyBoss(immediate = false) {
  const size = randomInt(width < 600 ? 49 : 70, width < 600 ? 59 : 84);
  const start = getSpawnPoint(randomInt(0, 3), size, immediate);
  const angle = angleTowardArena(start.x, start.y) + (Math.random() - 0.5) * 0.7;
  const speed = clamp(monsterBaseSpeed() * 0.82, monsterMinSpeed(), monsterMaxSpeed() * 0.85);
  const dragonPower = Math.max(5, Math.floor(visiblePower(dragon.value)));
  const roll = Math.random();
  const value = roll < 0.7
    ? Math.max(1, Math.floor(dragonPower * randomInt(82, 100) / 100))
    : roll < 0.92
      ? dragonPower
      : Math.floor(dragonPower * randomInt(101, 106) / 100);
  return {
    kind: chooseBossKind(),
    value,
    x: start.x,
    y: start.y,
    size,
    speed,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    wobble: Math.random() * Math.PI * 2,
    turnBias: Math.random() > 0.5 ? 1 : -1,
    isEasyBoss: true
  };
}

function chooseMonsterPower() {
  const roll = Math.random();
  const strongRatio = highMonsterRatio();
  const equalRatio = selectedDifficulty === "easy" ? 0.18 : 0.12;
  if (roll < strongRatio) return "strong";
  if (roll < strongRatio + equalRatio) return "equal";
  return "weak";
}

function atmosphereTime() {
  return ((gameTime % atmosphereCycleDuration) + atmosphereCycleDuration) % atmosphereCycleDuration;
}

function currentAtmospherePhase() {
  const time = atmosphereTime();
  if (time >= 135) return "night";
  if (time >= 90) return "dusk";
  if (time >= 45) return "sunset";
  return "day";
}

function chooseMonsterKind() {
  const phase = currentAtmospherePhase();
  if (monsterWeights[phase]) return chooseWeightedMonsterKind(monsterWeights[phase]);
  const pool = monsterPools[phase] || monsterPools.day;
  return pool[randomInt(0, pool.length - 1)];
}

function chooseWeightedMonsterKind(weights) {
  const total = weights.reduce((sum, item) => sum + item.weight, 0);
  let roll = Math.random() * total;
  for (const item of weights) {
    roll -= item.weight;
    if (roll <= 0) return item.kind;
  }
  return weights[weights.length - 1].kind;
}

function chooseBossKind() {
  const pool = currentAtmospherePhase() === "night"
    ? null
    : ["orc", "spider", "ghost"];
  if (!pool) return chooseMonsterKind();
  return pool[randomInt(0, pool.length - 1)];
}

function highMonsterRatio() {
  const settings = currentSettings();
  const timeRatio = gameTime < 30
    ? settings.strongRatioStart
    : gameTime < 60
      ? lerp(settings.strongRatioStart, settings.strongRatioMid, (gameTime - 30) / 30)
      : lerp(settings.strongRatioMid, settings.strongRatioLate, Math.min(1, (gameTime - 60) / 120));
  return clamp(timeRatio + score / (selectedDifficulty === "easy" ? 9000 : 6000), settings.strongRatioStart, settings.strongRatioLate);
}

function makeMonsterValue(power) {
  const settings = currentSettings();
  const dragonPower = visiblePower(dragon.value);

  if (power === "weak") {
    const maxWeak = Math.max(1, dragonPower - 1);
    const minWeak = Math.max(1, Math.floor(dragonPower * (selectedDifficulty === "easy" ? 0.55 : 0.32)));
    return randomInt(minWeak, maxWeak);
  }

  if (power === "equal") {
    return Math.max(1, Math.floor(dragonPower));
  }

  if (power === "strong") {
    const baseBonus = selectedDifficulty === "easy" ? 4 : selectedDifficulty === "normal" ? 7 : 10;
    const growthBonus = selectedDifficulty === "easy"
      ? Math.min(Math.max(4, dragonPower * 0.08), 28)
      : score / 55 + gameTime / 18;
    const bonus = Math.max(2, Math.floor((baseBonus + growthBonus) * settings.valueGrowth));
    const minStrong = Math.floor(dragonPower) + 1;
    const maxStrong = minStrong + bonus;
    return randomInt(minStrong, Math.max(minStrong, maxStrong));
  }

  return makeMonsterValue(chooseMonsterPower());
}

function getSpawnPoint(edge, size, immediate = false) {
  const topLimit = dragonMinY();
  const bottomLimit = dragonMaxY();
  const offset = immediate ? size * 0.25 : size * 0.75;
  if (edge === 0) return { x: -offset, y: randomInt(topLimit, bottomLimit) };
  if (edge === 1) return { x: width + offset, y: randomInt(topLimit, bottomLimit) };
  if (edge === 2) return { x: randomInt(dragonMinX(), dragonMaxX()), y: topLimit - offset };
  return { x: randomInt(dragonMinX(), dragonMaxX()), y: dragonMaxY() + offset };
}

function angleTowardArena(x, y) {
  return Math.atan2(height * 0.5 - y, width * 0.5 - x);
}

function monsterBaseSpeed() {
  const settings = currentSettings();
  const softStart = gameTime < 30 ? 0.72 : gameTime < 60 ? 0.86 : 1;
  return clamp((settings.speedBase + gameTime * settings.speedGrowth + score * settings.scoreSpeed) * softStart, monsterMinSpeed(), monsterMaxSpeed());
}

function monsterMinSpeed() {
  return selectedDifficulty === "easy" ? 16 : width < 600 ? 22 : 26;
}

function monsterMaxSpeed() {
  const settings = currentSettings();
  return width < 600 ? settings.maxSpeedMobile : settings.maxSpeedDesktop;
}

function spawnMonster(delta) {
  spawnTimer -= delta;
  maintainMonsterPopulation(spawnTimer <= 0);
  if (spawnTimer > 0) return;

  spawnTimer = randomInt(900, 1700);
}

function maintainMonsterPopulation(canAddRandom) {
  const target = targetMonsterCount();
  const visible = monsters.filter(isMonsterVisible);
  const lowVisible = visible.filter((monster) => monster.value < dragon.value).length;
  const highVisible = visible.filter((monster) => monster.value > dragon.value).length;
  const desiredHigh = desiredHighMonsterCount(target);
  let added = 0;

  if (lowVisible === 0) {
    monsters.push(makeMonster("weak", true));
    added += 1;
  }
  if (highVisible === 0 && added < 2) {
    monsters.push(makeMonster("strong", true));
    added += 1;
  }

  if (canAddRandom && shouldSpawnEasyBoss() && added < 2) {
    monsters.push(makeEasyBoss(true));
    nextEasyBossTime = gameTime + randomInt(18, 30);
    added += 1;
  }

  while (monsters.filter((monster) => monster.value > dragon.value).length < desiredHigh && monsters.length < target + 1 && added < 2) {
    monsters.push(makeMonster("strong", true));
    added += 1;
  }

  if (canAddRandom && monsters.length < target && added < 2) {
    monsters.push(makeMonster());
    added += 1;
  }

  while (monsters.length < Math.max(2, target - 1) && added < 2) {
    monsters.push(makeMonster());
    added += 1;
  }

  if (monsters.length > target + 2) {
    monsters = monsters.slice(-(target + 2));
  }
}

function shouldSpawnEasyBoss() {
  return selectedDifficulty === "easy" &&
    visiblePower(dragon.value) >= 80 &&
    gameTime >= nextEasyBossTime &&
    !monsters.some((monster) => monster.isEasyBoss) &&
    Math.random() < 0.1;
}

function targetMonsterCount() {
  const settings = currentSettings();
  return width < 600 ? settings.targetMobile : settings.targetDesktop;
}

function desiredHighMonsterCount(target) {
  return clamp(Math.round(target * highMonsterRatio()), 1, target - 1);
}

function isMonsterVisible(monster) {
  return monster.x > -monster.size * 0.5 &&
    monster.x < width + monster.size * 0.5 &&
    monster.y > dragonMinY() - monster.size * 0.5 &&
    monster.y < dragonMaxY() + monster.size * 0.5;
}

function isMonsterGone(monster) {
  const exitMargin = monster.size * 2.2;
  return monster.x < -exitMargin ||
    monster.x > width + exitMargin ||
    monster.y < dragonMinY() - exitMargin ||
    monster.y > dragonMaxY() + exitMargin;
}

function limitMonsterVelocity(monster) {
  const currentSpeed = Math.hypot(monster.vx, monster.vy);
  const maxSpeed = monsterMaxSpeed();
  if (currentSpeed <= maxSpeed || currentSpeed === 0) return;

  monster.vx = monster.vx / currentSpeed * maxSpeed;
  monster.vy = monster.vy / currentSpeed * maxSpeed;
}

function getTargetMonster() {
  const nearDragon = monsters
    .filter((monster) => distance(monster.x, monster.y, dragon.x, dragon.y) < attackRangeFor(monster))
    .sort((a, b) => distance(a.x, a.y, dragon.x, dragon.y) - distance(b.x, b.y, dragon.x, dragon.y));

  return nearDragon[0] || null;
}

function attackRangeFor(monster) {
  const edgeBonus = isMonsterNearEdge(monster) ? 70 : 22;
  return dragon.size * 1.12 + monster.size * 0.82 + edgeBonus;
}

function attack() {
  if (!running || attackState) return;
  const target = getTargetMonster();
  if (!target) {
    effects.push(makeTextEffect("AVVICINATI A UN MOSTRO!", dragon.x, dragon.y + 54, "#ffffff", 1000, "large"));
    return;
  }

  playFlameSound();
  attackState = {
    target,
    phase: "down",
    timer: 0,
    startX: dragon.x,
    startY: dragon.y,
    returnX: dragon.homeX,
    returnY: dragon.homeY,
    targetX: target.x,
    targetY: target.y
  };
}

function updateAttack(delta) {
  if (!attackState) return;

  attackState.timer += delta;
  if (attackState.phase === "down") {
    const progress = easeOut(Math.min(1, attackState.timer / 250));
    dragon.x = lerp(attackState.startX, attackState.targetX, progress);
    dragon.y = lerp(attackState.startY, attackState.targetY, progress);

    if (progress >= 1) {
      resolveHit(attackState.target);
      attackState.phase = "up";
      attackState.timer = 0;
      attackState.startX = dragon.x;
      attackState.startY = dragon.y;
    }
  } else {
    const progress = easeOut(Math.min(1, attackState.timer / 360));
    dragon.x = lerp(attackState.startX, attackState.returnX, progress);
    dragon.y = lerp(attackState.startY, attackState.returnY, progress);

    if (progress >= 1) {
      dragon.homeX = attackState.returnX;
      dragon.x = dragon.homeX;
      dragon.y = dragon.homeY;
      attackState = null;
      if (lives <= 0) endGame();
    }
  }
}

function resolveHit(target) {
  const monsterIndex = monsters.indexOf(target);
  if (monsterIndex >= 0) monsters.splice(monsterIndex, 1);

  if (dragon.value >= target.value) {
    const equalWin = dragon.value === target.value;
    const previousValue = dragon.value;
    dragon.value += target.value;
    score += target.value;
    effects.push(makeBurst(target.x, target.y, "#ffd735", "win"));
    if (target.isEasyBoss) {
      effects.push(makeTextEffect("BOSS MANGIATO!", target.x, target.y - 58, "#fff4a4", 1250, "large"));
    } else {
      effects.push(makeTextEffect(equalWin ? "UGUALE! LO PUOI MANGIARE!" : "MANGIATO!", target.x, target.y - 54, "#fff4a4", equalWin ? 1250 : 850, equalWin ? "large" : "normal"));
    }
    effects.push(makeTextEffect(`+${formatPower(target.value, dragon.value)}`, target.x, target.y - 18, "#fff4a4", 850));
    showDragonMilestone(previousValue);
  } else {
    lives = Math.max(0, lives - 1);
    effects.push(makeBurst(target.x, target.y, "#6d7188", "lose"));
    effects.push(makeTextEffect("TROPPO FORTE!", target.x, target.y - 54, "#ffffff", 950, "large"));
    effects.push(makeTextEffect("-1 vita", target.x, target.y - 18, "#ffffff", 850));
  }
}

function updateMovement(delta) {
  if (!running || attackState) return;

  const speed = width < 600 ? 285 : 375;
  let directionX = 0;
  let directionY = 0;
  if (keys.left) directionX -= 1;
  if (keys.right) directionX += 1;
  if (keys.up) directionY -= 1;
  if (keys.down) directionY += 1;

  if (directionX !== 0 || directionY !== 0) {
    const length = Math.hypot(directionX, directionY) || 1;
    dragon.homeX = clamp(dragon.homeX + directionX / length * speed * delta / 1000, dragonMinX(), dragonMaxX());
    dragon.homeY = clamp(dragon.homeY + directionY / length * speed * delta / 1000, dragonMinY(), dragonMaxY());
    if (directionX !== 0) dragon.facing = directionX;
  }
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function isDragonInCave() {
  const cave = getCave();
  return distance(dragon.x, dragon.y, cave.mouthX, cave.mouthY) < cave.radius * 0.72;
}

function updateCaveMessage() {
  const inCave = isDragonInCave();
  if (inCave && !wasInCave) {
    effects.push(makeTextEffect("LA CAVERNA TI PROTEGGE!", dragon.x, dragon.y - dragon.size * 0.95, "#fff4a4", 1500, "large"));
  }
  wasInCave = inCave;
}

function updateAtmosphereMessage() {
  const phase = currentAtmospherePhase();
  const isNight = phase === "night";

  if (isNight && !wasNightPhase) {
    nightMessageShown = true;
    nightRewardGranted = false;
    effects.push(makeTextEffect("SCENDE LA NOTTE...", width * 0.5, height * 0.34, "#eaf2ff", 1800, "large"));
  }

  if (wasNightPhase && !isNight && !nightRewardGranted) {
    awardNightSurvival();
  }

  if (!isNight) {
    nightMessageShown = false;
  }

  wasNightPhase = isNight;
}

function awardNightSurvival() {
  const maxLives = currentSettings().maxLives;
  const recovered = lives < maxLives;
  nightsSurvived += 1;
  lives = Math.min(lives + 1, maxLives);
  nightRewardGranted = true;
  effects.push(makeTextEffect(
    recovered ? "NOTTE SUPERATA! +1 VITA" : "NOTTE SUPERATA!",
    width * 0.5,
    height * 0.34,
    recovered ? "#fff4a4" : "#eaf2ff",
    1800,
    "large"
  ));
}

function updateMonsters(delta) {
  const safeInCave = isDragonInCave();
  const cave = getCave();
  const settings = currentSettings();
  monsters.forEach((monster) => {
    const speedTarget = monsterBaseSpeed() * (monster.value > dragon.value ? settings.strongAggression : settings.weakSpeedFactor);
    monster.speed = clamp(lerp(monster.speed, speedTarget, 0.01), monsterMinSpeed(), monsterMaxSpeed());
    monster.wobble += delta / 280;

    const stronger = monster.value > dragon.value;
    let targetX = dragon.x;
    let targetY = dragon.y;
    let mode = stronger ? 1 : -1;

    if (safeInCave && stronger) {
      targetX = cave.mouthX;
      targetY = cave.mouthY;
      mode = -1;
    }

    const dx = targetX - monster.x;
    const dy = targetY - monster.y;
    const length = Math.hypot(dx, dy) || 1;
    const tangentStrength = stronger ? (selectedDifficulty === "hard" ? 0.18 : 0.25) : 0.36;
    const tangentX = -dy / length * monster.turnBias * tangentStrength;
    const tangentY = dx / length * monster.turnBias * tangentStrength;
    const desired = {
      x: (dx / length * mode + tangentX) * monster.speed,
      y: (dy / length * mode + tangentY) * monster.speed
    };

    monster.vx = lerp(monster.vx, desired.x, 0.022);
    monster.vy = lerp(monster.vy, desired.y, 0.022);
    limitMonsterVelocity(monster);
    monster.x += monster.vx * delta / 1000;
    monster.y += monster.vy * delta / 1000;

    const collisionRange = monster.size * 0.38 + dragon.size * (selectedDifficulty === "easy" ? 0.3 : 0.36);
    if (stronger && !safeInCave && distance(monster.x, monster.y, dragon.x, dragon.y) < collisionRange) {
      monsterHitDragon(monster);
    }
  });
  monsters = monsters.filter((monster) => !isMonsterGone(monster));
  maintainMonsterPopulation(false);
}

function getMonsterBounds(monster) {
  const margin = monster.size * 0.55;
  return {
    left: margin,
    right: width - margin,
    top: dragonMinY() - 5,
    bottom: height - margin - 70
  };
}

function isMonsterNearEdge(monster) {
  const bounds = getMonsterBounds(monster);
  const edgeDistance = Math.max(24, monster.size * 0.45);
  return (
    monster.x <= bounds.left + edgeDistance ||
    monster.x >= bounds.right - edgeDistance ||
    monster.y <= bounds.top + edgeDistance ||
    monster.y >= bounds.bottom - edgeDistance
  );
}

function monsterHitDragon(monster) {
  if (attackState || lives <= 0) return;
  if (gameTime < dragon.invulnerableUntil) return;
  lives = Math.max(0, lives - 1);
  dragon.invulnerableUntil = gameTime + currentSettings().hitCooldown;
  effects.push(makeBurst(dragon.x, dragon.y, "#8090aa", "lose"));
  effects.push(makeTextEffect("-1 vita", dragon.x, dragon.y - 58, "#ffffff"));
  const dx = monster.x - dragon.x;
  const dy = monster.y - dragon.y;
  const length = Math.hypot(dx, dy) || 1;
  monster.vx = dx / length * monster.speed * 2.5;
  monster.vy = dy / length * monster.speed * 2.5;
  monster.x += dx / length * 55;
  monster.y += dy / length * 55;
  if (lives <= 0) setTimeout(endGame, 280);
}

function lerp(start, end, progress) {
  return start + (end - start) * progress;
}

function easeOut(progress) {
  return 1 - Math.pow(1 - progress, 3);
}

function makeTextEffect(text, x, y, color, life = 850, size = "normal") {
  return { type: "text", text, x: clamp(x, 20, width - 20), y, color, age: 0, life, size };
}

function showDragonMilestone(previousValue) {
  if (!dragon) return;
  while (dragon.milestoneIndex < dragonMilestones.length) {
    const milestone = dragonMilestones[dragon.milestoneIndex];
    if (previousValue < milestone.value && dragon.value >= milestone.value) {
      effects.push(makeMilestoneEffect(milestone.title, milestone.subtitle));
      dragon.milestoneIndex += 1;
      return;
    }
    if (dragon.value >= milestone.value) {
      dragon.milestoneIndex += 1;
    } else {
      return;
    }
  }
}

function makeMilestoneEffect(title, subtitle) {
  return { type: "milestone", title, subtitle, age: 0, life: 2050 };
}

function makeBurst(x, y, color, mood) {
  const sparks = Array.from({ length: mood === "win" ? 15 : 10 }, () => ({
    x,
    y,
    dx: randomInt(-110, 110),
    dy: randomInt(-135, 35),
    size: randomInt(4, 9)
  }));
  return { type: "burst", color, sparks, age: 0, life: 560 };
}

function updateEffects(delta) {
  effects.forEach((effect) => {
    effect.age += delta;
    if (effect.type === "burst") {
      effect.sparks.forEach((spark) => {
        spark.x += spark.dx * delta / 1000;
        spark.y += spark.dy * delta / 1000;
        spark.dy += 190 * delta / 1000;
      });
    }
  });
  effects = effects.filter((effect) => effect.age < effect.life);
}

function update(delta) {
  gameTime += delta / 1000;
  dragon.bob += delta / 420;
  dragon.wingTime += delta / 125;
  updateMovement(delta);
  updateCaveMessage();
  updateAtmosphereMessage();
  spawnMonster(delta);

  if (!attackState) {
    dragon.x = lerp(dragon.x, dragon.homeX, 0.28);
    dragon.y = dragon.homeY + Math.sin(dragon.bob) * 7;
  }

  updateMonsters(delta);

  updateAttack(delta);
  updateEffects(delta);
}

function loop(now) {
  if (!running) return;
  const delta = Math.min(40, now - lastTime);
  lastTime = now;
  update(delta);
  draw();
  animationFrameId = requestAnimationFrame(loop);
}

function draw() {
  drawBackground();
  drawHud();
  monsters.forEach(drawMonster);
  drawDragon();
  drawDragonValue();
  drawSafeLabel();
  effects.forEach(drawEffect);
}

function drawBackground() {
  const atmosphere = getAtmosphere();
  const sky = ctx.createLinearGradient(0, 0, 0, height);
  sky.addColorStop(0, atmosphere.top);
  sky.addColorStop(0.45, atmosphere.mid);
  sky.addColorStop(0.72, atmosphere.low);
  sky.addColorStop(0.74, atmosphere.low);
  sky.addColorStop(1, atmosphere.groundDark);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, height);

  drawStars(atmosphere);
  drawSun(atmosphere);
  drawMoon(atmosphere);
  drawAtmosphericClouds(atmosphere);

  drawGround(atmosphere);
  drawCave();
}

function drawGround(atmosphere) {
  const soilTop = mixHex("#4a3b28", atmosphere.groundDark, atmosphere.night * 0.7);
  const soilBottom = mixHex("#1e2118", "#0d1417", atmosphere.night);
  const groundGradient = ctx.createLinearGradient(0, groundY, 0, height);
  groundGradient.addColorStop(0, soilTop);
  groundGradient.addColorStop(1, soilBottom);
  ctx.fillStyle = groundGradient;
  ctx.fillRect(0, groundY, width, height - groundY);

  const grassHeight = width < 600 ? 76 : 98;
  const grassY = groundY - grassHeight + (width < 600 ? 18 : 24);

  if (grassSprite.ready) {
    const tileWidth = Math.max(270, grassHeight * 3.45);
    for (let x = -tileWidth * 0.24; x < width + tileWidth * 0.24; x += tileWidth * 0.78) {
      ctx.drawImage(grassSprite, x, grassY, tileWidth, grassHeight);
    }

    if (atmosphere.night > 0.02 || atmosphere.sunset > 0.02) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = atmosphere.night * 0.36;
      ctx.fillStyle = "#132544";
      ctx.fillRect(0, grassY, width, grassHeight + 8);
      ctx.globalAlpha = atmosphere.sunset * 0.14;
      ctx.fillStyle = "#ffb06a";
      ctx.fillRect(0, grassY, width, grassHeight + 8);
      ctx.restore();
    }
  } else {
    drawGrassFallback(atmosphere, grassY, grassHeight);
  }
}

function drawGrassFallback(atmosphere, grassY, grassHeight) {
  ctx.save();
  ctx.lineCap = "round";
  ctx.lineWidth = 2;
  for (let x = -8; x < width + 8; x += 8) {
    const wave = Math.sin(x * 0.19 + gameTime * 0.7);
    const bladeHeight = grassHeight * (0.42 + ((Math.sin(x * 1.7) + 1) * 0.18));
    const baseY = grassY + grassHeight - 12 + Math.sin(x * 0.31) * 4;
    ctx.strokeStyle = mixHex("#587f31", "#213f32", atmosphere.night);
    ctx.beginPath();
    ctx.moveTo(x, baseY);
    ctx.quadraticCurveTo(x + wave * 5, baseY - bladeHeight * 0.54, x + wave * 10, baseY - bladeHeight);
    ctx.stroke();
  }
  ctx.restore();
}

function getAtmosphere() {
  const time = atmosphereTime();
  let start = skyKeyframes[0];
  let end = skyKeyframes[skyKeyframes.length - 1];
  for (let i = 0; i < skyKeyframes.length - 1; i += 1) {
    if (time >= skyKeyframes[i].time && time <= skyKeyframes[i + 1].time) {
      start = skyKeyframes[i];
      end = skyKeyframes[i + 1];
      break;
    }
  }
  const progress = start === end ? 1 : smoothstep((time - start.time) / (end.time - start.time));
  const nightHold = time < 135
    ? smoothstep((time - 105) / 65)
    : time < 165
      ? 1
      : 1 - smoothstep((time - 165) / 15);
  const dawn = time >= 165 ? smoothstep((time - 165) / 15) : 0;
  return {
    time,
    night: nightHold,
    sunset: smoothstep((time - 35) / 55) * (1 - smoothstep((time - 105) / 35)),
    top: mixHex(start.top, end.top, progress),
    mid: mixHex(start.mid, end.mid, progress),
    low: mixHex(start.low, end.low, progress),
    ground: mixHex(start.ground, end.ground, progress),
    groundDark: mixHex(start.groundDark, end.groundDark, progress),
    sunAlpha: Math.max(1 - smoothstep((time - 72) / 38), dawn),
    moonAlpha: smoothstep((time - 92) / 54) * (1 - dawn),
    starAlpha: smoothstep((time - 125) / 45) * (1 - dawn)
  };
}

function drawSun(atmosphere) {
  if (atmosphere.sunAlpha <= 0.01) return;
  const progress = smoothstep(atmosphere.time / 112);
  const x = width < 600 ? width * 0.58 : width * 0.73;
  const y = lerp(height * 0.16, groundY + 46, progress);
  const size = width < 600 ? 58 : 88;
  ctx.save();
  ctx.globalAlpha = atmosphere.sunAlpha;
  if (skySprites.sun.ready) {
    ctx.drawImage(skySprites.sun, x - size / 2, y - size / 2, size, size);
  } else {
    drawSunFallback(x, y, size);
  }
  ctx.restore();
}

function drawMoon(atmosphere) {
  if (atmosphere.moonAlpha <= 0.01) return;
  const progress = smoothstep((atmosphere.time - 90) / 90);
  const x = width < 600 ? width * 0.72 : width * 0.82;
  const y = lerp(height * 0.36, height * 0.16, progress);
  const size = width < 600 ? 52 : 78;
  ctx.save();
  ctx.globalAlpha = atmosphere.moonAlpha * 0.92;
  if (skySprites.moon.ready) {
    ctx.drawImage(skySprites.moon, x - size / 2, y - size / 2, size, size);
  } else {
    drawMoonFallback(x, y, size);
  }
  ctx.restore();
}

function drawAtmosphericClouds(atmosphere) {
  const cloudCount = width < 600 ? 2 : 3;
  const cloudScale = width < 600 ? 0.58 : 0.86;
  const toneAlpha = lerp(0.62, 0.34, atmosphere.night);
  const configs = [
    { x: 0.1, y: 0.16, size: 170, speed: 3.8, image: 0 },
    { x: 0.62, y: 0.12, size: 145, speed: 2.6, image: 1 },
    { x: 0.36, y: 0.27, size: 118, speed: 2.1, image: 2 }
  ];
  for (let i = 0; i < cloudCount; i += 1) {
    const cloud = configs[i];
    const drift = (gameTime * cloud.speed) % (width + cloud.size * cloudScale);
    const x = (width * cloud.x + drift) % (width + cloud.size * cloudScale) - cloud.size * cloudScale * 0.5;
    const y = height * cloud.y;
    const size = cloud.size * cloudScale;
    ctx.save();
    ctx.globalAlpha = toneAlpha;
    const sprite = skySprites.clouds[cloud.image];
    if (sprite?.ready) {
      ctx.drawImage(sprite, x, y - size * 0.32, size, size * 0.48);
    } else {
      drawCloud(x + size * 0.5, y, size * 0.32, atmosphere);
    }
    ctx.restore();
  }
}

function drawStars(atmosphere) {
  if (atmosphere.starAlpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = atmosphere.starAlpha * 0.65;
  ctx.fillStyle = "#f4f7ff";
  for (let i = 0; i < 26; i += 1) {
    const x = (i * 83 + 37) % Math.max(width, 1);
    const y = height * (0.08 + ((i * 47) % 30) / 100);
    const r = i % 4 === 0 ? 1.5 : 1;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSunFallback(x, y, size) {
  const glow = ctx.createRadialGradient(x, y, size * 0.15, x, y, size * 0.62);
  glow.addColorStop(0, "rgba(255, 252, 179, 0.98)");
  glow.addColorStop(0.45, "rgba(255, 203, 67, 0.9)");
  glow.addColorStop(1, "rgba(255, 177, 40, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.62, 0, Math.PI * 2);
  ctx.fill();
}

function drawMoonFallback(x, y, size) {
  const glow = ctx.createRadialGradient(x, y, size * 0.22, x, y, size * 0.58);
  glow.addColorStop(0, "#f4f8ff");
  glow.addColorStop(0.72, "#d9e6f4");
  glow.addColorStop(1, "rgba(217, 230, 244, 0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.58, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(111, 132, 160, 0.18)";
  ctx.beginPath();
  ctx.arc(x - size * 0.12, y - size * 0.05, size * 0.08, 0, Math.PI * 2);
  ctx.arc(x + size * 0.1, y + size * 0.1, size * 0.06, 0, Math.PI * 2);
  ctx.fill();
}

function drawCave() {
  const cave = getCave();
  if (caveSpriteReady) {
    drawCaveSprite(cave);
    return;
  }

  ctx.save();
  ctx.translate(cave.x, cave.y);

  const rockGradient = ctx.createLinearGradient(0, 0, 0, cave.height);
  rockGradient.addColorStop(0, "#8a8272");
  rockGradient.addColorStop(0.55, "#4c4a43");
  rockGradient.addColorStop(1, "#272923");
  ctx.fillStyle = rockGradient;
  ctx.strokeStyle = "#1e211e";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, cave.height);
  ctx.lineTo(cave.width * 0.08, cave.height * 0.42);
  ctx.quadraticCurveTo(cave.width * 0.3, -8, cave.width * 0.56, cave.height * 0.08);
  ctx.quadraticCurveTo(cave.width * 0.83, cave.height * 0.18, cave.width, cave.height);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const mouthGradient = ctx.createRadialGradient(cave.width * 0.54, cave.height * 0.6, 8, cave.width * 0.54, cave.height * 0.64, cave.width * 0.42);
  mouthGradient.addColorStop(0, "#060708");
  mouthGradient.addColorStop(0.68, "#111316");
  mouthGradient.addColorStop(1, "rgba(32, 35, 33, 0.82)");
  ctx.fillStyle = mouthGradient;
  ctx.beginPath();
  ctx.ellipse(cave.width * 0.54, cave.height * 0.64, cave.width * 0.34, cave.height * 0.46, 0, Math.PI, 0);
  ctx.lineTo(cave.width * 0.88, cave.height);
  ctx.lineTo(cave.width * 0.2, cave.height);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(232, 221, 177, 0.45)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    const x = cave.width * (0.18 + i * 0.15);
    ctx.beginPath();
    ctx.moveTo(x, cave.height * 0.36);
    ctx.lineTo(x + 10, cave.height * 0.72);
    ctx.stroke();
  }

  ctx.fillStyle = "rgba(255, 231, 121, 0.42)";
  ctx.beginPath();
  ctx.ellipse(cave.width * 0.54, cave.height * 0.95, cave.width * 0.42, cave.height * 0.08, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCaveSprite(cave) {
  ctx.save();
  const drawWidth = cave.width * 1.12;
  const drawHeight = cave.height * 1.08;
  const drawX = cave.mouthX - drawWidth * 0.54;
  const drawY = cave.y + cave.height - drawHeight;

  const shadow = ctx.createRadialGradient(cave.mouthX, cave.y + cave.height * 0.96, 6, cave.mouthX, cave.y + cave.height * 0.96, cave.width * 0.45);
  shadow.addColorStop(0, "rgba(9, 11, 10, 0.42)");
  shadow.addColorStop(1, "rgba(9, 11, 10, 0)");
  ctx.fillStyle = shadow;
  ctx.beginPath();
  ctx.ellipse(cave.mouthX, cave.y + cave.height * 0.98, cave.width * 0.48, cave.height * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.shadowColor = "rgba(0, 0, 0, 0.32)";
  ctx.shadowBlur = width < 600 ? 8 : 14;
  ctx.shadowOffsetY = width < 600 ? 4 : 7;
  ctx.drawImage(caveSprite, drawX, drawY, drawWidth, drawHeight);
  ctx.shadowBlur = 0;

  const safeGlow = ctx.createRadialGradient(cave.mouthX, cave.mouthY, cave.width * 0.08, cave.mouthX, cave.mouthY, cave.radius * 0.88);
  safeGlow.addColorStop(0, "rgba(255, 232, 120, 0.2)");
  safeGlow.addColorStop(1, "rgba(255, 232, 120, 0)");
  ctx.fillStyle = safeGlow;
  ctx.beginPath();
  ctx.arc(cave.mouthX, cave.mouthY, cave.radius * 0.88, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCloud(x, y, size) {
  ctx.fillStyle = "rgba(255, 255, 255, 0.78)";
  ctx.beginPath();
  ctx.arc(x - size * 0.45, y + size * 0.08, size * 0.34, 0, Math.PI * 2);
  ctx.arc(x, y - size * 0.08, size * 0.46, 0, Math.PI * 2);
  ctx.arc(x + size * 0.48, y + size * 0.1, size * 0.34, 0, Math.PI * 2);
  ctx.fill();
}

function drawHud() {
  const mobile = width < 600;
  const pad = mobile ? 10 : Math.max(14, width * 0.025);
  const hudHeight = mobile ? 60 : 72;
  const hudWidth = Math.min(mobile ? 265 : 360, width - pad * 2 - (mobile ? 82 : 0));
  const labelFont = mobile ? 21 : 25;
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.82)";
  ctx.strokeStyle = "rgba(39, 81, 49, 0.5)";
  ctx.lineWidth = 2;
  roundRect(pad, pad, hudWidth, hudHeight, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#173423";
  ctx.font = `900 ${labelFont}px Trebuchet MS, Arial`;
  ctx.textBaseline = "top";
  ctx.fillText("Vite:", pad + 12, pad + 8);
  ctx.fillStyle = "#d8243f";
  ctx.fillText("♥".repeat(lives), pad + (mobile ? 68 : 86), pad + 8);
  ctx.fillStyle = "#173423";
  ctx.fillText(`Punti: ${formatScore(score)}`, pad + 12, pad + (mobile ? 34 : 41));
  ctx.restore();
}

function drawDragonValue() {
  const label = formatPower(dragon.value, getDragonDisplayCompareValue());
  const mobile = width < 600;
  const fontSize = mobile ? (selectedDifficulty === "easy" ? 21 : 20) : (selectedDifficulty === "easy" ? 25 : 24);
  const bubbleHeight = mobile ? 28 : 32;
  const bubbleWidth = Math.max(mobile ? 38 : 46, label.length * (fontSize * 0.66) + (mobile ? 18 : 22));
  const x = clamp(dragon.x - bubbleWidth / 2, 8, width - bubbleWidth - 8);
  const y = clamp(
    dragon.y - dragon.size * (mobile ? 1.26 : 1.18) - bubbleHeight,
    6,
    height - bubbleHeight - 6
  );
  ctx.save();
  ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
  ctx.strokeStyle = "rgba(23, 52, 35, 0.72)";
  ctx.lineWidth = mobile ? 2.5 : 3;
  ctx.shadowColor = "rgba(0, 0, 0, 0.2)";
  ctx.shadowBlur = mobile ? 6 : 8;
  roundRect(x, y, bubbleWidth, bubbleHeight, mobile ? 7 : 8);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#173423";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
  ctx.lineWidth = mobile ? 2.5 : 3;
  ctx.font = `900 ${fontSize}px Trebuchet MS, Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeText(label, x + bubbleWidth / 2, y + bubbleHeight / 2 + 1);
  ctx.fillText(label, x + bubbleWidth / 2, y + bubbleHeight / 2 + 1);
  ctx.restore();
}

function drawSafeLabel() {
  if (!dragon || !isDragonInCave()) return;
  const text = "AL SICURO!";
  const fontSize = width < 600 ? 21 : 24;
  const labelWidth = Math.max(132, text.length * fontSize * 0.65 + 28);
  const x = clamp(dragon.x - labelWidth / 2, 12, width - labelWidth - 12);
  const y = dragon.y - dragon.size * 1.1 + 48;
  ctx.save();
  ctx.fillStyle = "rgba(255, 244, 164, 0.92)";
  ctx.strokeStyle = "rgba(43, 60, 29, 0.68)";
  ctx.lineWidth = 3;
  roundRect(x, y, labelWidth, 32, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#173423";
  ctx.font = `900 ${fontSize}px Trebuchet MS, Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + labelWidth / 2, y + 17);
  ctx.restore();
}

function getDragonDisplayCompareValue() {
  const nearby = monsters
    .filter((monster) => distance(monster.x, monster.y, dragon.x, dragon.y) < attackRangeFor(monster) + 80)
    .sort((a, b) => distance(a.x, a.y, dragon.x, dragon.y) - distance(b.x, b.y, dragon.x, dragon.y));
  return nearby[0] ? nearby[0].value : null;
}

function drawDragon() {
  const { x, y, size } = dragon;
  const scaleX = dragon.facing < 0 ? -1 : 1;

  ctx.save();
  ctx.translate(x, y);
  if (isDragonInCave()) {
    const glow = ctx.createRadialGradient(0, 0, size * 0.3, 0, 0, size * 1.35);
    glow.addColorStop(0, "rgba(255, 238, 143, 0.45)");
    glow.addColorStop(1, "rgba(255, 238, 143, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, size * 1.35, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowColor = "rgba(0, 0, 0, 0.32)";
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 8;
  ctx.scale(scaleX, 1);

  if (dragonSpriteReady) {
    const flap = Math.sin(dragon.wingTime) * 0.035;
    const drawWidth = size * 3.45;
    const drawHeight = size * 2.08;
    ctx.rotate(Math.sin(dragon.wingTime * 0.45) * 0.025);
    ctx.transform(1, flap, 0, 1, 0, 0);
    ctx.drawImage(dragonSprite, -drawWidth * 0.48, -drawHeight * 0.52, drawWidth, drawHeight);
    ctx.restore();
    return;
  }

  const flap = Math.sin(dragon.wingTime) * 18;

  const bodyGradient = ctx.createLinearGradient(-size, -size * 0.4, size, size * 0.5);
  bodyGradient.addColorStop(0, "#1d6f39");
  bodyGradient.addColorStop(0.55, "#45ae55");
  bodyGradient.addColorStop(1, "#b8e26a");
  ctx.fillStyle = bodyGradient;
  ctx.strokeStyle = "#104129";
  ctx.lineWidth = 3.5;

  drawDragonWing(-8, -12, -42, -58 - flap, -78, -9 + flap * 0.35, "#74c65f");
  drawDragonWing(16, -10, 48, -54 - flap, 78, -4 + flap * 0.35, "#69bd58");

  ctx.beginPath();
  ctx.ellipse(0, 4, size * 0.82, size * 0.43, 0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#276f35";
  for (let i = -3; i < 3; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 16, -size * 0.32);
    ctx.lineTo(i * 16 + 9, -size * 0.54);
    ctx.lineTo(i * 16 + 18, -size * 0.28);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = bodyGradient;
  ctx.beginPath();
  ctx.moveTo(-size * 0.68, 5);
  ctx.quadraticCurveTo(-size * 1.28, -10, -size * 1.42, -38);
  ctx.quadraticCurveTo(-size * 1.2, 8, -size * 0.78, 29);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f4e5a8";
  ctx.beginPath();
  ctx.moveTo(-size * 1.34, -35);
  ctx.lineTo(-size * 1.47, -50);
  ctx.lineTo(-size * 1.42, -28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = bodyGradient;
  ctx.beginPath();
  ctx.ellipse(size * 0.66, -12, size * 0.38, size * 0.31, -0.08, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#f4e5a8";
  ctx.beginPath();
  ctx.moveTo(size * 0.49, -size * 0.36);
  ctx.lineTo(size * 0.54, -size * 0.68);
  ctx.lineTo(size * 0.66, -size * 0.33);
  ctx.closePath();
  ctx.moveTo(size * 0.78, -size * 0.34);
  ctx.lineTo(size * 0.91, -size * 0.61);
  ctx.lineTo(size * 0.93, -size * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(size * 0.78, -18, 6.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.arc(size * 0.81, -17, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#ffdca8";
  ctx.beginPath();
  ctx.arc(size * 0.96, -6, 5, 0, Math.PI * 2);
  ctx.fill();

  drawFlame(size);
  ctx.restore();
}

function drawDragonWing(ax, ay, bx, by, cx, cy, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = "#104129";
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.quadraticCurveTo(bx, by, cx, cy);
  ctx.quadraticCurveTo(cx * 0.52, cy + 25, ax + 7, ay + 15);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(16, 65, 41, 0.65)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(ax, ay);
  ctx.lineTo(bx, by);
  ctx.moveTo(ax + 8, ay + 12);
  ctx.lineTo(cx * 0.7, cy + 12);
  ctx.stroke();
}

function drawFlame(size) {
  const stretch = attackState ? 1.45 : 1;
  ctx.fillStyle = "#ff6b21";
  ctx.beginPath();
  ctx.moveTo(size * 0.98, -8);
  ctx.quadraticCurveTo(size * 1.32 * stretch, -30, size * 1.55 * stretch, -8);
  ctx.quadraticCurveTo(size * 1.28 * stretch, 1, size * 1.46 * stretch, 18);
  ctx.quadraticCurveTo(size * 1.16, 9, size * 0.98, -8);
  ctx.fill();

  ctx.fillStyle = "#ffd735";
  ctx.beginPath();
  ctx.moveTo(size * 1.08, -8);
  ctx.quadraticCurveTo(size * 1.24 * stretch, -18, size * 1.36 * stretch, -5);
  ctx.quadraticCurveTo(size * 1.21 * stretch, 3, size * 1.31 * stretch, 10);
  ctx.quadraticCurveTo(size * 1.15, 5, size * 1.08, -8);
  ctx.fill();
}

function drawMonster(monster) {
  ctx.save();
  ctx.translate(monster.x, monster.y + Math.sin(monster.wobble) * 4);
  ctx.shadowColor = "rgba(0, 0, 0, 0.3)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 7;

  if (monster.isEasyBoss) {
    const glow = ctx.createRadialGradient(0, 0, monster.size * 0.25, 0, 0, monster.size * 0.95);
    glow.addColorStop(0, "rgba(255, 215, 53, 0.42)");
    glow.addColorStop(1, "rgba(255, 215, 53, 0)");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, monster.size * 0.95, 0, Math.PI * 2);
    ctx.fill();
  }

  const sprite = monsterSprites[monster.kind];
  if (sprite?.ready) {
    drawMonsterSprite(sprite, monster.size, monster.kind, monster.wobble);
  } else {
    if (monster.kind === "slime") drawSlime(monster.size, monster.wobble);
    if (monster.kind === "bat") drawBat(monster.size, monster.wobble);
    if (monster.kind === "ghost") drawGhost(monster.size, monster.wobble);
    if (monster.kind === "spider") drawSpider(monster.size, monster.wobble);
    if (monster.kind === "orc") drawOrc(monster.size);
    if (monster.kind === "mummy") drawMummy(monster.size, monster.wobble);
  }

  drawMonsterNumber(monster);
  ctx.restore();
}

function monsterSpriteScale(kind) {
  const scales = {
    slime: { width: 1.18, height: 1.05 },
    bat: { width: 1.95, height: 1.3 },
    ghost: { width: 1.22, height: 1.4 },
    spider: { width: 1.82, height: 1.18 },
    orc: { width: 1.28, height: 1.45 },
    mummy: { width: 1.2, height: 1.48 }
  };
  return scales[kind] || { width: 1.25, height: 1.25 };
}

function drawMonsterSprite(sprite, size, kind, wobble) {
  const scale = monsterSpriteScale(kind);
  const drawWidth = size * scale.width;
  const drawHeight = size * scale.height;
  const tilt = Math.sin(wobble * 0.8) * 0.035;

  ctx.save();
  ctx.rotate(tilt);
  ctx.drawImage(sprite, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  ctx.restore();
}

function drawSlime(size, wobble) {
  const gradient = ctx.createRadialGradient(-size * 0.12, -8, 6, 0, 12, size * 0.6);
  gradient.addColorStop(0, "#d7ff80");
  gradient.addColorStop(0.55, "#8bcf35");
  gradient.addColorStop(1, "#3d781f");
  ctx.fillStyle = gradient;
  ctx.strokeStyle = "#426a1c";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(0, 12, size * (0.5 + Math.sin(wobble) * 0.03), size * 0.38, 0, Math.PI, 0);
  ctx.lineTo(size * 0.48, 25);
  ctx.quadraticCurveTo(0, 43, -size * 0.48, 25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawMonsterEyes(-10, 5, 20);
}

function drawBat(size, wobble) {
  const flap = Math.sin(wobble * 2) * 12;
  ctx.fillStyle = "#514078";
  ctx.strokeStyle = "#211935";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-size * 0.12, 0);
  ctx.lineTo(-size * 0.82, -22 - flap);
  ctx.lineTo(-size * 0.56, 18 + flap * 0.35);
  ctx.lineTo(0, 10);
  ctx.lineTo(size * 0.56, 18 + flap * 0.35);
  ctx.lineTo(size * 0.82, -22 - flap);
  ctx.lineTo(size * 0.12, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#3b2d5f";
  ctx.beginPath();
  ctx.ellipse(0, 8, size * 0.25, size * 0.31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawMonsterEyes(-8, 0, 16);
}

function drawGhost(size, wobble) {
  const gradient = ctx.createLinearGradient(0, -35, 0, 36);
  gradient.addColorStop(0, "#ffffff");
  gradient.addColorStop(1, "#cbd9eb");
  ctx.fillStyle = gradient;
  ctx.strokeStyle = "#8397ad";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, -4, size * 0.38, Math.PI, 0);
  ctx.lineTo(size * 0.38, 30);
  for (let i = 0; i < 4; i += 1) {
    const x = size * (0.19 - i * 0.13);
    ctx.quadraticCurveTo(x, 20 + Math.sin(wobble + i) * 4, x - size * 0.13, 30);
  }
  ctx.lineTo(-size * 0.38, 30);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawMonsterEyes(-9, -6, 18);
}

function drawSpider(size, wobble) {
  ctx.strokeStyle = "#1e1d2d";
  ctx.lineWidth = 5;
  for (let side of [-1, 1]) {
    for (let i = 0; i < 4; i += 1) {
      const y = -8 + i * 10;
      const step = Math.sin(wobble + i) * 6;
      ctx.beginPath();
      ctx.moveTo(side * 12, y);
      ctx.lineTo(side * (size * 0.42), y - 14 + i * 8 + step);
      ctx.stroke();
    }
  }
  const gradient = ctx.createRadialGradient(-8, -4, 5, 0, 8, size * 0.38);
  gradient.addColorStop(0, "#5d5977");
  gradient.addColorStop(1, "#28263a");
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.ellipse(0, 8, size * 0.35, size * 0.31, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  drawMonsterEyes(-10, 1, 20);
}

function drawOrc(size) {
  const gradient = ctx.createLinearGradient(0, -25, 0, 32);
  gradient.addColorStop(0, "#a2cc5b");
  gradient.addColorStop(1, "#477d31");
  ctx.fillStyle = gradient;
  ctx.strokeStyle = "#2e5220";
  ctx.lineWidth = 4;
  roundRect(-size * 0.4, -23, size * 0.8, size * 0.74, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = "#f0e0b4";
  ctx.beginPath();
  ctx.moveTo(-size * 0.3, -8);
  ctx.lineTo(-size * 0.62, -19);
  ctx.lineTo(-size * 0.35, 8);
  ctx.closePath();
  ctx.moveTo(size * 0.3, -8);
  ctx.lineTo(size * 0.62, -19);
  ctx.lineTo(size * 0.35, 8);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  drawMonsterEyes(-11, -8, 22);
  ctx.strokeStyle = "#223117";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-12, 18);
  ctx.quadraticCurveTo(0, 27, 14, 18);
  ctx.stroke();
}

function drawMummy(size, wobble) {
  const sway = Math.sin(wobble * 1.3) * size * 0.04;
  const bodyGradient = ctx.createLinearGradient(0, -size * 0.46, 0, size * 0.46);
  bodyGradient.addColorStop(0, "#e4d7b2");
  bodyGradient.addColorStop(0.58, "#b9aa86");
  bodyGradient.addColorStop(1, "#766b55");
  ctx.fillStyle = bodyGradient;
  ctx.strokeStyle = "#4d4638";
  ctx.lineWidth = 4;
  roundRect(-size * 0.31 + sway, -size * 0.45, size * 0.62, size * 0.92, 11);
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = "rgba(72, 63, 47, 0.76)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i += 1) {
    const y = -size * 0.34 + i * size * 0.13;
    ctx.beginPath();
    ctx.moveTo(-size * 0.26 + (i % 2 ? 3 : -3) + sway, y);
    ctx.lineTo(size * 0.26 + (i % 2 ? -4 : 4) + sway, y + size * 0.05);
    ctx.stroke();
  }

  ctx.strokeStyle = "#5f543f";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-size * 0.25 + sway, -size * 0.08);
  ctx.lineTo(-size * 0.48 + sway * 0.5, size * 0.1);
  ctx.moveTo(size * 0.25 + sway, -size * 0.08);
  ctx.lineTo(size * 0.5 + sway * 0.5, -size * 0.02);
  ctx.stroke();

  ctx.fillStyle = "#15130f";
  roundRect(-size * 0.22 + sway, -size * 0.19, size * 0.44, size * 0.16, 6);
  ctx.fill();
  ctx.fillStyle = "#f8f4df";
  ctx.beginPath();
  ctx.arc(-size * 0.08 + sway, -size * 0.11, size * 0.04, 0, Math.PI * 2);
  ctx.arc(size * 0.1 + sway, -size * 0.11, size * 0.04, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#111111";
  ctx.beginPath();
  ctx.arc(-size * 0.07 + sway, -size * 0.105, size * 0.018, 0, Math.PI * 2);
  ctx.arc(size * 0.11 + sway, -size * 0.105, size * 0.018, 0, Math.PI * 2);
  ctx.fill();
}

function drawMonsterEyes(leftX, y, spacing) {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(leftX, y, 5, 0, Math.PI * 2);
  ctx.arc(leftX + spacing, y, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#101118";
  ctx.beginPath();
  ctx.arc(leftX + 1, y + 1, 2.5, 0, Math.PI * 2);
  ctx.arc(leftX + spacing + 1, y + 1, 2.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawMonsterNumber(monster) {
  const { value, size, kind } = monster;
  const label = formatPower(value, dragon.value);
  const mobile = width < 600;
  const fontSize = mobile ? (selectedDifficulty === "easy" ? 19 : 18) : (selectedDifficulty === "easy" ? 23 : 22);
  const labelHeight = mobile ? 25 : 30;
  const labelWidth = Math.max(mobile ? 32 : 40, label.length * (fontSize * 0.66) + (mobile ? 16 : 20));
  const scale = monsterSpriteScale(kind);
  const spriteTop = -size * (scale.height / 2);
  const gap = mobile ? 14 : 11;
  let labelY = spriteTop - gap - labelHeight;
  if (monster.y > 0) {
    labelY = Math.max(labelY, 6 - monster.y);
  }

  ctx.fillStyle = "rgba(255, 255, 255, 0.96)";
  ctx.strokeStyle = "rgba(0, 0, 0, 0.58)";
  ctx.lineWidth = mobile ? 2.5 : 3;
  ctx.shadowColor = "rgba(0, 0, 0, 0.18)";
  ctx.shadowBlur = mobile ? 5 : 7;
  roundRect(-labelWidth / 2, labelY, labelWidth, labelHeight, mobile ? 7 : 8);
  ctx.fill();
  ctx.stroke();

  ctx.shadowBlur = 0;
  ctx.fillStyle = "#111827";
  ctx.strokeStyle = "rgba(255, 255, 255, 0.9)";
  ctx.lineWidth = mobile ? 2.5 : 3;
  ctx.font = `900 ${fontSize}px Trebuchet MS, Arial`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.strokeText(label, 0, labelY + labelHeight / 2 + 1);
  ctx.fillText(label, 0, labelY + labelHeight / 2 + 1);
}

function drawEffect(effect) {
  const alpha = 1 - effect.age / effect.life;
  ctx.save();
  ctx.globalAlpha = Math.max(0, alpha);

  if (effect.type === "text") {
    const fontSize = effect.size === "large" ? (width < 600 ? 27 : 34) : (width < 600 ? 23 : 31);
    ctx.fillStyle = effect.color;
    ctx.strokeStyle = "rgba(0, 0, 0, 0.35)";
    ctx.lineWidth = 6;
    ctx.font = `900 ${fontSize}px Trebuchet MS, Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const y = effect.y - effect.age * 0.06;
    drawFittedText(effect.text, effect.x, y, width - 24);
  } else if (effect.type === "milestone") {
    const pulse = 1 + Math.sin(effect.age / 90) * 0.025;
    const alphaIn = Math.min(1, effect.age / 180);
    const alphaOut = Math.min(1, (effect.life - effect.age) / 320);
    ctx.globalAlpha = Math.max(0, Math.min(alphaIn, alphaOut));
    ctx.translate(width / 2, height * 0.34);
    ctx.scale(pulse, pulse);
    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.strokeStyle = "rgba(200, 92, 25, 0.72)";
    ctx.lineWidth = 5;
    roundRect(-Math.min(330, width - 28) / 2, -58, Math.min(330, width - 28), 112, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#c85c19";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    ctx.lineWidth = 5;
    ctx.font = `900 ${width < 600 ? 30 : 39}px Trebuchet MS, Arial`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    drawFittedText(effect.title, 0, -18, Math.min(300, width - 52));
    ctx.fillStyle = "#265a31";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.95)";
    ctx.lineWidth = 4;
    ctx.font = `900 ${width < 600 ? 18 : 23}px Trebuchet MS, Arial`;
    drawFittedText(effect.subtitle, 0, 26, Math.min(300, width - 52));
  } else {
    ctx.fillStyle = effect.color;
    effect.sparks.forEach((spark) => {
      ctx.beginPath();
      ctx.arc(spark.x, spark.y, spark.size, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  ctx.restore();
}

function drawFittedText(text, x, y, maxWidth) {
  let currentFont = ctx.font;
  let match = currentFont.match(/(\d+)px/);
  let size = match ? Number(match[1]) : 28;
  while (ctx.measureText(text).width > maxWidth && size > 18) {
    size -= 1;
    currentFont = currentFont.replace(/\d+px/, `${size}px`);
    ctx.font = currentFont;
  }
  ctx.strokeText(text, x, y);
  ctx.fillText(text, x, y);
}

function roundRect(x, y, rectWidth, rectHeight, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + rectWidth - radius, y);
  ctx.quadraticCurveTo(x + rectWidth, y, x + rectWidth, y + radius);
  ctx.lineTo(x + rectWidth, y + rectHeight - radius);
  ctx.quadraticCurveTo(x + rectWidth, y + rectHeight, x + rectWidth - radius, y + rectHeight);
  ctx.lineTo(x + radius, y + rectHeight);
  ctx.quadraticCurveTo(x, y + rectHeight, x, y + rectHeight - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function unlockAudio() {
  if (!audioContext) {
    const AudioCtor = window.AudioContext || window.webkitAudioContext;
    if (AudioCtor) audioContext = new AudioCtor();
  }
  if (audioContext && audioContext.state === "suspended") {
    audioContext.resume();
  }
}

function playFlameSound() {
  unlockAudio();
  if (!audioContext) return;

  const duration = 0.45;
  const bufferSize = audioContext.sampleRate * duration;
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i += 1) {
    const t = i / bufferSize;
    const noise = Math.random() * 2 - 1;
    data[i] = noise * (1 - t) * 0.55;
  }

  const source = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();
  source.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(950, audioContext.currentTime);
  filter.frequency.exponentialRampToValueAtTime(160, audioContext.currentTime + duration);
  gain.gain.setValueAtTime(0.001, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.3, audioContext.currentTime + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + duration);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);
  source.start();
  source.stop(audioContext.currentTime + duration);
}

playButton.addEventListener("click", showHowTo);
startMissionButton.addEventListener("click", newGame);
retryButton.addEventListener("click", newGame);
attackButton.addEventListener("click", attack);
attackButton.addEventListener("pointerdown", unlockAudio);
menuButton.addEventListener("click", returnToMenu);

difficultyButtons.forEach((button) => {
  button.addEventListener("click", () => setDifficulty(button.dataset.difficulty));
});

window.addEventListener("keydown", (event) => {
  if (event.code === "Escape" && running) {
    event.preventDefault();
    returnToMenu();
    return;
  }
  if (event.code === "Space") {
    event.preventDefault();
    attack();
  }
  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    keys.left = true;
  }
  if (event.code === "ArrowRight" || event.code === "KeyD") {
    keys.right = true;
  }
  if (event.code === "ArrowUp" || event.code === "KeyW") {
    keys.up = true;
  }
  if (event.code === "ArrowDown" || event.code === "KeyS") {
    keys.down = true;
  }
});

window.addEventListener("keyup", (event) => {
  if (event.code === "ArrowLeft" || event.code === "KeyA") {
    keys.left = false;
  }
  if (event.code === "ArrowRight" || event.code === "KeyD") {
    keys.right = false;
  }
  if (event.code === "ArrowUp" || event.code === "KeyW") {
    keys.up = false;
  }
  if (event.code === "ArrowDown" || event.code === "KeyS") {
    keys.down = false;
  }
});

canvas.addEventListener("pointerdown", (event) => {
  pointerMoveActive = true;
  moveDragonToPointer(event);
  unlockAudio();
});

canvas.addEventListener("pointermove", (event) => {
  if (pointerMoveActive) moveDragonToPointer(event);
});

window.addEventListener("pointerup", () => {
  pointerMoveActive = false;
});

function moveDragonToPointer(event) {
  if (!running || attackState) return;
  const rect = canvas.getBoundingClientRect();
  dragon.homeX = clamp(event.clientX - rect.left, dragonMinX(), dragonMaxX());
  dragon.homeY = clamp(event.clientY - rect.top, dragonMinY(), dragonMaxY());
  dragon.facing = dragon.homeX >= dragon.x ? 1 : -1;
}

window.addEventListener("resize", resizeCanvas);
window.addEventListener("resize", updateControlHint);
setDifficulty("easy");
resizeCanvas();

window.__draghiDebug = () => ({
  running,
  lives,
  maxLives: currentSettings().maxLives,
  nightsSurvived,
  atmosphereTime: Math.round(atmosphereTime()),
  atmospherePhase: currentAtmospherePhase(),
  nightRewardGranted,
  score,
  dragon: dragon ? {
    value: dragon.value,
    x: Math.round(dragon.x),
    y: Math.round(dragon.y),
    homeX: Math.round(dragon.homeX)
  } : null,
  monsters: monsters.map((monster) => ({
    kind: monster.kind,
    value: monster.value,
    x: Math.round(monster.x),
    y: Math.round(monster.y),
    nearEdge: isMonsterNearEdge(monster),
    attackable: dragon ? distance(monster.x, monster.y, dragon.x, dragon.y) < attackRangeFor(monster) : false
  }))
});
