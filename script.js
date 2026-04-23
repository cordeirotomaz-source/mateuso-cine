/* ============================================================
   CineMax — Premium Cinema JavaScript
   Módulos: Dados, UI, Cadastro, Sessões, Cadeiras, Pagamento
   ============================================================ */

'use strict';

/* ============================================================
   1. DADOS DO APLICATIVO
   ============================================================ */
const APP = {
  user: null,
  booking: {
    movie: null,
    session: { date: null, time: null, room: null },
    seats: [],
    payment: { method: 'credit', wallet: 'mercadopago' },
  },
};

const MOVIES = [
  {
    id: 1,
    title: 'Horizonte Infinito',
    emoji: '🌌',
    gradient: 'linear-gradient(135deg, #0f0c29, #302b63, #24243e)',
    rating: 9.2,
    duration: '2h 28min',
    year: 2025,
    genres: ['Sci-Fi', 'Drama'],
    badge: 'new',
    badgeLabel: 'Estreia',
    price: { standard: 32, vip: 58 },
    description: 'Uma jornada épica pelos confins do universo.',
  },
  {
    id: 2,
    title: 'Sombras do Passado',
    emoji: '🕵️',
    gradient: 'linear-gradient(135deg, #1a1a2e, #16213e, #0f3460)',
    rating: 8.7,
    duration: '1h 58min',
    year: 2025,
    genres: ['Thriller', 'Mistério'],
    badge: 'hot',
    badgeLabel: 'Em Alta',
    price: { standard: 28, vip: 52 },
    description: 'Um detetive descobre segredos que mudam tudo.',
  },
  {
    id: 3,
    title: 'Neon City',
    emoji: '🌆',
    gradient: 'linear-gradient(135deg, #f953c6, #b91d73)',
    rating: 8.4,
    duration: '2h 05min',
    year: 2025,
    genres: ['Ação', 'Cyberpunk'],
    badge: 'vip',
    badgeLabel: 'VIP',
    price: { standard: 30, vip: 55 },
    description: 'Uma cidade futurista onde tudo é possível.',
  },
  {
    id: 4,
    title: 'O Último Verão',
    emoji: '🌅',
    gradient: 'linear-gradient(135deg, #f7971e, #ffd200)',
    rating: 9.0,
    duration: '1h 52min',
    year: 2025,
    genres: ['Romance', 'Drama'],
    badge: 'new',
    badgeLabel: 'Estreia',
    price: { standard: 26, vip: 48 },
    description: 'Um amor que desafia o tempo e a distância.',
  },
  {
    id: 5,
    title: 'Abismo',
    emoji: '🌊',
    gradient: 'linear-gradient(135deg, #005c97, #363795)',
    rating: 8.9,
    duration: '2h 15min',
    year: 2025,
    genres: ['Terror', 'Suspense'],
    badge: 'hot',
    badgeLabel: 'Em Alta',
    price: { standard: 29, vip: 54 },
    description: 'Nas profundezas do oceano, algo desperta.',
  },
  {
    id: 6,
    title: 'Renascimento',
    emoji: '🦅',
    gradient: 'linear-gradient(135deg, #11998e, #38ef7d)',
    rating: 8.6,
    duration: '2h 32min',
    year: 2025,
    genres: ['Aventura', 'Épico'],
    badge: 'vip',
    badgeLabel: 'VIP',
    price: { standard: 34, vip: 60 },
    description: 'Uma civilização que ressurge das cinzas.',
  },
];

