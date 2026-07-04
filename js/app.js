// ============================================================
// TABIK-Bot — Main App Controller
// Mengatur chat UI, event listeners, dan respons bot
// ============================================================

const chatMessages   = document.getElementById('chat-messages');
const chatInput      = document.getElementById('chat-input');
const sendBtn        = document.getElementById('send-btn');
const quickBtns      = document.querySelectorAll('.quick-btn');

// ============================================================
// UTILITIES
// ============================================================

function scrollToBottom(smooth = true) {
  chatMessages.scrollTo({
    top: chatMessages.scrollHeight,
    behavior: smooth ? 'smooth' : 'instant',
  });
}

function getCurrentTime() {
  const now = new Date();
  return now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

// Render markdown bold (**text**) sederhana
function renderMarkdown(text) {
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

// ============================================================
// CHAT BUBBLES
// ============================================================

function addUserBubble(text) {
  const div = document.createElement('div');
  div.className = 'message user-message animate-in';
  div.innerHTML = `
    <div class="bubble user-bubble">
      <p>${escapeHtml(text)}</p>
      <span class="msg-time">${getCurrentTime()}</span>
    </div>
    <div class="avatar user-avatar">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
        <circle cx="12" cy="8" r="4"/>
        <path d="M4 20c0-4 3.6-7 8-7s8 3 8 7"/>
      </svg>
    </div>
  `;
  chatMessages.appendChild(div);
  scrollToBottom();
}

function addBotBubble(htmlContent, extraClass = '') {
  const div = document.createElement('div');
  div.className = `message bot-message animate-in ${extraClass}`;
  div.innerHTML = `
    <div class="avatar bot-avatar">
      <img src="assets/logo.png" class="bot-avatar-img" alt="TABIK-Bot" />
    </div>
    <div class="bubble bot-bubble">
      ${htmlContent}
      <span class="msg-time">${getCurrentTime()}</span>
    </div>
  `;
  chatMessages.appendChild(div);
  scrollToBottom();
  return div;
}

function showTypingIndicator() {
  const div = document.createElement('div');
  div.className = 'message bot-message typing-message';
  div.id = 'typing-indicator';
  div.innerHTML = `
    <div class="avatar bot-avatar">
      <img src="assets/logo.png" class="bot-avatar-img" alt="TABIK-Bot" />
    </div>
    <div class="bubble bot-bubble typing-bubble">
      <div class="typing-dots">
        <span></span><span></span><span></span>
      </div>
    </div>
  `;
  chatMessages.appendChild(div);
  scrollToBottom();
}

function removeTypingIndicator() {
  const el = document.getElementById('typing-indicator');
  if (el) el.remove();
}

function escapeHtml(text) {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ============================================================
// RENDERING REKOMENDASI WISATA
// ============================================================

function buildWisataCard(wisata) {
  const emoji = getTypeEmoji(wisata.type);
  const stars = buildStars(wisata.rating);
  const highlightsHtml = wisata.highlights
    .slice(0, 3)
    .map(h => `<span class="highlight-tag">${h}</span>`)
    .join('');

  return `
    <div class="wisata-card" data-id="${wisata.id}"
      onclick="openModal(${wisata.id})"
      tabindex="0"
      role="button"
      onkeydown="if(event.key==='Enter'||event.key===' ')openModal(${wisata.id})"
      aria-label="Lihat detail ${wisata.name}">
      <span class="wisata-card-hint">Klik untuk detail →</span>
      <div class="card-header">
        <div class="card-icon">${emoji}</div>
        <div class="card-info">
          <h3 class="card-name">${wisata.name}</h3>
          <p class="card-location">
            <svg class="loc-icon" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
            </svg>
            ${wisata.area}, ${wisata.kabupaten}
          </p>
        </div>
        <div class="card-rating">
          <span class="stars">${stars}</span>
          <span class="rating-num">${wisata.rating}</span>
        </div>
      </div>
      <p class="card-desc">${wisata.description}</p>
      <div class="card-highlights">${highlightsHtml}</div>
      <div class="card-footer">
        <span class="card-price">
          <svg viewBox="0 0 24 24" fill="currentColor" class="footer-icon">
            <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>
          </svg>
          ${wisata.price}
        </span>
        <span class="card-access">
          <svg viewBox="0 0 24 24" fill="currentColor" class="footer-icon">
            <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
          </svg>
          ${wisata.access}
        </span>
      </div>
    </div>
  `;
}

function renderRecommendations(response) {
  const { headerText, introText, results } = response;
  const cardsHtml = results.map(w => buildWisataCard(w)).join('');

  const content = `
    <p class="bot-intro">${renderMarkdown(introText)}</p>
    <div class="recs-header">
      <span class="recs-title">${headerText}</span>
      <span class="recs-count">${results.length} destinasi</span>
    </div>
    <div class="wisata-grid">
      ${cardsHtml}
    </div>
    <p class="bot-outro">Butuh informasi lebih lanjut? Coba tanya lebih spesifik lagi! 😊</p>
  `;

  addBotBubble(content, 'wide-message');
}

// ============================================================
// BOT RESPONSE LOGIC
// ============================================================

async function getBotResponse(userText) {
  // Delay simulasi "thinking"
  const delay = 800 + Math.random() * 700;
  await new Promise(r => setTimeout(r, delay));

  const intent = parseIntent(userText);

  // Greeting
  if (intent.isGreeting && !intent.hasQuery) {
    return { type: 'text', text: getRandomItem(GREETING_RESPONSES) };
  }

  // Thank you
  if (intent.isThanks) {
    return { type: 'text', text: getRandomItem(THANKS_RESPONSES) };
  }

  // Rekomendasi wisata
  if (intent.hasQuery) {
    return processRecommendation(intent);
  }

  // Fallback - no intent detected
  return {
    type: 'text',
    text: getRandomItem(NOT_FOUND_RESPONSES),
  };
}

// ============================================================
// SEND MESSAGE
// ============================================================

async function sendMessage(text) {
  const userText = (text || chatInput.value).trim();
  if (!userText) return;

  // Clear input
  chatInput.value = '';
  chatInput.style.height = 'auto';

  // Disable input sementara
  chatInput.disabled = true;
  sendBtn.disabled = true;

  // Tampilkan pesan user
  addUserBubble(userText);

  // Tampilkan typing indicator
  showTypingIndicator();

  // Dapatkan respons bot
  const response = await getBotResponse(userText);

  // Hapus typing indicator
  removeTypingIndicator();

  // Tampilkan respons bot
  if (response.type === 'recommendations') {
    renderRecommendations(response);
  } else {
    addBotBubble(`<p>${renderMarkdown(response.text)}</p>`);
  }

  // Re-enable input
  chatInput.disabled = false;
  sendBtn.disabled = false;
  chatInput.focus();
}

// ============================================================
// EVENT LISTENERS
// ============================================================

sendBtn.addEventListener('click', () => sendMessage());

chatInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
});

// Auto-resize textarea
chatInput.addEventListener('input', () => {
  chatInput.style.height = 'auto';
  chatInput.style.height = Math.min(chatInput.scrollHeight, 120) + 'px';
});

// Quick buttons
quickBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    const query = btn.getAttribute('data-query');
    sendMessage(query);
  });
});

