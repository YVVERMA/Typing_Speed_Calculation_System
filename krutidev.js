// ==========================================
// KRUTI DEV 010 (REMINGTON) TYPING SUPPORT
//
// Kruti Dev is an old font: the English keys you press show
// Hindi shapes. A web page cannot read those shapes, so this
// file converts the pressed keys into real Hindi (Unicode)
// letters. Then the typing test can compare them with the paragraph.
//
// Load this file before hindi.js and script.js.
// ==========================================

// ------------------------------------------
// 1. CONVERSION TABLES (Kruti Dev <-> Unicode)
// ------------------------------------------

// Kruti Dev key/glyph -> Unicode (the order matters: longer patterns come first)
const KRUTI_FROM = [
  "ñ", "Q+Z", "sas", "aa", ")Z", "ZZ",
  "‘", "’", "“", "”", "å", "ƒ",
  "„", "…", "†", "‡", "ˆ", "‰",
  "Š", "‹", "¶+", "d+", "[+k", "[+",
  "x+", "T+", "t+", "M+", "<+", "Q+",
  ";+", "j+", "u+", "Ùk", "Ù", "ä",
  "–", "—", "é", "™", "=kk", "f=k",
  "à", "á", "â", "ã", "ºz", "º",
  "í", "{k", "{", "=", "«", "Nî",
  "Vî", "Bî", "Mî", "<î", "|", "K",
  "}", "J", "Vª", "Mª", "<ªª", "Nª",
  "Ø", "Ý", "nzZ", "æ", "ç", "Á",
  "xz", "#", ":", "v‚", "vks", "vkS",
  "vk", "v", "b±", "Ã", "bZ", "b",
  "m", "Å", ",s", ",", "_", "ô",
  "d", "Dk", "D", "£", "[k", "[",
  "x", "Xk", "X", "Ä", "?k", "?",
  "³", "p", "Pk", "P", "N", "t",
  "Tk", "T", ">", "÷", "¥", "ê",
  "ë", "V", "B", "ì", "ï", "M+",
  "<+", "M", "<", ".k", ".", "r",
  "Rk", "R", "Fk", "F", ")", "n",
  "/k", "èk", "/", "Ë", "è", "u",
  "Uk", "U", "i", "Ik", "I", "Q",
  "¶", "c", "Ck", "C", "Hk", "H",
  "e", "Ek", "E", ";", "¸", "j",
  "y", "Yk", "Y", "G", "o", "Ok",
  "O", "'k", "'", "\"k", "\"", "l",
  "Lk", "L", "g", "È", "z", "Ì",
  "Í", "Î", "Ï", "Ñ", "Ò", "Ó",
  "Ô", "Ö", "Ø", "Ù", "Ük", "Ü",
  "‚", "¨", "ks", "©", "kS", "k",
  "h", "q", "w", "`", "s", "¢",
  "S", "a", "¡", "%", "W", "•",
  "·", "∙", "·", "~j", "~", "\\",
  "+", " ः", "^", "*", "Þ", "ß",
  "(", "¼", "½", "¿", "À", "¾",
  "A", "-", "&", "&", "Œ", "]",
  "~ ", "@", "ाे", "ाॅ", "ंै", "े्र",
  "अौ", "अो", "आॅ",
];