const SESSIONS = {
  dates: [
    { label: 'Hoje', sublabel: '23 Abr', value: '2025-04-23' },
    { label: 'Amanhã', sublabel: '24 Abr', value: '2025-04-24' },
    { label: 'Sáb', sublabel: '25 Abr', value: '2025-04-25' },
    { label: 'Dom', sublabel: '26 Abr', value: '2025-04-26' },
    { label: 'Seg', sublabel: '27 Abr', value: '2025-04-27' },
  ],
  times: [
    { label: '14:00', value: '14:00', note: 'Tarde' },
    { label: '16:30', value: '16:30', note: 'Tarde' },
    { label: '19:00', value: '19:00', note: 'Noite' },
    { label: '21:30', value: '21:30', note: 'Noite' },
    { label: '23:45', value: '23:45', note: 'Meia-noite' },
  ],
  rooms: [
    { label: 'Sala 1 — Standard', value: 'S1', type: 'standard', note: 'Tela 4K' },
    { label: 'Sala 2 — VIP', value: 'S2', type: 'vip', note: 'Dolby Atmos' },
    { label: 'Sala 3 — IMAX', value: 'S3', type: 'imax', note: 'IMAX 3D' },
  ],
};

/* Mapa de assentos: 8 fileiras x 12 colunas + gap no meio */
const SEAT_ROWS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'];
const SEAT_COLS = 12;
const VIP_ROWS  = ['G', 'H'];

/* Gera ocupados aleatórios por sessão (seed baseado em movie+date+time) */
function generateOccupied(movieId, date, time) {
  const seed = (movieId * 7 + (date || '').length * 3 + (time || '').length * 5) % 100;
  const occupied = new Set();
  SEAT_ROWS.forEach(row => {
    for (let col = 1; col <= SEAT_COLS; col++) {
      const hash = (row.charCodeAt(0) * col * seed) % 100;
      if (hash < 30) occupied.add(`${row}${col}`);
    }
  });
  return occupied;
}

/* ============================================================
   2. UTILITÁRIOS
   ============================================================ */
function $(id)    { return document.getElementById(id); }
function $$(sel)  { return document.querySelectorAll(sel); }
function formatBRL(val) {
  return val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function showToast(msg, type = '') {
  const toast = $('toast');
  toast.textContent = msg;
  toast.className = `toast show ${type}`;
  clearTimeout(toast._t);
  toast._t = setTimeout(() => { toast.className = 'toast'; }, 3200);
}

function openModal(id) {
  const el = $(id);
  if (el) { el.classList.add('active'); document.body.style.overflow = 'hidden'; }
}

function closeModal(id) {
  const el = $(id);
  if (el) { el.classList.remove('active'); document.body.style.overflow = ''; }
}

/* ============================================================
   3. NAVBAR
   ============================================================ */
(function initNavbar() {
  const navbar = $('navbar');
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 40);
    updateActiveLink();
  });

  // Hamburger
  const hamburger = $('hamburger');
  const navLinks  = document.querySelector('.nav-links');
  hamburger.addEventListener('click', () => {
    navLinks.classList.toggle('open');
  });

  // Smooth scroll nav links
  $$('.nav-link').forEach(link => {
    link.addEventListener('click', e => {
      e.preventDefault();
      const target = document.querySelector(link.getAttribute('href'));
      if (target) target.scrollIntoView({ behavior: 'smooth' });
      navLinks.classList.remove('open');
    });
  });

  function updateActiveLink() {
    const sections = ['hero', 'movies', 'about'];
    let current = 'hero';
    sections.forEach(id => {
      const el = $(id);
      if (el && window.scrollY >= el.offsetTop - 120) current = id;
    });
    $$('.nav-link').forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === `#${current}`);
    });
  }
})();

/* ============================================================
   4. PARTÍCULAS DO HERO
   ============================================================ */
(function initParticles() {
  const container = $('particles');
  const count = 18;
  for (let i = 0; i < count; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 4 + 2;
    p.style.cssText = `
      width: ${size}px;
      height: ${size}px;
      left: ${Math.random() * 100}%;
      animation-duration: ${Math.random() * 15 + 10}s;
      animation-delay: ${Math.random() * 10}s;
      opacity: ${Math.random() * 0.6 + 0.2};
      background: ${Math.random() > 0.5 ? 'rgba(124,106,255,0.5)' : 'rgba(255,107,107,0.4)'};
    `;
    container.appendChild(p);
  }
})();

/* ============================================================
   5. SCROLL REVEAL
   ============================================================ */