// ============================================================
// INISIALISASI — Welcome Message
// ============================================================

function initBot() {
  const welcomeContent = `
    <div class="welcome-msg">
      <div class="welcome-icon"><img src="assets/logo.png" class="welcome-logo-img" alt="TABIK-Bot" /></div>
      <h2 class="welcome-title">Tabik Pun! Selamat Datang di <span class="brand-name">TABIK-Bot</span></h2>
      <p class="welcome-desc">
        Saya adalah asisten virtual wisata Lampung berbasis AI yang siap membantu kamu menemukan destinasi terbaik di <strong>Bumi Ruwa Jurai</strong>!
      </p>
      <div class="welcome-examples">
        <p class="examples-label">✨ Coba tanyakan:</p>
        <div class="example-chips">
          <button class="example-chip" onclick="sendMessage('pantai di Kalianda')">🏖️ Pantai di Kalianda</button>
          <button class="example-chip" onclick="sendMessage('gunung di Lampung')">🏔️ Gunung di Lampung</button>
          <button class="example-chip" onclick="sendMessage('wisata Pesawaran')">🐠 Wisata Pesawaran</button>
          <button class="example-chip" onclick="sendMessage('gajah')">🐘 Wisata Gajah</button>
          <button class="example-chip" onclick="sendMessage('air terjun')">💧 Air Terjun</button>
          <button class="example-chip" onclick="sendMessage('wisata budaya')">🏛️ Wisata Budaya</button>
        </div>
      </div>
    </div>
  `;

  const div = document.createElement('div');
  div.className = 'message bot-message welcome-message';
  div.innerHTML = `
    <div class="avatar bot-avatar">
      <img src="assets/logo.png" class="bot-avatar-img" alt="TABIK-Bot" />
    </div>
    <div class="bubble bot-bubble welcome-bubble">
      ${welcomeContent}
    </div>
  `;
  chatMessages.appendChild(div);
}

