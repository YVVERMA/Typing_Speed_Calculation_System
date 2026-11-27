// ==========================================
// 1. PASSAGES FOR EACH LEVEL
// ==========================================

const ENGLISH_PASSAGES = {
  // Beginner: short and simple words
  beginner: [
    "the sun is up and the sky is blue. i can see a red bird on the tree. it sings a song for me. i like to sit and listen to it.",
    "my dog runs fast in the park. he likes to jump and play with a ball. we walk home when the sun goes down and then we eat.",
    "i have a big red bag. in the bag i keep a book, a pen and a cup. every day i go to school with my friends and we have fun.",
    "we play a game at home. you pick a card and i pick a card. the one with the big number wins. then we laugh and play again.",
    "it is a nice day to learn to type. sit straight, keep your hands on the keys, and look at the screen. go slow and do not rush.",
    "mom made hot tea and warm bread. we sat by the window and watched the rain fall. it was a calm and happy day for all of us.",
  ],

  // Intermediate: normal paragraphs with capital letters and punctuation
  intermediate: [
    "The quick brown fox jumps over the lazy dog while the sun sets slowly behind the hills. Practice makes a person faster, but steady rhythm matters more than raw speed. Keep your eyes on the text and let your fingers find the keys.",
    "Every program starts with a simple idea. You write a few lines, run them, see what breaks, and fix it. Over time the small fixes add up, and the idea grows into something that other people can use every day.",
    "Rain tapped softly on the window as the town woke up. Shops opened one by one, bicycles rolled across wet streets, and the smell of fresh bread drifted from the corner bakery to the old clock tower.",
    "Good habits are built in small steps. Read a little each day, write down what you learn, and review it at the end of the week. Progress feels slow at first, then one day you look back and notice how far you have come.",
    "A web page is made of three parts: structure, style, and behavior. HTML gives the page its bones, CSS gives it a look, and JavaScript makes it respond when someone clicks, types, or scrolls.",
  ],

  // Advanced: numbers, symbols, brackets and long sentences
  advanced: [
    "In 2026, more than 4,500 students joined the national hackathon; 87% of them built web apps with JavaScript, and 62% added an AI feature (such as a chatbot) before the final demo on March 14th.",
    "A function should do one job well: it takes input, applies logic, and returns a result. If (score >= 90 && mistakes <= 2) then the user is promoted to the next level; otherwise, practice continues!",
    "\"Why is my code failing?\" she asked. The answer was simple: a missing semicolon on line 128, a misspelled variable named userCount, and an unclosed bracket { } near the end of the file.",
    "Version 3.2.1 of the library fixes 14 bugs, removes 2 deprecated methods, and improves loading speed by 35%. Update your package.json, run npm install, and test everything before deploying to production.",
    "The user's profile (ID #4821) was saved at 10:45 AM, but the email address john.doe@example.com failed validation. Please re-enter it carefully, then click Submit & Continue.",
    "There is a strange, quiet beauty in loving someone from a distance. You learn to memorize the small things they do, the way their eyes light up when they talk about something they love, or the sound of their laugh from across the room, all while keeping those feelings safely locked away. You become an audience of one to their life, clapping for their happiness even though you aren't the reason behind it.",
  ],
};

// Goal for each level. A user who reaches the goal is moved to the next level.
const ENGLISH_LEVELS = {
  beginner: { label: "Beginner", wpm: 20, acc: 90, next: "intermediate" },
  intermediate: { label: "Intermediate", wpm: 40, acc: 92, next: "advanced" },
  advanced: { label: "Advanced", wpm: 60, acc: 94, next: null },
};

// All languages together (the Hindi data is in hindi.js)
const PASSAGES = { en: ENGLISH_PASSAGES, hi: HINDI_PASSAGES };
const LEVELS = { en: ENGLISH_LEVELS, hi: HINDI_LEVELS };
const DEFAULT_LEVEL = { en: "beginner", hi: "basic" };

// Words used by the typing games
const WORDS = [
  "javascript", "keyboard", "function", "variable", "browser", "program",
  "website", "network", "developer", "database", "algorithm", "internet",
  "compiler", "software", "hardware", "server", "python", "coding",
  "array", "string", "object", "method", "syntax", "button", "design",
  "layout", "mobile", "screen", "cursor", "script", "module", "debug",
  "logic", "loop", "class", "style", "image", "email", "click", "cloud",
];

// Second color of each theme (used in gradients)
const THEME_SECOND = ["#7c3aed", "#06b6d4", "#f59e0b", "#a855f7", "#84cc16", "#06b6d4"];

