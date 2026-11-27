// ==========================================
// HINDI TYPING PRACTICE
// Levels, passages, Inscript keyboard and on-screen keyboard
// (this file must be loaded before script.js)
// ==========================================

// ------------------------------------------
// 1. HINDI LEVELS (from basic to advanced)
// ------------------------------------------

const HINDI_LEVELS = {
  basic: { label: "Basic (अक्षर)", wpm: 8, acc: 90, next: "easy" },
  easy: { label: "Easy (शब्द)", wpm: 12, acc: 90, next: "medium" },
  medium: { label: "Medium (वाक्य)", wpm: 20, acc: 92, next: "advanced" },
  advanced: { label: "Advanced (अनुच्छेद)", wpm: 28, acc: 94, next: null },
};

// ------------------------------------------
// 2. HINDI PASSAGES
// ------------------------------------------

const HINDI_PASSAGES = {
  // Basic: vowels, consonants and matras
  basic: [
    "अ आ इ ई उ ऊ ए ऐ ओ औ अ आ इ ई उ ऊ ए ऐ ओ औ",
    "क ख ग घ ङ च छ ज झ ञ ट ठ ड ढ ण त थ द ध न",
    "प फ ब भ म य र ल व श ष स ह क ख ग घ च छ ज झ",
    "का कि की कु कू के कै को कौ खा खि खी खु खू खे खै खो खौ",
    "पा पि पी पु पू पे पै पो पौ मा मि मी मु मू मे मै मो मौ",
    "कं खं गं घं चं छं जं झं तं थं दं धं नं पं फं बं भं मं यं रं लं वं शं सं हं",
  ],

  // Easy: simple words
  easy: [
    "घर जल कमल नल फल बस पल दर सर मन तन धन वन गज रथ नट दल बल हल",
    "आम काम नाम राम शाम धाम गाय माला दाल चाल बाल लाल माता पिता भाई बहन",
    "किताब कलम मेज दीवार दरवाजा पानी रोटी चावल दूध फूल गुलाब सूरज चांद तारे बादल",
    "लाल पीला हरा नीला काला सफेद गुलाबी नारंगी मछली हाथी शेर भालू बंदर तोता",
  ],

  // Medium: simple sentences with the danda (।)
  medium: [
    "राम सुबह जल्दी उठता है। वह मुंह धोकर पूजा करता है। फिर वह स्कूल जाता है।",
    "मेरा नाम मोहन है। मैं एक विद्यार्थी हूं। मुझे खेलना अच्छा लगता है।",
    "आज मौसम बहुत अच्छा है। आसमान में बादल छाए हैं। बच्चे बाहर खेल रहे हैं।",
    "हमारा देश भारत है। यहां अनेक भाषाएं बोली जाती हैं। हम सब मिलकर रहते हैं।",
    "मां रसोई में खाना बनाती है। पिता जी दफ्तर जाते हैं। शाम को सब साथ बैठकर भोजन करते हैं।",
  ],

  // Advanced: paragraphs with joint letters, numbers and punctuation
  advanced: [
    "भारत एक विशाल देश है, जहां विभिन्न धर्मों, भाषाओं और संस्कृतियों के लोग मिलकर रहते हैं। यही विविधता हमारे देश की सबसे बड़ी शक्ति है।",
    "कंप्यूटर आज के समय की सबसे महत्वपूर्ण आवश्यकता बन चुका है। विद्यार्थी, शिक्षक और व्यापारी सभी अपने कार्यों को शीघ्रता से पूरा करने के लिए इसका उपयोग करते हैं।",
    "स्वस्थ रहने के लिए प्रतिदिन व्यायाम करना और संतुलित भोजन लेना आवश्यक है। सुबह की शुद्ध हवा में टहलने से मन प्रसन्न रहता है।",
    "वर्ष २०२६ में हमारे विद्यालय के ४५० छात्रों ने विज्ञान प्रदर्शनी में भाग लिया। प्रथम पुरस्कार कक्षा १० के छात्रों को मिला।",
    "कृषि हमारे देश की अर्थव्यवस्था का आधार है। किसान दिन-रात परिश्रम करके अन्न उगाते हैं, इसलिए हमें उनका सम्मान करना चाहिए।",
    "ज्ञान सबसे मूल्यवान धन है। इसे जितना बांटा जाता है, उतना ही बढ़ता है। इसलिए प्रत्येक व्यक्ति को निरंतर सीखते रहना चाहिए।",
  ],
};