(function initReveal() {
  const targets = [
    '.section-header',
    '.movie-card',
    '.about-text',
    '.about-visual',
    '.feature-item',
  ];
  targets.forEach(sel => {
    $$(sel).forEach((el, i) => {
      el.classList.add('reveal');
      el.style.transitionDelay = `${i * 0.08}s`;
    });
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) {
        e.target.classList.add('visible');
        observer.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });

  $$('.reveal').forEach(el => observer.observe(el));
})();

/* ============================================================
   6. GRID DE FILMES
   ============================================================ */
(function renderMovies() {
  const grid = $('moviesGrid');
  MOVIES.forEach(movie => {
    const card = document.createElement('div');
    card.className = 'movie-card';
    card.innerHTML = `
      <div class="movie-poster">
        <div class="movie-poster-bg" style="background: ${movie.gradient}">
          <span>${movie.emoji}</span>
        </div>
        <div class="movie-poster-overlay">
          <button class="movie-play-btn" title="Ver trailer">▶</button>
        </div>
        <div class="movie-badge badge-${movie.badge}">${movie.badgeLabel}</div>
      </div>
      <div class="movie-info">
        <div class="movie-title">${movie.title}</div>
        <div class="movie-meta">
          <span>${movie.duration}</span>
          <span>${movie.year}</span>
        </div>
        <div class="movie-rating">
          ★ ${movie.rating.toFixed(1)}
        </div>
        <div class="movie-genres">
          ${movie.genres.map(g => `<span class="genre-tag">${g}</span>`).join('')}
        </div>
        <button class="movie-book-btn" data-id="${movie.id}">Reservar Ingresso</button>
      </div>
    `;
    grid.appendChild(card);
  });

  // Delegação de eventos
  grid.addEventListener('click', e => {
    const btn = e.target.closest('.movie-book-btn');
    if (btn) {
      const movie = MOVIES.find(m => m.id === +btn.dataset.id);
      if (movie) startBooking(movie);
    }
  });
})();

/* ============================================================
   7. MODAIS — ABRIR / FECHAR
   ============================================================ */
// Botões de abertura
$('openLoginBtn').addEventListener('click',    () => openModal('loginModal'));
$('openRegisterBtn').addEventListener('click', () => openModal('registerModal'));
$('heroBookBtn').addEventListener('click', () => {
  if (APP.user) {
    startBooking(MOVIES[0]);
  } else {
    openModal('registerModal');
  }
});

// Botão "Ver Programação"
document.querySelector('.btn-hero-ghost').addEventListener('click', () => {
  document.querySelector('#movies').scrollIntoView({ behavior: 'smooth' });
});

// Fechar ao clicar no X
$$('.modal-close').forEach(btn => {
  btn.addEventListener('click', () => closeModal(btn.dataset.modal));
});

// Fechar ao clicar no overlay
$$('.modal-overlay').forEach(overlay => {
  overlay.addEventListener('click', e => {
    if (e.target === overlay) closeModal(overlay.id);
  });
});

// Fechar com ESC
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    $$('.modal-overlay.active').forEach(m => closeModal(m.id));
  }
});

// Alternar entre login e cadastro
$('switchToLogin').addEventListener('click', e => {
  e.preventDefault();
  closeModal('registerModal');
  setTimeout(() => openModal('loginModal'), 200);
});

$('switchToRegister').addEventListener('click', e => {
  e.preventDefault();
  closeModal('loginModal');
  setTimeout(() => openModal('registerModal'), 200);
});

/* ============================================================
   8. TOGGLE SENHA
   ============================================================ */
$$('.toggle-pw').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = $(btn.dataset.target);
    if (input.type === 'password') {
      input.type = 'text';
      btn.textContent = '🙈';
    } else {
      input.type = 'password';
      btn.textContent = '👁';
    }
  });
});

/* ============================================================
   9. FORMULÁRIO DE CADASTRO
   ============================================================ */