// Colors used for the automatic color change (every 30 seconds)
const THEMES = [
  { primary: "#4f46e5", rgb: "79, 70, 229", light: "#eef2ff", bg: "#f4f7fb" }, // indigo
  { primary: "#0d9488", rgb: "13, 148, 136", light: "#e6f7f5", bg: "#eefaf8" }, // teal
  { primary: "#ea580c", rgb: "234, 88, 12", light: "#fff1e6", bg: "#fff8f1" }, // orange
  { primary: "#db2777", rgb: "219, 39, 119", light: "#fde8f1", bg: "#fff1f7" }, // pink
  { primary: "#16a34a", rgb: "22, 163, 74", light: "#e6f7ec", bg: "#f0fbf4" }, // green
  { primary: "#2563eb", rgb: "37, 99, 235", light: "#e8f0ff", bg: "#f0f5ff" }, // blue
];

// ==========================================
// 2. SELECT HTML ELEMENTS
// ==========================================

const getElement = (id) => document.getElementById(id);

const textElement = getElement("text");
const typingInput = getElement("hidden");
const typingBox = getElement("box");
const hintElement = getElement("hint");
const resultSection = getElement("result");

// ==========================================
// 3. SAVE AND LOAD SETTINGS (localStorage)
// ==========================================

function loadValue(key, fallback) {
  try {
    const value = localStorage.getItem("tst_" + key);
    return value === null ? fallback : value;
  } catch (error) {
    return fallback;
  }
}

function saveValue(key, value) {
  try {
    localStorage.setItem("tst_" + key, String(value));
  } catch (error) {
    // Storage is not available, so the setting is not saved
  }
}

// ==========================================
// 4. TEST VARIABLES
// ==========================================

let testDuration = 60;
let currentLang = loadValue("lang", "en");
if (!LEVELS[currentLang]) currentLang = "en";

// Hindi keyboard: "kruti" (Kruti Dev 010), "inscript" or "own" (the computer's Hindi keyboard)
let currentLayout = loadValue("layout", "kruti");
if (!["kruti", "inscript", "own"].includes(currentLayout)) currentLayout = "kruti";

const useKruti = () => currentLang === "hi" && currentLayout === "kruti";

let currentLevel = loadValue("level_" + currentLang, DEFAULT_LEVEL[currentLang]);
if (!LEVELS[currentLang][currentLevel]) currentLevel = DEFAULT_LEVEL[currentLang];

let currentPassage = "";
let characterSpans = [];

let isStarted = false;
let isFinished = false;

let startTime = 0;
let timerInterval = null;

let previousLength = 0; // used to find the newly typed character
let themeSlot = 0; // changes every 30 seconds

// ==========================================
// 5. SOUND EFFECTS (Web Audio API, no files needed)
// ==========================================

let soundOn = loadValue("sound", "on") === "on";
let showKeyboard = loadValue("kb", "on") === "on";
let audioContext = null;

function getAudio() {
  if (!audioContext) {
    try {
      audioContext = new (window.AudioContext || window.webkitAudioContext)();
    } catch (error) {
      return null;
    }
  }

  if (audioContext.state === "suspended") audioContext.resume();

  return audioContext;
}

function playTone(frequency, duration, type, volume, delay = 0) {
  if (!soundOn) return;

  const context = getAudio();
  if (!context) return;

  const start = context.currentTime + delay;
  const oscillator = context.createOscillator();
  const gain = context.createGain();

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(volume, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  oscillator.connect(gain);
  gain.connect(context.destination);

  oscillator.start(start);
  oscillator.stop(start + duration);
}

const sounds = {
  // Normal correct key
  key: () => playTone(650 + Math.random() * 120, 0.04, "square", 0.03),

  // A word is completed (space typed correctly)
  word: () => {
    playTone(880, 0.07, "sine", 0.07);
    playTone(1320, 0.09, "sine", 0.06, 0.06);
  },

  // Wrong key
  wrong: () => playTone(140, 0.12, "sawtooth", 0.06),

  // Test finished
  finish: () => {
    [523, 659, 784, 1047].forEach((note, i) => {
      playTone(note, 0.18, "triangle", 0.08, i * 0.12);
    });
  },
};

function updateSoundButton() {
  const button = getElement("soundBtn");
  button.textContent = "Sound: " + (soundOn ? "On" : "Off");
  button.setAttribute("aria-pressed", soundOn ? "true" : "false");
}

// ==========================================
// 6. AUTOMATIC COLOR CHANGE (every 30 seconds)
// ==========================================

function applyTheme(index) {
  const theme = THEMES[index % THEMES.length];
  const root = document.documentElement.style;

  root.setProperty("--primary", theme.primary);
  root.setProperty("--primary-rgb", theme.rgb);
  root.setProperty("--primary-light", theme.light);
  root.setProperty("--bg", theme.bg);
  root.setProperty("--primary-2", THEME_SECOND[index % THEME_SECOND.length]);
}

// ==========================================
// 7. HELPER FUNCTIONS
// ==========================================

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}