// ------------------------------------------
// 3. INSCRIPT KEYBOARD MAP
// Each key (by its physical key code) gives [normal, with Shift]
// ------------------------------------------

const INSCRIPT = {
  Backquote: ["ॊ", "ऒ"],
  Digit1: ["१", "ऍ"],
  Digit2: ["२", "ॅ"],
  Digit3: ["३", "्र"],
  Digit4: ["४", "र्"],
  Digit5: ["५", "ज्ञ"],
  Digit6: ["६", "त्र"],
  Digit7: ["७", "क्ष"],
  Digit8: ["८", "श्र"],
  Digit9: ["९", "("],
  Digit0: ["०", ")"],
  Minus: ["-", "ः"],
  Equal: ["ृ", "ऋ"],

  KeyQ: ["ौ", "औ"],
  KeyW: ["ै", "ऐ"],
  KeyE: ["ा", "आ"],
  KeyR: ["ी", "ई"],
  KeyT: ["ू", "ऊ"],
  KeyY: ["ब", "भ"],
  KeyU: ["ह", "ङ"],
  KeyI: ["ग", "घ"],
  KeyO: ["द", "ध"],
  KeyP: ["ज", "झ"],
  BracketLeft: ["ड", "ढ"],
  BracketRight: ["़", "ञ"],
  Backslash: ["ॉ", "ऑ"],

  KeyA: ["ो", "ओ"],
  KeyS: ["े", "ए"],
  KeyD: ["्", "अ"],
  KeyF: ["ि", "इ"],
  KeyG: ["ु", "उ"],
  KeyH: ["प", "फ"],
  KeyJ: ["र", "ऱ"],
  KeyK: ["क", "ख"],
  KeyL: ["त", "थ"],
  Semicolon: ["च", "छ"],
  Quote: ["ट", "ठ"],

  KeyZ: ["ॆ", "ऎ"],
  KeyX: ["ं", "ँ"],
  KeyC: ["म", "ण"],
  KeyV: ["न", "ऩ"],
  KeyB: ["व", "ऴ"],
  KeyN: ["ल", "ळ"],
  KeyM: ["स", "श"],
  Comma: [",", "ष"],
  Period: [".", "।"],
  Slash: ["य", "य़"],
};

// Rows of the on-screen keyboard
const KEY_ROWS = [
  ["Backquote", "Digit1", "Digit2", "Digit3", "Digit4", "Digit5", "Digit6", "Digit7", "Digit8", "Digit9", "Digit0", "Minus", "Equal"],
  ["KeyQ", "KeyW", "KeyE", "KeyR", "KeyT", "KeyY", "KeyU", "KeyI", "KeyO", "KeyP", "BracketLeft", "BracketRight", "Backslash"],
  ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ", "KeyK", "KeyL", "Semicolon", "Quote"],
  ["KeyZ", "KeyX", "KeyC", "KeyV", "KeyB", "KeyN", "KeyM", "Comma", "Period", "Slash"],
];

// English letter printed on each key
const KEY_NAMES = {
  Backquote: "`", Minus: "-", Equal: "=", BracketLeft: "[", BracketRight: "]",
  Backslash: "\\", Semicolon: ";", Quote: "'", Comma: ",", Period: ".", Slash: "/",
};

// Finds which key (and Shift) must be pressed for each Hindi character
const KEY_FOR_CHARACTER = {};

Object.keys(INSCRIPT).forEach((code) => {
  [0, 1].forEach((shift) => {
    const character = INSCRIPT[code][shift];

    if (character.length === 1 && !KEY_FOR_CHARACTER[character]) {
      KEY_FOR_CHARACTER[character] = { code, shift };
    }
  });
});

// ------------------------------------------
// 4. KRUTI DEV KEYS (normal / with Shift)
// ------------------------------------------