$('registerForm').addEventListener('submit', e => {
  e.preventDefault();
  const name     = $('regName').value.trim();
  const email    = $('regEmail').value.trim();
  const password = $('regPassword').value;
  const confirm  = $('regConfirm').value;
  const terms    = $('regTerms').checked;

  if (!name)  { showToast('Por favor, informe seu nome.', 'error'); return; }
  if (!email) { showToast('Por favor, informe seu e-mail.', 'error'); return; }
  if (password.length < 8) { showToast('A senha deve ter no mínimo 8 caracteres.', 'error'); return; }
  if (password !== confirm) { showToast('As senhas não coincidem.', 'error'); return; }
  if (!terms) { showToast('Aceite os termos para continuar.', 'error'); return; }

  APP.user = { name, email };
  updateUserUI();
  closeModal('registerModal');
  showToast(`Bem-vindo, ${name.split(' ')[0]}! 🎬`, 'success');
  $('registerForm').reset();
});

/* ============================================================
   10. FORMULÁRIO DE LOGIN
   ============================================================ */
$('loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const email    = $('loginEmail').value.trim();
  const password = $('loginPassword').value;

  if (!email || !password) { showToast('Preencha todos os campos.', 'error'); return; }

  // Simulação de login
  const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  APP.user = { name, email };
  updateUserUI();
  closeModal('loginModal');
  showToast(`Olá, ${APP.user.name.split(' ')[0]}! Bem-vindo de volta 🎬`, 'success');
  $('loginForm').reset();
});

function updateUserUI() {
  const loginBtn    = $('openLoginBtn');
  const registerBtn = $('openRegisterBtn');
  if (APP.user) {
    loginBtn.textContent    = APP.user.name.split(' ')[0];
    registerBtn.textContent = 'Sair';
    registerBtn.onclick = () => {
      APP.user = null;
      loginBtn.textContent    = 'Entrar';
      registerBtn.textContent = 'Cadastrar';
      registerBtn.onclick     = () => openModal('registerModal');
      showToast('Você saiu da conta.', '');
    };
  }
}

/* ============================================================
   11. FLUXO DE RESERVA — SESSÃO
   ============================================================ */
function startBooking(movie) {
  APP.booking.movie   = movie;
  APP.booking.session = { date: null, time: null, room: null };
  APP.booking.seats   = [];

  $('sessionMovieTitle').textContent = movie.title;
  renderSessionDates();
  renderSessionTimes();
  renderSessionRooms();
  updateGoToSeatsBtn();
  openModal('sessionModal');
}