// Show time as m:ss
function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, "0");
  return minutes + ":" + rest;
}

// Build enough text for the selected level and duration
function buildPassage() {
  let pool = PASSAGES[currentLang][currentLevel];

  // Kruti Dev: skip words that need special Alt-code keys
  if (useKruti()) {
    pool = pool
      .map((passage) => passage.split(" ").filter(isKrutiTypable).join(" "))
      .filter((passage) => passage.length > 0);
  }
  const neededCharacters = testDuration * (currentLang === "hi" ? 4 : 8);

  let text = "";
  let order = [];

  while (text.length < neededCharacters) {
    if (order.length === 0) order = shuffle(pool.slice());

    text += (text ? " " : "") + order.pop();
  }

  return text;
}

function updateInfo() {
  const level = LEVELS[currentLang][currentLevel];
  const best = loadValue("best_" + currentLang + "_" + currentLevel, "0");

  getElement("info").textContent =
    "Level: " + level.label +
    ". Goal: " + level.wpm + " WPM with " + level.acc + "% accuracy." +
    " Your best: " + best + " WPM." +
    " The page color changes every 30 seconds.";
}

function setPressed(selector, activeButton) {
  document.querySelectorAll(selector).forEach((item) => {
    item.setAttribute("aria-pressed", item === activeButton ? "true" : "false");
  });
}

// Play the entrance animation again
function animateIn(element) {
  element.classList.remove("enter");

  void element.offsetWidth; // restart the animation

  element.classList.add("enter");
}

// Time left bar (fraction from 1 to 0)
function setTimeBar(fraction) {
  const fill = getElement("timeFill");

  fill.style.width = Math.max(0, Math.min(1, fraction)) * 100 + "%";

  fill.parentElement.classList.toggle("low", fraction > 0 && fraction <= 0.15);
}

// Confetti when the user reaches a goal or a new best score
function celebrate() {
  const canvas = getElement("confetti");

  if (!canvas) return;

  // Less motion: no confetti
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const context = canvas.getContext ? canvas.getContext("2d") : null;

  if (!context) return;

  const width = (canvas.width = window.innerWidth);
  const height = (canvas.height = window.innerHeight);

  const style = getComputedStyle(document.documentElement);

  const colors = [
    style.getPropertyValue("--primary").trim() || "#4f46e5",
    style.getPropertyValue("--primary-2").trim() || "#7c3aed",
    "#f59e0b", "#ec4899", "#22c55e", "#06b6d4",
  ];

  const pieces = Array.from({ length: 150 }, () => ({
    x: width / 2 + (Math.random() - 0.5) * 240,
    y: height * 0.35,
    vx: (Math.random() - 0.5) * 15,
    vy: -Math.random() * 15 - 4,
    size: 6 + Math.random() * 7,
    color: colors[Math.floor(Math.random() * colors.length)],
    angle: Math.random() * 6,
    spin: (Math.random() - 0.5) * 0.35,
  }));

  let frame = 0;

  function draw() {
    context.clearRect(0, 0, width, height);

    pieces.forEach((piece) => {
      piece.vy += 0.36;
      piece.vx *= 0.99;
      piece.x += piece.vx;
      piece.y += piece.vy;
      piece.angle += piece.spin;

      context.save();
      context.translate(piece.x, piece.y);
      context.rotate(piece.angle);
      context.globalAlpha = Math.max(0, 1 - frame / 160);
      context.fillStyle = piece.color;
      context.fillRect(-piece.size / 2, -piece.size / 3, piece.size, piece.size * 0.6);
      context.restore();
    });

    frame++;

    if (frame < 160) {
      requestAnimationFrame(draw);
    } else {
      context.clearRect(0, 0, width, height);
    }
  }

  draw();
}

// A wave when a button is clicked
document.addEventListener("click", (event) => {
  const button = event.target.closest ? event.target.closest("button") : null;

  if (!button || button.disabled) return;

  const box = button.getBoundingClientRect();
  const size = Math.max(box.width, box.height);

  const ripple = document.createElement("span");

  ripple.className = "ripple";
  ripple.style.width = ripple.style.height = size + "px";
  ripple.style.left = event.clientX - box.left - size / 2 + "px";
  ripple.style.top = event.clientY - box.top - size / 2 + "px";

  button.appendChild(ripple);

  setTimeout(() => ripple.remove(), 600);
});

// ==========================================
// 8. START A NEW TEST
// ==========================================

