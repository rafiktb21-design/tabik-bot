// ============================================================
// TABIK-Bot — NLP Engine
// Memproses teks pengguna dan mengekstrak intent wisata
// ============================================================

// Sinonim per kategori tipe wisata
const TYPE_SYNONYMS = {
  pantai: [
    'pantai', 'beach', 'laut', 'pesisir', 'pasir', 'bahari',
    'tepi laut', 'tepi pantai', 'bermain pasir', 'snorkeling', 'diving',
    'berenang di laut', 'mandi laut', 'surfing', 'selancar'
  ],
  pulau: [
    'pulau', 'island', 'kepulauan'
  ],
  gunung: [
    'gunung', 'mountain', 'hiking', 'mendaki', 'pendakian',
    'summit', 'puncak', 'trekking', 'volcano', 'berapi',
    'pegunungan', 'bukit tinggi', 'naik gunung'
  ],
  danau: [
    'danau', 'lake', 'waduk', 'bendungan', 'situ', 'telaga',
    'rawa', 'kolam alam'
  ],
  air_terjun: [
    'air terjun', 'waterfall', 'curug', 'curup', 'terjun air',
    'air jatuh', 'terjun'
  ],
  taman: [
    'taman', 'park', 'kebun', 'taman wisata', 'kebun raya',
    'taman nasional', 'konservasi alam', 'hutan wisata', 'eduwisata'
  ],
  budaya: [
    'budaya', 'culture', 'museum', 'sejarah', 'adat',
    'heritage', 'tradisional', 'seni', 'artefak', 'peninggalan',
    'bersejarah', 'cagar budaya', 'warisan'
  ],
  satwa: [
    'gajah', 'elephant', 'satwa', 'wildlife', 'binatang', 'hewan',
    'lumba', 'lumba-lumba', 'dolphin', 'badak', 'harimau', 'tiger',
    'kupu', 'kupu-kupu', 'butterfly', 'fauna', 'kebun binatang',
    'zoo', 'konservasi hewan'
  ],
};

// Mapping keyword area -> nama area resmi
const AREA_MAP = {
  'Kalianda': [
    'kalianda', 'lampung selatan', 'lamsel', 'bakauheni',
    'rajabasa', 'sebesi', 'canti', 'krakatau', 'kalianda lampung'
  ],
  'Pesawaran': [
    'pesawaran', 'pahawang', 'sari ringgung', 'sariringgung',
    'klara', 'ketapang', 'padang cermin', 'hanura'
  ],
  'Bandar Lampung': [
    'bandar lampung', 'bandarlampung', 'tanjung karang',
    'kemiling', 'teluk betung', 'rajabasa bl', 'itera',
    'kedaton', 'sukarame', 'kota lampung'
  ],
  'Tanggamus': [
    'tanggamus', 'kiluan', 'teluk kiluan', 'kota agung',
    'talang padang', 'pringsewu timur', 'ulubelu'
  ],
  'Pesisir Barat': [
    'pesisir barat', 'krui', 'tanjung setia', 'tnbbs',
    'belimbing', 'ngambur', 'pesbar'
  ],
  'Lampung Barat': [
    'lampung barat', 'lambar', 'liwa', 'ranau', 'danau ranau',
    'pesagi', 'sumber jaya', 'kebun tebu', 'banding agung'
  ],
  'Way Kambas': [
    'way kambas', 'waykambas', 'lampung timur', 'lamtim',
    'sukadana', 'metro', 'gajah way kambas', 'taman nasional gajah'
  ],
  'Pringsewu': [
    'pringsewu', 'gadingrejo', 'pardasuka', 'bumi ratu nuban'
  ],
  'Lampung Tengah': [
    'lampung tengah', 'lamteng', 'gunung sugih', 'batu tegi',
    'seputih', 'trimurjo'
  ],
  'Lampung Utara': [
    'lampung utara', 'lamtara', 'kotabumi', 'abung', 'sungkai'
  ],
  'Mesuji': [
    'mesuji', 'way terusan', 'rawajitu'
  ],
};