function renderSessionDates() {
  const container = $('sessionDates');
  container.innerHTML = '<h4>Data</h4>';
  SESSIONS.dates.forEach(d => {
    const btn = document.createElement('button');
    btn.className = 'session-btn';
    btn.innerHTML = `<strong>${d.label}</strong><span class="session-price">${d.sublabel}</span>`;
    btn.addEventListener('click', () => {
      $$('#sessionDates .session-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      APP.booking.session.date = d.value;
      updateGoToSeatsBtn();
    });
    container.appendChild(btn);
  });
}

function renderSessionTimes() {
  const container = $('sessionTimes');
  container.innerHTML = '<h4>Horário</h4>';
  SESSIONS.times.forEach(t => {
    const btn = document.createElement('button');
    btn.className = 'session-btn';
    btn.innerHTML = `<strong>${t.label}</strong><span class="session-price">${t.note}</span>`;
    btn.addEventListener('click', () => {
      $$('#sessionTimes .session-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      APP.booking.session.time = t.value;
      updateGoToSeatsBtn();
    });
    container.appendChild(btn);
  });
}

function renderSessionRooms() {
  const container = $('sessionRooms');
  container.innerHTML = '<h4>Sala</h4>';
  SESSIONS.rooms.forEach(r => {
    const btn = document.createElement('button');
    btn.className = 'session-btn';
    btn.innerHTML = `<strong>${r.label}</strong><span class="session-price">${r.note}</span>`;
    btn.addEventListener('click', () => {
      $$('#sessionRooms .session-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      APP.booking.session.room = r.value;
      updateGoToSeatsBtn();
    });
    container.appendChild(btn);
  });
}

function updateGoToSeatsBtn() {
  const s = APP.booking.session;
  $('goToSeatsBtn').disabled = !(s.date && s.time && s.room);
}

$('goToSeatsBtn').addEventListener('click', () => {
  closeModal('sessionModal');
  setTimeout(() => {
    renderSeatsMap();
    openModal('seatsModal');
  }, 200);
});

/* ============================================================
   12. SELEÇÃO DE CADEIRAS
   ============================================================ */
function renderSeatsMap() {
  const map = $('seatsMap');
  map.innerHTML = '';
  APP.booking.seats = [];
  updateSeatsSummary();

  const { movie, session } = APP.booking;
  const occupied = generateOccupied(movie.id, session.date, session.time);

  SEAT_ROWS.forEach(row => {
    const rowEl = document.createElement('div');
    rowEl.className = 'seats-row';

    const label = document.createElement('div');
    label.className = 'row-label';
    label.textContent = row;
    rowEl.appendChild(label);

    for (let col = 1; col <= SEAT_COLS; col++) {
      // Gap no meio
      if (col === 7) {
        const gap = document.createElement('div');
        gap.className = 'seat-gap';
        rowEl.appendChild(gap);
      }

      const seatId  = `${row}${col}`;
      const isVip   = VIP_ROWS.includes(row);
      const isOccupied = occupied.has(seatId);

      const seat = document.createElement('div');
      seat.className = `seat ${isOccupied ? 'seat-occupied' : isVip ? 'seat-vip' : 'seat-free'}`;
      seat.dataset.id  = seatId;
      seat.dataset.vip = isVip ? '1' : '0';
      seat.title = `${seatId}${isVip ? ' — VIP' : ''}${isOccupied ? ' (Ocupado)' : ''}`;

      if (!isOccupied) {
        seat.addEventListener('click', () => toggleSeat(seat));
      }

      rowEl.appendChild(seat);
    }

    map.appendChild(rowEl);
  });

  // Subtitle
  $('seatsSubtitle').textContent =
    `${movie.title} — ${session.time} — ${session.room}`;
}

function toggleSeat(seat) {
  const id    = seat.dataset.id;
  const isVip = seat.dataset.vip === '1';
  const idx   = APP.booking.seats.indexOf(id);

  if (idx === -1) {
    if (APP.booking.seats.length >= 8) {
      showToast('Máximo de 8 cadeiras por reserva.', 'error');
      return;
    }
    APP.booking.seats.push(id);
    seat.classList.remove('seat-free', 'seat-vip');
    seat.classList.add('seat-selected');
  } else {
    APP.booking.seats.splice(idx, 1);
    seat.classList.remove('seat-selected');
    seat.classList.add(isVip ? 'seat-vip' : 'seat-free');
  }

  updateSeatsSummary();
}

function calcTotal() {
  const { movie, session, seats } = APP.booking;
  if (!movie || seats.length === 0) return 0;

  return seats.reduce((sum, id) => {
    const row   = id[0];
    const isVip = VIP_ROWS.includes(row);
    return sum + (isVip ? movie.price.vip : movie.price.standard);
  }, 0);
}

function updateSeatsSummary() {
  const seats = APP.booking.seats;
  const total = calcTotal();

  $('selectedSeatsLabel').textContent = seats.length > 0 ? seats.join(', ') : 'Nenhuma';
  $('totalPrice').textContent         = formatBRL(total);
  $('goToPaymentBtn').disabled        = seats.length === 0;
}

$('goToPaymentBtn').addEventListener('click', () => {
  closeModal('seatsModal');
  setTimeout(() => {
    renderOrderSummary();
    openModal('paymentModal');
  }, 200);
});

/* ============================================================
   13. PAGAMENTO
   ============================================================ */
function renderOrderSummary() {
  const { movie, session, seats } = APP.booking;
  const total = calcTotal();
  $('paymentTotal').textContent = formatBRL(total);

  const seatList = seats.map(id => {
    const row   = id[0];
    const isVip = VIP_ROWS.includes(row);
    return `${id}${isVip ? ' (VIP)' : ''}`;
  }).join(', ');

  $('orderSummary').innerHTML = `
    <strong>${movie.title}</strong><br/>
    📅 ${session.date} &nbsp;|&nbsp; ⏰ ${session.time} &nbsp;|&nbsp; 🎭 ${session.room}<br/>
    🪑 Cadeiras: <strong>${seatList}</strong><br/>
    💰 Total: <strong>${formatBRL(total)}</strong>
  `;
}

// Tabs de método de pagamento
$$('.payment-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    $$('.payment-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    const method = tab.dataset.method;
    APP.booking.payment.method = method;

    $$('.payment-form').forEach(f => f.classList.add('hidden'));
    $(`form-${method}`).classList.remove('hidden');

    if (method === 'pix') startPixTimer();
  });
});