function startNewTest() {
  clearInterval(timerInterval);

  isStarted = false;
  isFinished = false;

  startTime = 0;
  previousLength = 0;
  themeSlot = 0;

  applyTheme(0);

  // Reset the typing input
  typingInput.value = "";
  typingInput.disabled = false;

  // Build the passage for the selected level and duration
  currentPassage = buildPassage();

  if (currentLang === "hi") prepareKrutiWords(currentPassage);

  displayPassage();

  typingBox.scrollTop = 0;

  refreshKeyHint();

  resultSection.classList.remove("show");
  getElement("nextLevel").hidden = true;

  hintElement.style.display = "";

  getElement("sTime").textContent = formatTime(testDuration);
  setTimeBar(1);
  animateIn(typingBox);

  updateInfo();
  updateStatistics(0);

  typingInput.focus();
}

// ==========================================
// 9. DISPLAY PASSAGE
// ==========================================

function displayPassage() {
  textElement.innerHTML = "";

  characterSpans = [];

  // Create a span for every character
  [...currentPassage].forEach((character, index) => {
    const span = document.createElement("span");

    span.textContent = character;

    if (index === 0) {
      span.classList.add("cur");
    }

    textElement.appendChild(span);

    characterSpans.push(span);
  });

  textElement.classList.add("idle");
}

// ==========================================
// 10. CALCULATE CORRECT CHARACTERS
// ==========================================

function countCorrectCharacters() {
  const typedText = typingInput.value;

  let correctCharacters = 0;

  for (let i = 0; i < typedText.length; i++) {
    if (typedText[i] === currentPassage[i]) {
      correctCharacters++;
    }
  }

  return correctCharacters;
}

// ==========================================
// 11. CALCULATE TEST RESULTS
// ==========================================

// Typed and correct characters (Kruti Dev mode checks word by word)
function getTypingCounts() {
  if (useKruti()) {
    const state = analyzeKruti();

    return { correct: state.correct, typed: state.typed };
  }

  return { correct: countCorrectCharacters(), typed: typingInput.value.length };
}

function calculateResults(elapsedSeconds) {
  const counts = getTypingCounts();

  const typedText = { length: counts.typed }; // only the length is needed here

  const correctCharacters = counts.correct;

  // Count incorrect characters currently in the input
  const mistakes = typedText.length - correctCharacters;

  // Calculate elapsed time in minutes
  const elapsedMinutes = Math.max(elapsedSeconds, 1) / 60;

  // Words Per Minute
  const wpm = Math.round(correctCharacters / 5 / elapsedMinutes);

  // Raw WPM
  const rawWPM = Math.round(typedText.length / 5 / elapsedMinutes);

  // Accuracy
  const accuracy =
    typedText.length > 0
      ? Math.round((correctCharacters / typedText.length) * 100)
      : 100;

  return {
    wpm,
    raw: rawWPM,
    accuracy,
    correct: correctCharacters,
    mistakes,
    total: typedText.length,
  };
}

// ==========================================
// 12. UPDATE LIVE STATISTICS
// ==========================================

function updateStatistics(elapsedSeconds) {
  const results = calculateResults(elapsedSeconds);

  getElement("sWpm").textContent = isStarted ? results.wpm : 0;

  getElement("sAcc").textContent = results.accuracy + "%";

  const mistakeBox = getElement("sMis");

  // The mistakes number jumps when a new mistake is made
  if (Number(mistakeBox.textContent) < results.mistakes) {
    mistakeBox.classList.remove("pop");
    void mistakeBox.offsetWidth;
    mistakeBox.classList.add("pop");
  }

  mistakeBox.textContent = results.mistakes;
}

// ==========================================
// 13. UPDATE PASSAGE COLORS AND SCROLL
// ==========================================

function updatePassageDisplay() {
  // Kruti Dev mode: the paragraph is checked word by word
  if (useKruti()) {
    renderKruti();
    refreshKeyHint();
    return;
  }

  const typedText = typingInput.value;

  characterSpans.forEach((span, index) => {
    span.className = "";

    if (index < typedText.length) {
      if (typedText[index] === currentPassage[index]) {
        span.classList.add("ok");
      } else {
        span.classList.add("bad");
      }
    }
  });

  // The letter just typed glows for a moment
  if (typedText.length > 0 && characterSpans[typedText.length - 1]) {
    characterSpans[typedText.length - 1].classList.add("pop");
  }

  // Highlight the next character and keep it in the middle of the box
  if (typedText.length < characterSpans.length) {
    const nextSpan = characterSpans[typedText.length];

    nextSpan.classList.add("cur");

    typingBox.scrollTop = Math.max(
      0,
      nextSpan.offsetTop - typingBox.clientHeight / 2 + 20,
    );

    // Hindi mode: show the next key on the on-screen keyboard
    refreshKeyHint();
  }
}