const KRUTI_KEYS = {
  Backquote: ["`", "~"], Digit1: ["1", "!"], Digit2: ["2", "@"], Digit3: ["3", "#"],
  Digit4: ["4", "$"], Digit5: ["5", "%"], Digit6: ["6", "^"], Digit7: ["7", "&"],
  Digit8: ["8", "*"], Digit9: ["9", "("], Digit0: ["0", ")"], Minus: ["-", "_"], Equal: ["=", "+"],

  KeyQ: ["q", "Q"], KeyW: ["w", "W"], KeyE: ["e", "E"], KeyR: ["r", "R"], KeyT: ["t", "T"],
  KeyY: ["y", "Y"], KeyU: ["u", "U"], KeyI: ["i", "I"], KeyO: ["o", "O"], KeyP: ["p", "P"],
  BracketLeft: ["[", "{"], BracketRight: ["]", "}"], Backslash: ["\\", "|"],

  KeyA: ["a", "A"], KeyS: ["s", "S"], KeyD: ["d", "D"], KeyF: ["f", "F"], KeyG: ["g", "G"],
  KeyH: ["h", "H"], KeyJ: ["j", "J"], KeyK: ["k", "K"], KeyL: ["l", "L"],
  Semicolon: [";", ":"], Quote: ["'", "\""],

  KeyZ: ["z", "Z"], KeyX: ["x", "X"], KeyC: ["c", "C"], KeyV: ["v", "V"], KeyB: ["b", "B"],
  KeyN: ["n", "N"], KeyM: ["m", "M"], Comma: [",", "<"], Period: [".", ">"], Slash: ["/", "?"],
};

// Finds the key (and Shift) for each Kruti Dev character
const KRUTI_KEY_FOR_CHAR = {};

Object.keys(KRUTI_KEYS).forEach((code) => {
  [0, 1].forEach((shift) => {
    KRUTI_KEY_FOR_CHAR[KRUTI_KEYS[code][shift]] = { code, shift };
  });
});

// The Hindi meaning of a Kruti Dev key (shown on the on-screen keyboard)
function krutiLabel(key) {
  if (/[0-9]/.test(key)) return "०१२३४५६७८९"[key];

  if (key === "Z") return "र्"; // reph

  return krutiToUnicode(key);
}

// ------------------------------------------
// 5. ON-SCREEN KEYBOARDS
// ------------------------------------------

const keyboards = {
  kruti: { keys: {}, space: null, shifts: [] },
  inscript: { keys: {}, space: null, shifts: [] },
  english: { keys: {}, space: null, shifts: [] },
};

// Which finger presses each key (shown as a color on the keyboard)
const FINGER_OF = {};

[
  ["Backquote", "Digit1", "KeyQ", "KeyA", "KeyZ"],
  ["Digit2", "KeyW", "KeyS", "KeyX"],
  ["Digit3", "KeyE", "KeyD", "KeyC"],
  ["Digit4", "Digit5", "KeyR", "KeyT", "KeyF", "KeyG", "KeyV", "KeyB"],
  ["Digit6", "Digit7", "KeyY", "KeyU", "KeyH", "KeyJ", "KeyN", "KeyM"],
  ["Digit8", "KeyI", "KeyK", "Comma"],
  ["Digit9", "KeyO", "KeyL", "Period"],
  ["Digit0", "Minus", "Equal", "KeyP", "BracketLeft", "BracketRight", "Backslash", "Semicolon", "Quote", "Slash"],
].forEach((codes, finger) => {
  codes.forEach((code) => {
    FINGER_OF[code] = finger;
  });
});

// The letter written on a key
function labelFor(layout, character) {
  if (layout === "kruti") return krutiLabel(character);

  if (layout === "english") return /^[a-z]$/.test(character) ? character.toUpperCase() : character;

  return character;
}

// Matras and signs cannot stand alone, so a dotted circle is shown before them
function showableCharacter(text) {
  return /^[\u0900-\u0903\u093A-\u094F\u0951-\u0957\u0962\u0963]/.test(text)
    ? "\u25CC" + text
    : text;
}

function buildKeyboard(layout, containerId, normalOf, shiftOf) {
  const container = document.getElementById(containerId);

  if (!container) return;

  KEY_ROWS.forEach((row) => {
    const rowElement = document.createElement("div");
    rowElement.className = "krow";

    row.forEach((code) => {
      const key = document.createElement("div");
      key.className = "key";

      const name = KEY_NAMES[code] || code.replace("Key", "").replace("Digit", "");

      key.dataset.normal = normalOf(code);
      key.dataset.shift = shiftOf(code);
      key.dataset.finger = FINGER_OF[code];

      // On the English keyboard the shifted letter is the same capital, so it is not repeated
      const shiftLabel =
        layout === "english" && /^[a-z]$/.test(normalOf(code)) ? "" : labelFor(layout, shiftOf(code));

      key.innerHTML =
        '<span class="kd">' + showableCharacter(labelFor(layout, normalOf(code))) + "</span>" +
        '<span class="ks">' + showableCharacter(shiftLabel) + "</span>" +
        '<span class="ke">' + name + "</span>";

      keyboards[layout].keys[code] = key;
      rowElement.appendChild(key);
    });

    container.appendChild(rowElement);
  });

  // Last row: Shift, Space, Shift
  const lastRow = document.createElement("div");
  lastRow.className = "krow";

  const makeShift = () => {
    const shift = document.createElement("div");
    shift.className = "key wide shift";
    shift.innerHTML = '<span class="kd small">Shift</span>';
    keyboards[layout].shifts.push(shift);
    return shift;
  };

  const space = document.createElement("div");
  space.className = "key space";
  space.innerHTML = '<span class="kd small">Space</span>';
  keyboards[layout].space = space;

  lastRow.appendChild(makeShift());
  lastRow.appendChild(space);
  lastRow.appendChild(makeShift());

  container.appendChild(lastRow);
}