// ============================================================
// START APP
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initBot();
  chatInput.focus();
  initModal();
});

// ============================================================
// MODAL — Detail Wisata dengan Galeri Foto
// ============================================================

// ============================================================
// WISATA PHOTOS — Foto nyata dari Wikimedia Commons
// Menggunakan Special:FilePath untuk URL stabil
// ============================================================

// Helper untuk membangun URL Wikimedia Commons
const WC = (filename) => `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(filename)}`;

const WISATA_PHOTOS = {
  // 1. Pantai Wartawan, Kalianda
  1: [
    WC('Pantai Wartawan Kalianda Lampung.jpg'),
    WC('Gunung_rajabasa.jpg'),
    WC('Pantai mutun.jpg'),
  ],

  // 2. Pantai Pasir Putih Kalianda
  2: [
    WC('Pantai_Pasir_Putih_Kalianda.jpg'),
    WC('Pantai mutun.jpg'),
    WC('PANTAI KLARA LAMPUNG.jpg'),
  ],

  // 3. Pantai Banding
  3: [
    WC('PANTAI KLARA LAMPUNG.jpg'),
    WC('PANTAI KLARA LAMPUNG 2.jpg'),
    WC('Pantai mutun.jpg'),
  ],

  // 4. Pulau Sebesi — foto lokal tersedia, fallback ke Wikimedia
  4: [
    'assets/pulausibesi1.jpeg',
    'assets/pulausibesi2.jpeg',
    'assets/pulausibesi3.jpg',
  ],

  // 5. Gunung Rajabasa
  5: [
    WC('Gunung_rajabasa.jpg'),
    WC('Gunung_Rajabasa_dari_Kalianda.jpg'),
    WC('Pemandangan_Teluk_Lampung_dari_Gunung_Rajabasa.jpg'),
  ],

  // 6. Krakatau / Anak Krakatau
  6: [
    WC('Gunung_Anak_Krakatau.jpg'),
    WC('Anak_krakatau_sebelum_tsunami.jpg'),
    WC('Uprising-mt_anak_krakatau.jpg'),
  ],

  // 7. Menara Siger
  7: [
    WC('Menara_Siger.jpg'),
    WC('Port_of_Bakauheni_and_Siger_Tower.JPG'),
    WC('Tugu_Siger.jpg'),
  ],

  // 8. Pantai Sebalang
  8: [
    WC('Pantai mutun.jpg'),
    WC('PANTAI KLARA LAMPUNG.jpg'),
    WC('PANTAI KLARA LAMPUNG 2.jpg'),
  ],

  // 9. Pulau Pahawang
  9: [
    WC('Pahawang_Island,_Indonesia_(Unsplash).jpg'),
    WC('Pulau_pahawang.jpg'),
    WC('Pahawang_Island,_Indonesia.jpg'),
  ],

  // 10. Pantai Sari Ringgung
  10: [
    WC('Masjid_Terapung_Al-Aminah.JPG'),
    WC('Pantai_Sari_Ringgung_Pesawaran.jpg'),
    WC('PANTAI KLARA LAMPUNG.jpg'),
  ],

  // 11. Pantai Mutun
  11: [
    WC('Pantai_mutun.jpg'),
    WC('PANTAI KLARA LAMPUNG.jpg'),
    WC('Pahawang_Island,_Indonesia_(Unsplash).jpg'),
  ],

  // 12. Pantai Klara
  12: [
    WC('PANTAI KLARA LAMPUNG.jpg'),
    WC('PANTAI KLARA LAMPUNG 2.jpg'),
    WC('Pantai_mutun.jpg'),
  ],

  // 13. Taman Kupu-Kupu Gita Persada
  13: [
    WC('Troides_helena_male_Lampung.jpg'),
    WC('Graphium_agamemnon_Lampung.jpg'),
    WC('Taman_Kupu-Kupu_Gita_Persada.jpg'),
  ],

  // 14. Museum Lampung
  14: [
    WC('Museum_Lampung.jpg'),
    WC('Etnografika_Museum_Lampung_(1).jpg'),
    WC('Teknografika_Museum_Lampung_(7).jpg'),
  ],

  // 15. Bukit Sakura
  15: [
    WC('Bukit_Sakura_Lampung.jpg'),
    WC('Pemandangan_Teluk_Lampung.jpg'),
    WC('Bandar_Lampung_panorama.jpg'),
  ],

  // 16. Pantai Teluk Kiluan
  16: [
    WC('Teluk_Kiluan.jpg'),
    WC('Pantai_Teluk_Kiluan_Lampung.jpg'),
    WC('Kiluan_Bay_Lampung.jpg'),
  ],

  // 17. Gunung Tanggamus
  17: [
    WC('Gunung_Tanggamus.jpg'),
    WC('Puncak_Gunung_Tanggamus.jpg'),
    WC('Gunung_Tanggamus_Lampung.jpg'),
  ],

  // 18. Pantai Tanjung Setia
  18: [
    WC('Tanjung_Setia_Beach_Lampung.jpg'),
    WC('Pantai_Tanjung_Setia_surfing.jpg'),
    WC('Pekon_Tanjung_Setia.jpg'),
  ],

  // 19. Pantai Krui
  19: [
    WC('Pantai_Krui_Lampung.jpg'),
    WC('Krui_beach_Lampung.jpg'),
    WC('Tanjung_Setia_Beach_Lampung.jpg'),
  ],

  // 20. Taman Nasional Bukit Barisan Selatan
  20: [
    WC('DJI_0847_kawah_nirwana_Suoh_TNBBS.jpg'),
    WC('Sumatran_Rhinoceros_in_Bukit_Barisan_Selatan_National_Park.jpg'),
    WC('Bukit_Barisan_Selatan_National_Park.jpg'),
  ],

  // 21. Danau Ranau
  21: [
    WC('Pemandangan_Danau_Ranau.jpg'),
    WC('Pagi_hari_di_Danau_Ranau.jpg'),
    WC('Danau_Ranau_dan_Gunung_Seminung.jpg'),
  ],

  // 22. Air Terjun Way Lalaan
  22: [
    WC('Air_Terjun_Way_Lalaan.jpg'),
    WC('Way_Lalaan_waterfall_Lampung.jpg'),
    WC('Air_terjun_way_lalaan_1.jpg'),
  ],

  // 23. Kebun Raya Liwa
  23: [
    WC('Kebun_Raya_Liwa.jpg'),
    WC('Kebun_Raya_Liwa_Lampung.jpg'),
    WC('Gunung_Pesagi.jpg'),
  ],

  // 24. Gunung Pesagi
  24: [
    WC('Gunung_Pesagi.jpg'),
    WC('Puncak_Gunung_Pesagi_.jpg'),
    WC('Pesagi.JPG'),
  ],

  // 25. Taman Nasional Way Kambas
  25: [
    WC('Way_Kambas_Elephanten_Trainingcenter.JPG'),
    WC('Pose_Gajah_di_Way_Kambas.jpg'),
    WC('Siluet_sumatra_elephants.jpg'),
  ],

  // 26. Pusat Konservasi Gajah Way Kambas
  26: [
    WC('Pose_Gajah_di_Way_Kambas.jpg'),
    WC('Way_Kambas_Elephanten_Trainingcenter.JPG'),
    WC('Elephant_Way_Kambas_National_Park.jpg'),
  ],

  // 27. Air Terjun Curup Tenang
  27: [
    WC('Curup_Tenang_Pringsewu.jpg'),
    WC('Air_Terjun_Curup_Tenang.jpg'),
    WC('Air_Terjun_Way_Lalaan.jpg'),
  ],

  // 28. Bendungan Batu Tegi
  28: [
    WC('Batu_Tegi_Dam.jpg'),
    WC('Bendungan_Batu_Tegi.jpg'),
    WC('Danau_Ranau_dan_Gunung_Seminung.jpg'),
  ],

  // 29. Air Terjun Curug Tujuh Bidadari
  29: [
    WC('Curug_Tujuh_Bidadari.jpg'),
    WC('Air_Terjun_Curug_7_Bidadari_Lampung.jpg'),
    WC('Air_Terjun_Way_Lalaan.jpg'),
  ],

  // 30. Gunung Seminung
  30: [
    WC('Danau_Ranau_dan_Gunung_Seminung.jpg'),
    WC('Gunung_dan_Danau.jpg'),
    WC('Kantung_Semar_from_Mount_Seminung_Lampung.jpg'),
  ],

  // 31. Danau Way Terusan
  31: [
    WC('Danau_Way_Terusan.jpg'),
    WC('Pagi_hari_di_Danau_Ranau.jpg'),
    WC('Pemandangan_Danau_Ranau.jpg'),
  ],
};