// ==========================================
// 14. START AND UPDATE TIMER
// ==========================================

function updateTimer() {
  const elapsedSeconds = (Date.now() - startTime) / 1000;

  const remainingTime = Math.max(0, Math.ceil(testDuration - elapsedSeconds));

  getElement("sTime").textContent = formatTime(remainingTime);
  setTimeBar(remainingTime / testDuration);

  // Change the page color every 30 seconds
  const slot = Math.floor(elapsedSeconds / 30);

  if (slot !== themeSlot) {
    themeSlot = slot;
    applyTheme(slot);
  }

  updateStatistics(elapsedSeconds);

  // Finish when the timer reaches zero
  if (elapsedSeconds >= testDuration) {
    finishTest(testDuration);
  }
}

// ==========================================
// 15. FINISH TEST
// ==========================================

function finishTest(elapsedSeconds) {
  if (isFinished) return;

  isFinished = true;

  clearInterval(timerInterval);

  typingInput.disabled = true;

  sounds.finish();

  const results = calculateResults(elapsedSeconds);
  const level = LEVELS[currentLang][currentLevel];

  // Display final results
  getElement("rWpm").textContent = results.wpm;
  getElement("rAcc").textContent = results.accuracy + "%";
  getElement("rMis").textContent = results.mistakes;
  getElement("rChars").textContent = results.correct;
  getElement("rRaw").textContent = results.raw;

  // Check the goal of the current level
  const reachedGoal = results.wpm >= level.wpm && results.accuracy >= level.acc;

  let message;

  if (reachedGoal && level.next) {
    message =
      "Great work! You reached the " + level.label +
      " goal. Try the " + LEVELS[currentLang][level.next].label + " level next.";
  } else if (reachedGoal) {
    message = "Excellent! You have mastered the Advanced level.";
  } else if (results.accuracy < level.acc) {
    message =
      "Good try! Slow down and focus on accuracy (goal: " + level.acc + "%).";
  } else {
    message =
      "Good try! Keep practicing to reach " + level.wpm + " WPM.";
  }

  // Save the best score of this level
  const bestKey = "best_" + currentLang + "_" + currentLevel;
  const best = Number(loadValue(bestKey, "0"));

  if (results.total >= 20 && results.wpm > best) {
    saveValue(bestKey, results.wpm);
    message += " New best score!";
  }

  getElement("rMsg").textContent = message;

  // Show the "next level" button only when the goal is reached
  getElement("nextLevel").hidden = !(reachedGoal && level.next);

  if (reachedGoal) celebrate();

  getElement("sTime").textContent = formatTime(
    Math.max(0, Math.ceil(testDuration - elapsedSeconds)),
  );

  updateStatistics(elapsedSeconds);
  updateInfo();

  resultSection.classList.add("show");
}

// ==========================================
// 16. HANDLE USER TYPING (with sound)
// ==========================================

typingInput.addEventListener("input", () => {
  if (isFinished) return;

  const typedText = typingInput.value;

  // Start timer when the user enters the first character
  if (!isStarted && typedText.length > 0) {
    isStarted = true;

    startTime = Date.now();

    textElement.classList.remove("idle");

    hintElement.style.display = "none";

    timerInterval = setInterval(updateTimer, 200);
  }

  // Play a sound for the newly typed character
  if (useKruti()) {
    playKrutiSound();
  } else if (typedText.length > previousLength) {
    const index = typedText.length - 1;
    const typedCharacter = typedText[index];

    markKey(typedCharacter, typedCharacter !== currentPassage[index]);

    if (typedCharacter !== currentPassage[index]) {
      sounds.wrong();
    } else if (typedCharacter === " ") {
      sounds.word(); // a word is finished
    } else {
      sounds.key();
    }
  }

  previousLength = typedText.length;

  updatePassageDisplay();

  const elapsedSeconds = isStarted ? (Date.now() - startTime) / 1000 : 0;

  updateStatistics(elapsedSeconds);

  // Finish when the complete passage is typed
  const complete = useKruti()
    ? analyzeKruti().done
    : typedText.length >= currentPassage.length;

  if (complete) {
    finishTest(elapsedSeconds);
  }
});

// Pasting text is not allowed in the test
typingInput.addEventListener("paste", (event) => event.preventDefault());

// ==========================================
// 17. BUTTONS: LEVEL, DURATION, SOUND, RESTART
// ==========================================

typingBox.addEventListener("click", () => {
  if (!isFinished) {
    typingInput.focus();
  }
});