// Cartão de crédito — preview ao vivo
$('cardNumber').addEventListener('input', function () {
  let val = this.value.replace(/\D/g, '').substring(0, 16);
  val = val.replace(/(.{4})/g, '$1 ').trim();
  this.value = val;
  $('cardNumberDisplay').textContent = val || '•••• •••• •••• ••••';
});

$('cardHolder').addEventListener('input', function () {
  $('cardHolderDisplay').textContent = this.value.toUpperCase() || 'SEU NOME';
});

$('cardExpiry').addEventListener('input', function () {
  let val = this.value.replace(/\D/g, '').substring(0, 4);
  if (val.length >= 3) val = val.substring(0, 2) + '/' + val.substring(2);
  this.value = val;
  $('cardExpiryDisplay').textContent = val || 'MM/AA';
});

$('cardCVV').addEventListener('input', function () {
  this.value = this.value.replace(/\D/g, '').substring(0, 3);
});

// Carteiras digitais
$$('.wallet-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.wallet-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    APP.booking.payment.wallet = btn.dataset.wallet;
  });
});

// PIX Timer
let pixInterval = null;
function startPixTimer() {
  clearInterval(pixInterval);
  let seconds = 600;
  updatePixTimer(seconds);
  pixInterval = setInterval(() => {
    seconds--;
    updatePixTimer(seconds);
    if (seconds <= 0) {
      clearInterval(pixInterval);
      $('pixTimer').textContent = 'Expirado';
      $('pixTimer').style.color = 'var(--accent-2)';
    }
  }, 1000);
}

function updatePixTimer(s) {
  const m = Math.floor(s / 60).toString().padStart(2, '0');
  const sec = (s % 60).toString().padStart(2, '0');
  const el = $('pixTimer');
  if (el) el.textContent = `${m}:${sec}`;
}

// Gerar QR Code visual (simulado com grid)
(function generateQR() {
  const grid = $('qrGrid');
  if (!grid) return;
  for (let i = 0; i < 100; i++) {
    const cell = document.createElement('div');
    cell.className = 'qr-cell';
    // Padrão pseudo-aleatório determinístico
    const x = i % 10, y = Math.floor(i / 10);
    const isBlack = ((x + y * 3 + x * y) % 3 === 0) ||
                    (x < 3 && y < 3) ||
                    (x > 6 && y < 3) ||
                    (x < 3 && y > 6) ||
                    (x === 4 && y === 4);
    cell.style.background = isBlack ? '#000' : '#fff';
    grid.appendChild(cell);
  }
})();

// Copiar código PIX
$('copyPixBtn').addEventListener('click', () => {
  const code = $('pixCode').textContent;
  navigator.clipboard.writeText(code).then(() => {
    showToast('Código PIX copiado!', 'success');
    $('copyPixBtn').textContent = 'Copiado ✓';
    setTimeout(() => { $('copyPixBtn').textContent = 'Copiar'; }, 2000);
  }).catch(() => {
    showToast('Não foi possível copiar automaticamente.', 'error');
  });
});