const KRUTI_TO = [
  "॰", "QZ+", "sa", "a", "र्द्ध", "Z",
  "\"", "\"", "'", "'", "०", "१",
  "२", "३", "४", "५", "६", "७",
  "८", "९", "फ़्", "क़", "ख़", "ख़्",
  "ग़", "ज़्", "ज़", "ड़", "ढ़", "फ़",
  "य़", "ऱ", "ऩ", "त्त", "त्त्", "क्त",
  "दृ", "कृ", "न्न", "न्न्", "=k", "f=",
  "ह्न", "ह्य", "हृ", "ह्म", "ह्र", "ह्",
  "द्द", "क्ष", "क्ष्", "त्र", "त्र्", "छ्य",
  "ट्य", "ठ्य", "ड्य", "ढ्य", "द्य", "ज्ञ",
  "द्व", "श्र", "ट्र", "ड्र", "ढ्र", "छ्र",
  "क्र", "फ्र", "र्द्र", "द्र", "प्र", "प्र",
  "ग्र", "रु", "रू", "ऑ", "ओ", "औ",
  "आ", "अ", "ईं", "ई", "ई", "इ",
  "उ", "ऊ", "ऐ", "ए", "ऋ", "क्क",
  "क", "क", "क्", "ख", "ख", "ख्",
  "ग", "ग", "ग्", "घ", "घ", "घ्",
  "ङ", "च", "च", "च्", "छ", "ज",
  "ज", "ज्", "झ", "झ्", "ञ", "ट्ट",
  "ट्ठ", "ट", "ठ", "ड्ड", "ड्ढ", "ड़",
  "ढ़", "ड", "ढ", "ण", "ण्", "त",
  "त", "त्", "थ", "थ्", "द्ध", "द",
  "ध", "ध", "ध्", "ध्", "ध्", "न",
  "न", "न्", "प", "प", "प्", "फ",
  "फ्", "ब", "ब", "ब्", "भ", "भ्",
  "म", "म", "म्", "य", "य्", "र",
  "ल", "ल", "ल्", "ळ", "व", "व",
  "व्", "श", "श्", "ष", "ष्", "स",
  "स", "स्", "ह", "ीं", "्र", "द्द",
  "ट्ट", "ट्ठ", "ड्ड", "कृ", "भ", "्य",
  "ड्ढ", "झ्", "क्र", "त्त्", "श", "श्",
  "ॉ", "ो", "ो", "ौ", "ौ", "ा",
  "ी", "ु", "ू", "ृ", "े", "े",
  "ै", "ं", "ँ", "ः", "ॅ", "ऽ",
  "ऽ", "ऽ", "ऽ", "्र", "्", "?",
  "़", ":", "'", "'", "“", "”",
  ";", "(", ")", "{", "}", "=",
  "।", ".", "-", "µ", "॰", ",",
  "् ", "/", "ो", "ॉ", "ैं", "्रे",
  "औ", "ओ", "ऑ",
];

// Unicode -> Kruti Dev keys (only keys that exist on a normal keyboard)
const UNI_FROM = [
  "०", "१", "२", "३", "४", "५",
  "६", "७", "८", "९", "ध्", "ध",
  "'", "'", "।", "?", "-", "µ",
  ",", ".", "् ", "+", ";", "_",
  "क़", "ख़", "ग़", "ज़्", "ज़", "ड़",
  "ढ़", "फ़", "य़", "ऱ", "ऩ", "क्ष्",
  "क्ष", "त्र", "ज्ञ", "द्य", "द्व", "श्र",
  "ग्र", "रु", "रू", "्र", "ओ", "औ",
  "आ", "अ", "ई", "इ", "उ", "ऐ",
  "ए", "ऋ", "क्", "क", "ख्", "ख",
  "ग्", "ग", "घ्", "घ", "चै", "च्",
  "च", "छ", "ज्", "ज", "झ", "ट",
  "ठ", "ड", "ढ", "ण्", "ण", "त्",
  "त", "थ्", "थ", "द्ध", "द", "न्",
  "न", "प्", "प", "फ", "ब्", "ब",
  "भ्", "भ", "म्", "म", "य", "र",
  "ल्", "ल", "ळ", "व्", "व", "श्",
  "श", "ष्", "ष", "स्", "स", "ह",
  "ो", "ौ", "ा", "ी", "ु", "ू",
  "ृ", "े", "ै", "ं", "ः", "ॅ",
  "् ", "्", "़",
];

const UNI_TO = [
  "0", "1", "2", "3", "4", "5",
  "6", "7", "8", "9", "/", "/k",
  "^", "*", "A", "\\", "&", "&",
  "]", "-", "~ ", "$", "(", "&",
  "d+", "[k+", "x+", "T+", "t+", "M+",
  "<+", "Q+", ";+", "j+", "u+", "{",
  "{k", "=", "K", "|", "}", "J",
  "xz", "#", ":", "z", "vks", "vkS",
  "vk", "v", "bZ", "b", "m", ",s",
  ",", "_", "D", "d", "[", "[k",
  "X", "x", "?", "?k", "pkS", "P",
  "p", "N", "T", "t", ">", "V",
  "B", "M", "<", ".", ".k", "R",
  "r", "F", "Fk", ")", "n", "U",
  "u", "I", "i", "Q", "C", "c",
  "H", "Hk", "E", "e", ";", "j",
  "Y", "y", "G", "O", "o", "'",
  "'k", "\"", "\"k", "L", "l", "g",
  "ks", "kS", "k", "h", "q", "w",
  "`", "s", "S", "a", "%", "W",
  "~ ", "~", "+",
];