// Duration buttons (30s, 60s, 2 min, 5 min, 10 min)
document.querySelectorAll("[data-d]").forEach((button) => {
  button.addEventListener("click", () => {
    testDuration = Number(button.dataset.d);

    setPressed("[data-d]", button);

    startNewTest();
  });
});

// Level buttons are created for the selected language
function buildLevelButtons() {
  const bar = getElement("levelBar");

  bar.querySelectorAll("button").forEach((button) => button.remove());

  Object.keys(LEVELS[currentLang]).forEach((key) => {
    const button = document.createElement("button");

    button.type = "button";
    button.dataset.level = key;
    button.textContent = LEVELS[currentLang][key].label;
    button.setAttribute("aria-pressed", key === currentLevel ? "true" : "false");

    button.addEventListener("click", () => chooseLevel(key));

    bar.appendChild(button);
  });
}

function chooseLevel(levelName) {
  currentLevel = levelName;

  saveValue("level_" + currentLang, levelName);

  setPressed("[data-level]", document.querySelector('[data-level="' + levelName + '"]'));

  startNewTest();
}

getElement("nextLevel").addEventListener("click", () => {
  chooseLevel(LEVELS[currentLang][currentLevel].next);
});

// Hindi keyboard layout buttons (Kruti Dev / Inscript / own keyboard)
const LAYOUT_NOTES = {
  kruti: "Kruti Dev 010: type with your English keyboard, exactly as in the Kruti Dev font. The key f is pressed before the letter (f then d gives कि). The number keys type Hindi numbers.",
  inscript: "Inscript: type with your English keyboard and Hindi letters appear. Hold Shift for the small letter on a key.",
  own: "Use the Hindi keyboard of your computer or phone (for example Windows Hindi or Google Input Tools).",
};

function applyLayoutView() {
  setPressed("[data-layout]", document.querySelector('[data-layout="' + currentLayout + '"]'));

  getElement("keyboardKruti").hidden = currentLayout !== "kruti" || !showKeyboard;
  getElement("keyboardInscript").hidden = currentLayout !== "inscript" || !showKeyboard;
  getElement("englishPanel").hidden = currentLang !== "en" || !showKeyboard;

  getElement("layoutNote").textContent =
    LAYOUT_NOTES[currentLayout] + (currentLayout === "own" ? "" : " The glowing key is the next key to press.");
}

function setLayout(layoutName) {
  currentLayout = layoutName;

  saveValue("layout", layoutName);

  applyLayoutView();

  startNewTest();
}

document.querySelectorAll("[data-layout]").forEach((button) => {
  button.addEventListener("click", () => setLayout(button.dataset.layout));
});

// Language buttons (English / Hindi)
function setLanguage(language) {
  currentLang = language;

  saveValue("lang", language);

  currentLevel = loadValue("level_" + language, DEFAULT_LEVEL[language]);

  if (!LEVELS[language][currentLevel]) currentLevel = DEFAULT_LEVEL[language];

  const isHindi = language === "hi";

  setPressed("[data-lang]", document.querySelector('[data-lang="' + language + '"]'));

  textElement.classList.toggle("hindi", isHindi);
  textElement.lang = isHindi ? "hi" : "en";

  getElement("hindiPanel").hidden = !isHindi;

  applyLayoutView();

  buildLevelButtons();

  startNewTest();
}

document.querySelectorAll("[data-lang]").forEach((button) => {
  button.addEventListener("click", () => setLanguage(button.dataset.lang));
});

// Built-in Hindi keyboard (Inscript): English keys type Hindi letters
typingInput.addEventListener("keydown", (event) => {
  if (currentLang !== "hi" || currentLayout !== "inscript") return;

  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;

  const letters = INSCRIPT[event.code];

  if (!letters) return; // Space, Backspace and other keys work normally

  event.preventDefault();

  if (isFinished || typingInput.disabled) return;

  typingInput.value += letters[event.shiftKey ? 1 : 0];

  typingInput.dispatchEvent(new Event("input", { bubbles: true }));
});

// Keyboard button (shows or hides the on-screen keyboards)
function updateKeyboardButton() {
  const button = getElement("kbBtn");

  button.textContent = "Keyboard: " + (showKeyboard ? "On" : "Off");
  button.setAttribute("aria-pressed", showKeyboard ? "true" : "false");
}

getElement("kbBtn").addEventListener("click", () => {
  showKeyboard = !showKeyboard;

  saveValue("kb", showKeyboard ? "on" : "off");

  updateKeyboardButton();
  applyLayoutView();
});

// Sound button
getElement("soundBtn").addEventListener("click", () => {
  soundOn = !soundOn;

  saveValue("sound", soundOn ? "on" : "off");

  updateSoundButton();

  if (soundOn) sounds.word(); // sample sound
});