let _currentPhotoIndex = 0;
let _currentPhotos     = [];
let _currentWisata     = null;

function _getPhotoUrls(wisata) {
  // Gunakan foto yang sesuai dari database foto wisata
  if (WISATA_PHOTOS[wisata.id]) {
    return WISATA_PHOTOS[wisata.id];
  }

  // Fallback ke picsum dengan seed unik per wisata
  return [
    `https://picsum.photos/seed/wisata_${wisata.id}_a/960/540`,
    `https://picsum.photos/seed/wisata_${wisata.id}_b/960/540`,
    `https://picsum.photos/seed/wisata_${wisata.id}_c/960/540`,
  ];
}

function openModal(wisataId) {
  const wisata = WISATA_DATA.find(w => w.id === wisataId);
  if (!wisata) return;

  _currentWisata      = wisata;
  _currentPhotoIndex  = 0;
  _currentPhotos      = _getPhotoUrls(wisata);

  _populateModal(wisata);
  _updateGallery(0);

  const overlay = document.getElementById('wisata-modal');
  overlay.style.display = 'flex';
  document.body.style.overflow = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => overlay.classList.add('modal-open')));
}

function closeModal() {
  const overlay = document.getElementById('wisata-modal');
  overlay.classList.remove('modal-open');
  overlay.classList.add('modal-closing');
  setTimeout(() => {
    overlay.style.display = 'none';
    overlay.classList.remove('modal-closing');
    document.body.style.overflow = '';
  }, 320);
}

