// ============================================================
// TABIK-Bot — Recommender Engine
// Filter, sort, dan format rekomendasi wisata
// ============================================================

const TYPE_LABELS = {
  pantai:    { label: 'Wisata Pantai',   emoji: '🏖️' },
  pulau:     { label: 'Wisata Pulau',    emoji: '🏝️' },
  gunung:    { label: 'Wisata Gunung',   emoji: '🏔️' },
  danau:     { label: 'Wisata Danau',    emoji: '🏞️' },
  air_terjun:{ label: 'Air Terjun',      emoji: '💧' },
  taman:     { label: 'Taman Wisata',    emoji: '🌿' },
  budaya:    { label: 'Wisata Budaya',   emoji: '🏛️' },
  satwa:     { label: 'Wisata Satwa',    emoji: '🐘' },
  landmark:  { label: 'Landmark',        emoji: '🗼' },
  bukit:     { label: 'Bukit Wisata',    emoji: '⛰️' },
};

// -------------------------------------------------------
// Filter data berdasarkan intent dari NLP engine
// -------------------------------------------------------
function getRecommendations(intent, data) {
  let results = [...data];
  let mode = 'all';

  if (intent.area && intent.types.length > 0) {
    // Filter area DAN tipe
    results = results.filter(w =>
      (w.area === intent.area || w.kabupaten === intent.area) &&
      intent.types.some(t => w.type.includes(t))
    );
    mode = 'both';
  } else if (intent.area) {
    // Filter area saja
    results = results.filter(w =>
      w.area === intent.area || w.kabupaten === intent.area
    );
    mode = 'area';
  } else if (intent.types.length > 0) {
    // Filter tipe saja
    results = results.filter(w =>
      intent.types.some(t => w.type.includes(t))
    );
    mode = 'type';
  }
  // else: tampilkan semua (mode = 'all')

  // Sort by rating descending
  results.sort((a, b) => b.rating - a.rating);

  // Maksimal 6 rekomendasi
  return {
    results: results.slice(0, 6),
    mode,
  };
}

// -------------------------------------------------------
// Buat header teks berdasarkan mode pencarian
// -------------------------------------------------------
function buildHeaderText(intent, mode) {
  if (mode === 'both') {
    const mainType = intent.types[0];
    const typeInfo = TYPE_LABELS[mainType] || { label: 'Wisata', emoji: '🗺️' };
    return `${typeInfo.emoji} ${typeInfo.label} di ${intent.area}`;
  } else if (mode === 'area') {
    return `🗺️ Wisata di ${intent.area}`;
  } else if (mode === 'type') {
    const mainType = intent.types[0];
    const typeInfo = TYPE_LABELS[mainType] || { label: 'Wisata', emoji: '🗺️' };
    return `${typeInfo.emoji} ${typeInfo.label} di Lampung`;
  }
  return '✨ Wisata Terbaik Lampung';
}

// -------------------------------------------------------
// Buat intro text untuk respons bot
// -------------------------------------------------------
function buildIntroText(intent, mode, count) {
  if (count === 0) return null;

  if (mode === 'both') {
    const mainType = intent.types[0];
    const typeInfo = TYPE_LABELS[mainType] || { label: 'wisata', emoji: '🗺️' };
    return `Berikut rekomendasi **${typeInfo.label.toLowerCase()} di ${intent.area}** yang bisa kamu kunjungi — ${count} destinasi terpilih! 🎯`;
  } else if (mode === 'area') {
    return `Menemukan **${count} destinasi wisata di ${intent.area}**! Berikut rekomendasinya 🌟`;
  } else if (mode === 'type') {
    const mainType = intent.types[0];
    const typeInfo = TYPE_LABELS[mainType] || { label: 'wisata', emoji: '🗺️' };
    return `Berikut rekomendasi **${typeInfo.label.toLowerCase()} di Lampung** — ${count} pilihan terbaik! ${typeInfo.emoji}`;
  }
  return `Berikut **${count} wisata terbaik di Lampung** yang wajib kamu kunjungi! ✨`;
}

// -------------------------------------------------------
// Dapatkan emoji untuk tipe wisata utama item
// -------------------------------------------------------
function getTypeEmoji(typeArr) {
  for (const t of typeArr) {
    if (TYPE_LABELS[t]) return TYPE_LABELS[t].emoji;
  }
  return '📍';
}

// -------------------------------------------------------
// Buat rating stars string
// -------------------------------------------------------
function buildStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let stars = '★'.repeat(full);
  if (half) stars += '½';
  return stars;
}

// -------------------------------------------------------
// Main function — proses intent dan kembalikan respons
// -------------------------------------------------------
function processRecommendation(intent) {
  const { results, mode } = getRecommendations(intent, WISATA_DATA);

  if (results.length === 0) {
    return {
      type: 'notfound',
      text: getRandomItem(NOT_FOUND_RESPONSES),
    };
  }

  const headerText = buildHeaderText(intent, mode);
  const introText = buildIntroText(intent, mode, results.length);

  return {
    type: 'recommendations',
    headerText,
    introText,
    results,
    mode,
  };
}