getElement("restart").addEventListener("click", startNewTest);
getElement("again").addEventListener("click", startNewTest);

// ==========================================
// 18. TYPING GAME 1: FALLING WORDS
// ==========================================

const arena = getElement("arena");
const fallInput = getElement("fallInput");

const fall = {
  running: false,
  words: [],
  score: 0,
  lives: 3,
  level: 1,
  gap: 2000, // time between new words (milliseconds)
  since: 0,
  last: 0,
  frame: null,
};

function updateFallStats() {
  getElement("fScore").textContent = fall.score;
  getElement("fLives").textContent = fall.lives;
  getElement("fLevel").textContent = fall.level;
  getElement("fBest").textContent = loadValue("fallBest", "0");
}

function spawnFallingWord() {
  const word = WORDS[Math.floor(Math.random() * WORDS.length)];

  const element = document.createElement("div");
  element.className = "fw";
  element.textContent = word;

  const maxLeft = Math.max(0, arena.clientWidth - word.length * 12 - 50);
  element.style.left = Math.random() * maxLeft + "px";

  arena.appendChild(element);

  fall.words.push({ word, element, y: 0 });
}

function fallLoop(now) {
  if (!fall.running) return;

  // Time since the last frame (limited, so the game does not jump)
  const seconds = Math.max(0, Math.min((now - fall.last) / 1000, 0.1));
  fall.last = now;

  // Add a new word after the gap time
  fall.since += seconds * 1000;

  if (fall.since >= fall.gap) {
    fall.since = 0;
    spawnFallingWord();
  }

  const speed = 38 + fall.level * 12; // pixels per second
  const bottom = arena.clientHeight - 34;

  for (let i = fall.words.length - 1; i >= 0; i--) {
    const item = fall.words[i];

    item.y += speed * seconds;
    item.element.style.transform = "translateY(" + item.y + "px)";

    // The word touched the bottom: the player loses one life
    if (item.y >= bottom) {
      item.element.remove();
      fall.words.splice(i, 1);

      fall.lives--;
      sounds.wrong();
      updateFallStats();

      if (fall.lives <= 0) {
        endFallGame();
        return;
      }
    }
  }

  fall.frame = requestAnimationFrame(fallLoop);
}

function startFallGame() {
  stopFallGame();

  arena.innerHTML = "";

  fall.words = [];
  fall.score = 0;
  fall.lives = 3;
  fall.level = 1;
  fall.gap = 2000;
  fall.since = 1500; // the first word comes quickly
  fall.running = true;
  fall.last = performance.now();

  updateFallStats();

  fallInput.disabled = false;
  fallInput.value = "";
  fallInput.focus();

  fall.frame = requestAnimationFrame(fallLoop);
}

function stopFallGame() {
  fall.running = false;
  cancelAnimationFrame(fall.frame);
}

function endFallGame() {
  stopFallGame();

  fallInput.disabled = true;

  sounds.finish();

  const best = Number(loadValue("fallBest", "0"));

  let note = "Your score: " + fall.score;

  if (fall.score > best) {
    saveValue("fallBest", fall.score);
    note += " (new best!)";
    celebrate();
  }

  const overlay = document.createElement("div");
  overlay.className = "overlay";
  overlay.innerHTML = "<b>Game over</b><span>" + note + "</span>";
  arena.appendChild(overlay);

  updateFallStats();
}

fallInput.addEventListener("input", () => {
  if (!fall.running) return;

  const typed = fallInput.value.trim().toLowerCase();

  // Highlight the words that match what the player has typed
  fall.words.forEach((item) => {
    item.element.classList.toggle(
      "hit",
      typed.length > 0 && item.word.startsWith(typed),
    );
  });

  const matchIndex = fall.words.findIndex((item) => item.word === typed);

  if (matchIndex >= 0) {
    const item = fall.words[matchIndex];

    item.element.remove();
    fall.words.splice(matchIndex, 1);

    fall.score += item.word.length;

    // The game becomes faster after every 40 points
    fall.level = 1 + Math.floor(fall.score / 40);
    fall.gap = Math.max(700, 2000 - (fall.level - 1) * 180);

    fallInput.value = "";
    sounds.word();
    updateFallStats();
  } else {
    sounds.key();
  }
});

getElement("fallStart").addEventListener("click", startFallGame);

// ==========================================
// 19. TYPING GAME 2: WORD SCRAMBLE
// ==========================================

const scrambledElement = getElement("scrambled");
const scrambleInput = getElement("scInput");

const scramble = {
  running: false,
  word: "",
  score: 0,
  streak: 0,
  time: 60,
  timer: null,
};