function _populateModal(wisata) {
  const typeInfo = TYPE_LABELS[wisata.type[0]] || { label: 'Wisata', emoji: '🗺️' };

  // Type badge
  document.getElementById('modal-type').textContent = `${typeInfo.emoji} ${typeInfo.label}`;

  // Name
  document.getElementById('modal-name').textContent = wisata.name;

  // Location
  document.getElementById('modal-location').innerHTML = `
    <svg class="loc-icon" viewBox="0 0 24 24" fill="currentColor" style="width:13px;height:13px">
      <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
    </svg>
    ${wisata.area}, ${wisata.kabupaten}
  `;

  // Rating
  document.getElementById('modal-rating-box').innerHTML = `
    <span class="modal-stars">${buildStars(wisata.rating)}</span>
    <span class="modal-rating-num">${wisata.rating}</span>
    <div class="modal-rating-label">dari 5.0</div>
  `;

  // Description
  document.getElementById('modal-description').textContent = wisata.description;

  // Highlights
  document.getElementById('modal-highlights').innerHTML = wisata.highlights
    .map(h => `<span class="modal-highlight-tag">${h}</span>`).join('');

  // Facilities
  document.getElementById('modal-facilities').innerHTML = wisata.facilities
    .map(f => `
      <div class="modal-facility-item">
        <span class="facility-dot">✓</span>
        ${f}
      </div>`).join('');

  // Price
  document.getElementById('modal-price').innerHTML = `
    <svg class="modal-info-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/>
    </svg>
    <div>
      <div class="modal-info-label">Estimasi Tiket</div>
      <div class="modal-info-val">${wisata.price}</div>
    </div>
  `;

  // Access
  document.getElementById('modal-access').innerHTML = `
    <svg class="modal-info-icon" viewBox="0 0 24 24" fill="currentColor">
      <path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-1h12v1c0 .55.45 1 1 1h1c.55 0 1-.45 1-1v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/>
    </svg>
    <div>
      <div class="modal-info-label">Akses & Jarak</div>
      <div class="modal-info-val">${wisata.access}</div>
    </div>
  `;

  // Gallery dots
  document.getElementById('gallery-dots').innerHTML = _currentPhotos
    .map((_, i) => `<button class="gallery-dot ${i === 0 ? 'active' : ''}" onclick="_updateGallery(${i})" aria-label="Foto ${i + 1}"></button>`)
    .join('');
}