function clearKeyHints() {
  document.querySelectorAll(".keyboard .next").forEach((key) => {
    key.classList.remove("next");
  });
}

function lightKeys(layout, info) {
  const key = keyboards[layout].keys[info.code];

  if (!key) return;

  key.classList.add("next");

  if (info.shift) {
    keyboards[layout].shifts.forEach((shift) => shift.classList.add("next"));
  }
}

// Glow the key that must be pressed next
function refreshKeyHint() {
  clearKeyHints();

  // English: the next letter of the paragraph
  if (currentLang === "en") {
    const character = currentPassage[typingInput.value.length];

    if (!character) return;

    if (character === " ") {
      keyboards.english.space.classList.add("next");
    } else if (KRUTI_KEY_FOR_CHAR[character]) {
      lightKeys("english", KRUTI_KEY_FOR_CHAR[character]);
    }

    return;
  }

  if (currentLang !== "hi") return;

  if (currentLayout === "inscript") {
    const character = currentPassage[typingInput.value.length];

    if (!character) return;

    if (character === " ") {
      keyboards.inscript.space.classList.add("next");
    } else if (KEY_FOR_CHARACTER[character]) {
      lightKeys("inscript", KEY_FOR_CHARACTER[character]);
    }
  } else if (currentLayout === "kruti") {
    const state = analyzeKruti();

    if (state.openIndex >= passageWords.length) return;

    const typedWord = typingInput.value.split(" ").pop();
    const target = targetRawFor(state.openIndex);

    // No help when the word is typed in another way
    if (!target || !target.startsWith(typedWord)) return;

    if (typedWord.length === target.length) {
      if (state.openIndex < passageWords.length - 1) keyboards.kruti.space.classList.add("next");
      return;
    }

    const info = KRUTI_KEY_FOR_CHAR[target[typedWord.length]];

    if (info) lightKeys("kruti", info);
  }
}

// Show a small press effect when a key is pressed
function flashKey(code) {
  ["kruti", "inscript", "english"].forEach((layout) => {
    const key = code === "Space" ? keyboards[layout].space : keyboards[layout].keys[code];

    if (!key) return;

    key.classList.add("down");

    setTimeout(() => key.classList.remove("down"), 120);
  });
}

// Marks the key of the character just typed (red when it was wrong)
function markKey(character, wrong) {
  if (currentLang !== "en") return;

  const info = KRUTI_KEY_FOR_CHAR[character];
  const key = character === " " ? keyboards.english.space : info && keyboards.english.keys[info.code];

  if (!key) return;

  key.classList.remove("wrong", "down");

  void key.offsetWidth; // restart the animation

  key.classList.add(wrong ? "wrong" : "down");

  setTimeout(() => key.classList.remove("wrong", "down"), 180);
}

document.addEventListener("keydown", (event) => {
  const hindiPanel = document.getElementById("hindiPanel");
  const englishPanel = document.getElementById("englishPanel");

  const visible = (hindiPanel && !hindiPanel.hidden) || (englishPanel && !englishPanel.hidden);

  if (visible) flashKey(event.code);
});

buildKeyboard("kruti", "keyboardKruti", (code) => KRUTI_KEYS[code][0], (code) => KRUTI_KEYS[code][1]);
buildKeyboard("inscript", "keyboardInscript", (code) => INSCRIPT[code][0], (code) => INSCRIPT[code][1]);
buildKeyboard("english", "keyboardEnglish", (code) => KRUTI_KEYS[code][0], (code) => KRUTI_KEYS[code][1]);