function updateScrambleStats() {
  getElement("scScore").textContent = scramble.score;
  getElement("scTime").textContent = scramble.time;
  getElement("scStreak").textContent = scramble.streak;
  getElement("scBest").textContent = loadValue("scrambleBest", "0");
}

function scrambleWord(word) {
  let mixed = word;

  // Mix the letters until the order is different from the real word
  while (mixed === word) {
    mixed = shuffle([...word]).join("");
  }

  return mixed;
}

function nextScrambleWord() {
  scramble.word = WORDS[Math.floor(Math.random() * WORDS.length)];

  scrambledElement.innerHTML = "";

  [...scrambleWord(scramble.word)].forEach((letter, position) => {
    const chip = document.createElement("span");
    chip.className = "chip";
    chip.style.setProperty("--i", position);
    chip.textContent = letter;
    scrambledElement.appendChild(chip);
  });

  scrambleInput.value = "";
}

function startScrambleGame() {
  stopScrambleGame();

  scramble.running = true;
  scramble.score = 0;
  scramble.streak = 0;
  scramble.time = 60;

  scrambleInput.disabled = false;
  getElement("scSkip").disabled = false;

  getElement("scMsg").textContent = "Arrange the letters and type the correct word.";

  nextScrambleWord();
  updateScrambleStats();

  scrambleInput.focus();

  scramble.timer = setInterval(() => {
    scramble.time--;
    updateScrambleStats();

    if (scramble.time <= 0) endScrambleGame();
  }, 1000);
}

function stopScrambleGame() {
  scramble.running = false;
  clearInterval(scramble.timer);
}

function endScrambleGame() {
  stopScrambleGame();

  scrambleInput.disabled = true;
  getElement("scSkip").disabled = true;

  sounds.finish();

  const best = Number(loadValue("scrambleBest", "0"));

  let note = "Time is up! Your score: " + scramble.score;

  if (scramble.score > best) {
    saveValue("scrambleBest", scramble.score);
    note += " (new best!)";
    celebrate();
  }

  scrambledElement.textContent = "Game over";
  getElement("scMsg").textContent = note;

  updateScrambleStats();
}

scrambleInput.addEventListener("input", () => {
  if (!scramble.running) return;

  const typed = scrambleInput.value.trim().toLowerCase();

  if (typed === scramble.word) {
    scramble.streak++;
    scramble.score += 10 + (scramble.streak - 1) * 2; // streak bonus

    sounds.word();
    nextScrambleWord();
    updateScrambleStats();
  } else if (typed.length >= scramble.word.length) {
    // Wrong answer
    scramble.streak = 0;

    sounds.wrong();
    updateScrambleStats();

    scrambledElement.classList.remove("shake");
    void scrambledElement.offsetWidth; // restart the animation
    scrambledElement.classList.add("shake");

    scrambleInput.value = "";
  } else {
    sounds.key();
  }
});

getElement("scSkip").addEventListener("click", () => {
  if (!scramble.running) return;

  scramble.streak = 0;

  nextScrambleWord();
  updateScrambleStats();

  scrambleInput.focus();
});

getElement("scStart").addEventListener("click", startScrambleGame);

// ==========================================
// 20. SWITCH BETWEEN TEST AND GAMES
// ==========================================

function showView(viewName) {
  const showGames = viewName === "games";

  getElement("testView").hidden = showGames;
  getElement("gamesView").hidden = !showGames;

  animateIn(getElement(showGames ? "gamesView" : "testView"));

  setPressed("[data-view]", document.querySelector('[data-view="' + viewName + '"]'));

  if (showGames) {
    // Pause the typing test
    clearInterval(timerInterval);
    applyTheme(0);
    updateFallStats();
    updateScrambleStats();
  } else {
    // Stop the games and start a fresh test
    stopFallGame();
    stopScrambleGame();
    startNewTest();
  }
}

document.querySelectorAll("[data-view]").forEach((button) => {
  button.addEventListener("click", () => showView(button.dataset.view));
});

// Choose which game is visible
document.querySelectorAll("[data-game]").forEach((button) => {
  button.addEventListener("click", () => {
    const gameName = button.dataset.game;

    stopFallGame();
    stopScrambleGame();

    setPressed("[data-game]", button);

    getElement("gameFall").hidden = gameName !== "fall";
    getElement("gameScramble").hidden = gameName !== "scramble";
  });
});

// ==========================================
// 21. INITIALIZE APPLICATION
// ==========================================

updateSoundButton();
updateKeyboardButton();
updateFallStats();
updateScrambleStats();

// Builds the level buttons and starts the first test
setLanguage(currentLang);