// Confirmar pagamento
$('confirmPaymentBtn').addEventListener('click', () => {
  const method = APP.booking.payment.method;

  if (method === 'credit' || method === 'debit') {
    const num = $('cardNumber') ? $('cardNumber').value.replace(/\s/g, '') : '';
    if (method === 'credit' && num.length < 16) {
      showToast('Informe um número de cartão válido.', 'error');
      return;
    }
  }

  // Simula processamento
  const btn = $('confirmPaymentBtn');
  btn.textContent = 'Processando...';
  btn.disabled = true;

  setTimeout(() => {
    btn.textContent = 'Confirmar Pagamento';
    btn.disabled = false;
    clearInterval(pixInterval);
    closeModal('paymentModal');
    setTimeout(() => {
      renderTicket();
      openModal('confirmModal');
    }, 200);
  }, 1800);
});

/* ============================================================
   14. CONFIRMAÇÃO & INGRESSO
   ============================================================ */
function renderTicket() {
  const { movie, session, seats } = APP.booking;
  const total = calcTotal();
  const code  = 'CX' + Date.now().toString(36).toUpperCase().substring(0, 8);

  const seatList = seats.join(', ');
  const dateLabel = SESSIONS.dates.find(d => d.value === session.date)?.label || session.date;

  $('ticketCard').innerHTML = `
    <div class="ticket-row"><span>Filme</span><span>${movie.title}</span></div>
    <div class="ticket-row"><span>Data</span><span>${dateLabel} — ${session.date}</span></div>
    <div class="ticket-row"><span>Horário</span><span>${session.time}</span></div>
    <div class="ticket-row"><span>Sala</span><span>${session.room}</span></div>
    <div class="ticket-row"><span>Cadeiras</span><span>${seatList}</span></div>
    <div class="ticket-row"><span>Total</span><span>${formatBRL(total)}</span></div>
    <div class="ticket-row"><span>Código</span><span style="color:var(--accent);font-family:monospace">${code}</span></div>
  `;

  // Armazena para download
  APP.booking.ticketCode = code;
}

$('downloadTicketBtn').addEventListener('click', () => {
  const { movie, session, seats } = APP.booking;
  const total = calcTotal();
  const code  = APP.booking.ticketCode;

  const content = [
    '╔══════════════════════════════════╗',
    '║        CINEMAX — INGRESSO        ║',
    '╠══════════════════════════════════╣',
    `║  Filme:    ${movie.title.padEnd(22)}║`,
    `║  Data:     ${session.date.padEnd(22)}║`,
    `║  Horário:  ${session.time.padEnd(22)}║`,
    `║  Sala:     ${session.room.padEnd(22)}║`,
    `║  Cadeiras: ${seats.join(', ').substring(0, 22).padEnd(22)}║`,
    `║  Total:    ${formatBRL(total).padEnd(22)}║`,
    '╠══════════════════════════════════╣',
    `║  Código: ${code.padEnd(24)}║`,
    '╚══════════════════════════════════╝',
    '',
    'Apresente este ingresso na entrada.',
    'CineMax — Experiência Premium de Cinema',
  ].join('\n');

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement('a');
  a.href     = url;
  a.download = `ingresso-cinemax-${code}.txt`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Ingresso baixado com sucesso!', 'success');
});

// Fechar modal de confirmação com btn-ghost-sm
$$('[data-modal="confirmModal"]').forEach(btn => {
  btn.addEventListener('click', () => closeModal('confirmModal'));
});

/* ============================================================
   15. INICIALIZAÇÃO
   ============================================================ */
(function init() {
  // Smooth scroll para o hero CTA
  document.querySelector('.btn-hero-primary').addEventListener('click', () => {
    if (!APP.user) {
      openModal('registerModal');
    } else {
      document.querySelector('#movies').scrollIntoView({ behavior: 'smooth' });
    }
  });

  // Forçar re-bind do heroBookBtn após init
  $('heroBookBtn').addEventListener('click', () => {
    if (APP.user) {
      document.querySelector('#movies').scrollIntoView({ behavior: 'smooth' });
    } else {
      openModal('registerModal');
    }
  });

  console.log('%c CineMax ◈ Premium Cinema ', 'background:#7c6aff;color:#fff;font-size:14px;padding:6px 12px;border-radius:6px;font-weight:700;');
  console.log('%c Desenvolvido com ♥ e JavaScript puro ', 'color:#a1a1a6;font-size:11px;');
})();