// ------------------------------------------
// 2. KRUTI DEV KEYS -> UNICODE HINDI
// ------------------------------------------

// Signs and matras (used to place the reph correctly)
const MATRA_CHARS = "अआइईउऊएऐओऔािीुूृेैोौंःँॅ:";

function krutiToUnicode(input) {
  if (!input) return "";

  let text = input;

  // Step 1: replace every Kruti Dev key with its Unicode letter
  for (let i = 0; i < KRUTI_FROM.length; i++) {
    let guard = 0;

    while (text.indexOf(KRUTI_FROM[i]) !== -1 && guard++ < 1000) {
      text = text.replace(KRUTI_FROM[i], KRUTI_TO[i]);
    }
  }

  text = text.replace(/±/g, "Zं");
  text = text.replace(/Æ/g, "र्f");

  // Step 2: key "f" (small i matra) is typed BEFORE the letter,
  // but in Unicode the matra ि comes AFTER the letter
  let position = text.indexOf("f");

  while (position !== -1) {
    const next = text.charAt(position + 1);

    text = text.replace("f" + next, next + "ि");
    position = text.indexOf("f");
  }

  text = text.replace(/Ç/g, "fa").replace(/É/g, "र्fa");

  position = text.indexOf("fa");

  while (position !== -1) {
    const next = text.charAt(position + 2);

    text = text.replace("fa" + next, next + "िं");
    position = text.indexOf("fa");
  }

  text = text.replace(/Ê/g, "ीZ");

  // Step 3: fix the matra ि that landed on a half letter
  position = text.indexOf("ि्");

  let fixes = 0;

  while (position !== -1 && fixes++ < 500) {
    const next = text.charAt(position + 2);

    text = text.replace("ि्" + next, "्" + next + "ि");
    position = text.indexOf("ि्");
  }

  // Step 4: key "Z" is the reph (र्). It is typed AFTER the
  // letter, but in Unicode it comes BEFORE the whole letter group
  let z = text.indexOf("Z");

  fixes = 0;

  while (z > 0 && fixes++ < 500) {
    let start = z - 1;

    while (start >= 0 && MATRA_CHARS.indexOf(text[start]) !== -1) start--;

    if (start < 0) start = 0;

    let before = start - 1;

    while (before >= 0 && text[before] === "्") {
      start = before - 1;
      before = start - 1;
    }

    if (start < 0) start = 0;

    text = text.slice(0, start) + "र्" + text.slice(start, z) + text.slice(z + 1);

    z = text.indexOf("Z");
  }

  return text.normalize("NFC");
}

// Same as above, but the number keys type Hindi numbers
function krutiToHindi(input) {
  return krutiToUnicode(input).replace(/[0-9]/g, (digit) => "०१२३४५६७८९"[digit]);
}

// ------------------------------------------
// 3. UNICODE HINDI -> KRUTI DEV KEYS
// (used to find which keys must be pressed next)
// ------------------------------------------

// The table is written with letter + nukta (़) in one piece, so it is
// converted to the same form as the text before it is used
const UNI_FROM_NORMAL = UNI_FROM.map((letters) => letters.normalize("NFC"));

function unicodeToKruti(input) {
  let text = input.normalize("NFC");

  // Matra ि goes BEFORE the letter group
  let position = text.indexOf("ि");

  while (position !== -1) {
    let start = position - 1;

    while (start - 1 >= 0 && text[start - 1] === "्") start -= 2;

    if (start < 0) start = 0;

    text = text.slice(0, start) + "f" + text.slice(start, position) + text.slice(position + 1);

    position = text.indexOf("ि");
  }

  // Reph (र्) goes AFTER the letter group and becomes the key "Z"
  let r = text.indexOf("र्", 1);
  let fixes = 0;

  while (r > 0 && fixes++ < 500) {
    let z = r + 2;

    while (z < text.length && MATRA_CHARS.indexOf(text[z]) !== -1) z++;

    let next = z + 1;

    while (next < text.length && text[next] === "्") {
      z = next + 1;
      next = z + 1;
    }

    const group = text.slice(r + 2, z + 1);

    text = text.slice(0, r) + group + "Z" + text.slice(z + 1);

    r = text.indexOf("र्", 1);
  }

  // Replace every Unicode letter with its key
  for (let i = 0; i < UNI_FROM_NORMAL.length; i++) {
    text = text.split(UNI_FROM_NORMAL[i]).join(UNI_TO[i]);
  }

  // Put the reph key after the matras (this is how it is typed)
  text = text.replace(/Z([khqwsSa]+)/g, "$1Z");

  return text;
}