function _updateGallery(index) {
  _currentPhotoIndex = index;
  const img = document.getElementById('modal-img');

  img.style.opacity = '0';

  // Coba URL gambar satu per satu, fallback ke selanjutnya jika gagal
  function tryUrls(urls, fallbackSeed) {
    if (!urls || urls.length === 0) {
      // Last resort: picsum dengan seed unik
      img.onload  = () => { img.style.opacity = '1'; };
      img.onerror = null;
      img.src = `https://picsum.photos/seed/${fallbackSeed}/960/540`;
      return;
    }
    const [first, ...rest] = urls;
    img.onload  = () => { img.style.opacity = '1'; };
    img.onerror = () => tryUrls(rest, fallbackSeed);
    img.src = first;
  }

  // Kumpulkan semua URL kandidat: URL utama + URL lain di list (selain index ini)
  const primaryUrl = _currentPhotos[index];
  const fallbackUrls = _currentPhotos
    .filter((_, i) => i !== index)
    .slice(0, 2); // max 2 additional fallbacks

  const fallbackSeed = `tabik_${_currentWisata.id}_${index}`;
  tryUrls([primaryUrl, ...fallbackUrls], fallbackSeed);

  // Update dots
  document.querySelectorAll('.gallery-dot').forEach((d, i) =>
    d.classList.toggle('active', i === index)
  );

  // Update counter
  document.getElementById('gallery-counter').textContent =
    `${index + 1} / ${_currentPhotos.length}`;
}

function _prevPhoto() {
  _updateGallery((_currentPhotoIndex - 1 + _currentPhotos.length) % _currentPhotos.length);
}

function _nextPhoto() {
  _updateGallery((_currentPhotoIndex + 1) % _currentPhotos.length);
}

function initModal() {
  const overlay   = document.getElementById('wisata-modal');
  const closeBtn  = document.getElementById('modal-close-btn');
  const closeAct  = document.getElementById('modal-close-action');
  const prevBtn   = document.getElementById('gallery-prev');
  const nextBtn   = document.getElementById('gallery-next');
  const mapsBtn   = document.getElementById('modal-maps-btn');

  closeBtn.addEventListener('click', closeModal);
  closeAct.addEventListener('click', closeModal);
  prevBtn.addEventListener('click', _prevPhoto);
  nextBtn.addEventListener('click', _nextPhoto);

  // Close on overlay backdrop click
  overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

  // Keyboard: Esc = close, ←/→ = navigate photos
  document.addEventListener('keydown', e => {
    if (overlay.style.display !== 'flex') return;
    if (e.key === 'Escape')     closeModal();
    if (e.key === 'ArrowLeft')  _prevPhoto();
    if (e.key === 'ArrowRight') _nextPhoto();
  });

  // Google Maps button
  mapsBtn.addEventListener('click', () => {
    if (!_currentWisata) return;
    const q = encodeURIComponent(`${_currentWisata.name} ${_currentWisata.kabupaten} Lampung Indonesia`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${q}`, '_blank');
  });
}