// Respons sapaan
const GREETING_RESPONSES = [
  "Halo! 👋 Selamat datang di **TABIK-Bot** — asisten wisata Lampung yang siap memandu perjalananmu!\n\nAku bisa bantu kamu mencari destinasi wisata di Lampung berdasarkan:\n• **Daerah** — contoh: *\"Kalianda\"*, *\"Pesawaran\"*, *\"Way Kambas\"*\n• **Jenis wisata** — contoh: *\"pantai\"*, *\"gunung\"*, *\"air terjun\"*\n• **Kombinasi** — contoh: *\"pantai di Kalianda\"*, *\"gunung di Lampung Barat\"*\n\nMau ke mana dulu? 🗺️",
  "Assalamualaikum! ✨ **TABIK-Bot** siap membantu mencari wisata terbaik di Bumi Lampung!\n\nCoba tanyakan seperti:\n• *\"Rekomendasikan pantai di Pesawaran\"*\n• *\"Ada wisata apa di Kalianda?\"*\n• *\"Gunung di Lampung\"*\n\nSiap menjelajah Lampung? 🌿",
];

// Respons terima kasih
const THANKS_RESPONSES = [
  "Sama-sama! 😊 Semoga perjalanan wisatamu ke Lampung menyenangkan! Jika masih ada yang ingin dicari, TABIK-Bot siap membantu. **Tabik Pun!** 🙏",
  "Terima kasih sudah menggunakan TABIK-Bot! 🌺 Selamat menikmati keindahan Lampung. **Tabik Pun!** 🙏",
];

// Respons tidak ditemukan
const NOT_FOUND_RESPONSES = [
  "Hmm, aku belum menemukan wisata yang cocok untuk pencarian tersebut. 🤔\n\nCoba cari berdasarkan:\n• **Daerah**: Kalianda, Pesawaran, Bandar Lampung, Tanggamus, Way Kambas, Lampung Barat, Pesisir Barat\n• **Jenis**: pantai, gunung, danau, air terjun, taman, budaya, satwa\n\nContoh: *\"pantai di Kalianda\"* atau *\"wisata gunung\"* 🗺️",
  "Belum ada hasil untuk pencarian itu. 🤷‍♂️\n\nCoba gunakan kata kunci lebih spesifik ya, seperti nama daerah atau jenis wisata yang diinginkan!",
];

// Keyword yang menandai pencarian semua wisata
const ALL_KEYWORDS = [
  'semua', 'all', 'seluruh', 'wisata lampung', 'rekomendasi',
  'apa saja', 'tempat wisata', 'destinasi', 'liburan', 'jalan-jalan',
  'mau liburan', 'mau jalan', 'wisata terbaik'
];

// Sapaan
const GREETINGS = [
  'halo', 'hai', 'hi', 'hello', 'hey', 'helo', 'selamat pagi',
  'selamat siang', 'selamat sore', 'selamat malam', 'apa kabar',
  'assalamualaikum', 'hei', 'hай', 'pagi', 'siang', 'sore', 'malam'
];

// Ucapan terima kasih
const THANKS = [
  'terima kasih', 'makasih', 'thanks', 'thank you', 'thx',
  'mantap', 'oke terima kasih', 'ok thanks', 'sip'
];

// ============================================================
// FUNGSI UTAMA
// ============================================================

function normalizeText(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')   // hapus tanda baca
    .replace(/\s+/g, ' ')       // normalisasi spasi
    .trim();
}

function detectGreeting(text) {
  const norm = normalizeText(text);
  return GREETINGS.some(g => norm.startsWith(g) || norm === g);
}

function detectThanks(text) {
  const norm = normalizeText(text);
  return THANKS.some(t => norm.includes(t));
}

function extractTypes(text) {
  const norm = normalizeText(text);
  const foundTypes = [];

  for (const [type, keywords] of Object.entries(TYPE_SYNONYMS)) {
    for (const kw of keywords) {
      if (norm.includes(kw)) {
        if (!foundTypes.includes(type)) foundTypes.push(type);
        break;
      }
    }
  }
  return foundTypes;
}

function extractArea(text) {
  const norm = normalizeText(text);

  for (const [area, keywords] of Object.entries(AREA_MAP)) {
    for (const kw of keywords) {
      if (norm.includes(kw)) {
        return area;
      }
    }
  }
  return null;
}

function wantsAllWisata(text) {
  const norm = normalizeText(text);
  return ALL_KEYWORDS.some(k => norm.includes(k));
}

function getRandomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ============================================================
// INTENT PARSER — Output utama NLP
// ============================================================
function parseIntent(userText) {
  const norm = normalizeText(userText);
  const types = extractTypes(norm);
  const area = extractArea(norm);
  const isGreeting = detectGreeting(norm);
  const isThanks = detectThanks(norm);
  const showAll = wantsAllWisata(norm) && types.length === 0 && !area;

  return {
    original: userText,
    normalized: norm,
    types,
    area,
    isGreeting,
    isThanks,
    showAll,
    hasQuery: types.length > 0 || area !== null || showAll,
  };
}