// ------------------------------------------
// 4. CHECKING THE TYPED WORDS (Kruti Dev mode)
// The paragraph is checked word by word, so one mistake
// does not spoil the rest of the paragraph.
// ------------------------------------------

let passageWords = [];
let wordStarts = [];
let targetRaws = [];

let krutiCache = new Map();
let lastAnalysis = null;

// Converted word (with a small memory to keep typing fast)
function krutiWord(raw) {
  let value = krutiCache.get(raw);

  if (value === undefined) {
    value = krutiToHindi(raw);

    if (krutiCache.size > 4000) krutiCache.clear();

    krutiCache.set(raw, value);
  }

  return value;
}

// Can this word be typed with normal Kruti Dev keys?
// (a few letters such as ऊ, ङ and ञ need special Alt-code keys, so they are skipped)
function isKrutiTypable(word) {
  const raw = unicodeToKruti(word);

  return /^[\x20-\x7e]*$/.test(raw) && krutiToHindi(raw) === word;
}

function prepareKrutiWords(passage) {
  passageWords = passage.split(" ");
  wordStarts = [];
  targetRaws = new Array(passageWords.length);
  lastAnalysis = null;

  let position = 0;

  passageWords.forEach((word) => {
    wordStarts.push(position);
    position += word.length + 1;
  });
}

// The keys that type word number i (null when not known)
function targetRawFor(i) {
  if (targetRaws[i] === undefined) {
    const raw = unicodeToKruti(passageWords[i]);

    targetRaws[i] = krutiWord(raw) === passageWords[i] ? raw : null;
  }

  return targetRaws[i];
}

function analyzeKruti() {
  const raw = typingInput.value;

  if (lastAnalysis && lastAnalysis.raw === raw && lastAnalysis.passage === currentPassage) {
    return lastAnalysis;
  }

  const rawWords = raw.split(" ");
  const openIndex = rawWords.length - 1; // the word being typed now
  const marks = new Array(currentPassage.length).fill("");

  let correct = 0;
  let typed = 0;
  let cursor = 0;
  let done = false;

  for (let i = 0; i < rawWords.length && i < passageWords.length; i++) {
    const word = passageWords[i];
    const start = wordStarts[i];
    const typedWord = krutiWord(rawWords[i]);

    if (i < openIndex) {
      // Finished word (the user pressed Space)
      for (let j = 0; j < word.length; j++) {
        const isCorrect = typedWord[j] === word[j];

        marks[start + j] = isCorrect ? "ok" : "bad";

        if (isCorrect) correct++;
      }

      typed += Math.max(typedWord.length, word.length);

      if (i < passageWords.length - 1) {
        marks[start + word.length] = "ok";
        correct++;
        typed++;
      }

      cursor = start + word.length + 1;
    } else {
      // Word being typed: show only the correct part,
      // the rest is checked when the word is finished
      let j = 0;

      while (j < typedWord.length && j < word.length && typedWord[j] === word[j]) {
        marks[start + j] = "ok";
        j++;
      }

      correct += j;
      typed += j;
      cursor = start + j;

      if (i === passageWords.length - 1 && typedWord === word) done = true;
    }
  }

  if (openIndex >= passageWords.length) {
    done = true;
    cursor = currentPassage.length;
  }

  lastAnalysis = { raw, passage: currentPassage, marks, cursor, correct, typed, done, openIndex };

  return lastAnalysis;
}

function renderKruti() {
  const result = analyzeKruti();

  characterSpans.forEach((span, i) => {
    span.className = result.marks[i];
  });

  if (result.cursor < characterSpans.length) {
    const span = characterSpans[result.cursor];

    span.classList.add("cur");

    typingBox.scrollTop = Math.max(0, span.offsetTop - typingBox.clientHeight / 2 + 20);
  }
}

// Sound: a "ding" when a word is correct, a buzz when it is wrong
function playKrutiSound() {
  const raw = typingInput.value;

  if (raw.length <= previousLength) return;

  if (raw[raw.length - 1] === " ") {
    const words = raw.split(" ");
    const i = words.length - 2;

    if (i < passageWords.length && krutiWord(words[i]) === passageWords[i]) {
      sounds.word();
    } else {
      sounds.wrong();
    }
  } else {
    sounds.key();
  }
}
