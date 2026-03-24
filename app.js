/* ============================================================
   DATA
============================================================ */
const TRIPS = [
  {
    id: 'trip-1',
    isBest: true,
    seatType: 'Semi-Leito',
    operator: 'BüsCo',
    operatorFull: 'BusCo Turismo Ltda',
    departure: '00h05',
    arrival: '06h00',
    origin: 'São Paulo – SP',
    originTerminal: 'Partindo de São Paulo, Rod. Tietê',
    destination: 'Rio de Janeiro – RJ',
    destinationTerminal: 'Chegada em Rodoviária de Rio de Janeiro',
    priceOld: 89.90,
    price: 73.95,
    scarcity: 'Apenas 3 assentos neste preço',
    amenities: ['Wi-fi', 'Ar Cond.', 'USB', 'Tomada', 'QR Code'],
  },
  {
    id: 'trip-2',
    isBest: false,
    seatType: 'Executivo',
    operator: 'BüsCo',
    operatorFull: 'BusCo Turismo Ltda',
    departure: '08h30',
    arrival: '14h30',
    origin: 'São Paulo – SP',
    originTerminal: 'Partindo de São Paulo, Rod. Tietê',
    destination: 'Rio de Janeiro – RJ',
    destinationTerminal: 'Chegada em Rodoviária de Rio de Janeiro',
    priceOld: null,
    price: 89.50,
    scarcity: null,
    amenities: ['Wi-fi', 'Ar Cond.', 'Tomada'],
  },
];

/* ============================================================
   SEAT LAYOUT
   Rows of 5 columns: [left-a, left-b, aisle, right-a, right-b]
   null = aisle cell
============================================================ */
function buildSeatLayout() {
  // 11 rows × 4 seats per row
  const rows = [
    [1,  5,  null, 9,  13],
    [2,  6,  null, 10, 14],
    [3,  7,  null, 11, 15],
    [4,  8,  null, 12, 16],
    [17, 21, null, 25, 29],
    [18, 22, null, 26, 30],
    [19, 23, null, 27, 31],
    [20, 24, null, 28, 32],
    [33, 37, null, 41, 45],
    [34, 38, null, 42, 46],
    [35, 39, null, 43, 44],
  ];

  // Define unavailable seats (simulated)
  const unavail = new Set([1, 5, 9, 13, 2, 10, 17, 25, 33, 37, 41]);
  // Premium seats (front rows & right column)
  const premium = new Set([3, 7, 11, 15, 4, 8, 12, 16]);

  return rows.map(row =>
    row.map(n => {
      if (n === null) return { type: 'aisle' };
      if (unavail.has(n)) return { type: 'unavail', num: n };
      if (premium.has(n)) return { type: 'premium', num: n };
      return { type: 'standard', num: n };
    })
  );
}

/* ============================================================
   STATE
============================================================ */
const state = {
  expandedCard: 'trip-1',  // first card starts expanded
  selectedSeats: {},       // tripId → Set of seat numbers
  autoChosen: {},          // tripId → boolean
};

/* ============================================================
   RENDER HELPERS
============================================================ */
function formatCurrency(val) {
  return `R$ ${val.toFixed(2).replace('.', ',')}`;
}

function amenityIcon(name) {
  const icons = {
    'Wi-fi':   `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></svg>`,
    'Ar Cond.': `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 2v20M16 2v20M2 8h20M2 16h20"/></svg>`,
    'USB':     `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2v11"/><path d="M5 7l7-5 7 5"/><path d="M9 13h6a2 2 0 0 1 2 2v4a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2z"/></svg>`,
    'Tomada':  `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="2" width="14" height="14" rx="2"/><path d="M9 22v-4h6v4"/><path d="M9 8v2"/><path d="M15 8v2"/></svg>`,
    'QR Code': `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><path d="M14 14h3v3h-3z"/><path d="M17 17h4v4h-4z"/><path d="M14 21h3"/><path d="M21 14v3"/></svg>`,
  };
  return icons[name] || '';
}

/* ============================================================
   RENDER SEAT MAP
============================================================ */
function renderSeatMap(tripId) {
  const layout = buildSeatLayout();
  const selected = state.selectedSeats[tripId] || new Set();

  const gridRows = layout.map(row => {
    const cells = row.map(cell => {
      if (cell.type === 'aisle') {
        return `<div class="seat-aisle"></div>`;
      }
      if (cell.type === 'unavail') {
        return `
          <div class="seat seat--unavail" title="Indisponível">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
          </div>`;
      }
      const isSel = selected.has(cell.num);
      let cls = '';
      if (cell.type === 'premium') cls = isSel ? 'seat--selected-prem' : 'seat--premium';
      else cls = isSel ? 'seat--selected-std' : 'seat--standard';
      const title = cell.type === 'premium' ? 'Assento Premium' : 'Assento Padrão';
      return `
        <div class="seat ${cls}"
             data-seat="${cell.num}"
             data-type="${cell.type}"
             data-trip="${tripId}"
             title="${title} - Nº ${cell.num}">${cell.num}</div>`;
    });
    return `<div class="seat-row">${cells.join('')}</div>`;
  }).join('');

  const seatCount = selected.size;
  const priceEach = TRIPS.find(t => t.id === tripId).price;
  const total = seatCount * priceEach;
  const isReady = seatCount > 0 || state.autoChosen[tripId];

  return `
    <div class="seat-map-section is-open" id="map-${tripId}">
      <div class="seat-map-inner">
        <!-- BUS -->
        <div class="bus-wrap">
          <p class="bus-label">Escolha seu assento</p>
          <div class="bus-body">
            <div class="bus-driver">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="10"/>
                <circle cx="12" cy="12" r="3"/>
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3"/>
              </svg>
              <span class="bus-driver-text">Motorista</span>
            </div>
            <div class="seat-grid" id="seatGrid-${tripId}">
              ${gridRows}
            </div>
          </div>
          <div class="seat-legend">
            <div class="legend-item">
              <div class="legend-swatch legend-swatch--unavail"></div>
              Indisponível
            </div>
            <div class="legend-item">
              <div class="legend-swatch legend-swatch--standard"></div>
              Padrão
            </div>
            <div class="legend-item">
              <div class="legend-swatch legend-swatch--premium"></div>
              Premium
            </div>
            <div class="legend-item">
              <div class="legend-swatch legend-swatch--selected"></div>
              Selecionado
            </div>
          </div>
        </div>

        <!-- PANEL -->
        <div class="seat-panel">
          <div class="panel-auto">
            <div class="auto-title">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#16A34A" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
              <span class="auto-title-text">Assento Automático</span>
              <span class="auto-badge">GRÁTIS</span>
            </div>
            <p class="auto-desc">Não precisa escolher! Sortearemos um assento para você no embarque. Pode ser qualquer tipo disponível.</p>
            <button class="btn-auto" id="btnAuto-${tripId}">
              ${state.autoChosen[tripId] ? '✓ Automático Selecionado!' : 'Quero o Automático Gratuito 🎲'}
            </button>
          </div>

          <div class="panel-summary">
            <div class="summary-row">
              <span class="summary-seat-count" id="seatCount-${tripId}">
                ${seatCount === 0 ? '0 Assento' : `${seatCount} Assento${seatCount > 1 ? 's' : ''}`}
              </span>
              <span class="summary-total" id="seatTotal-${tripId}">
                Total: ${formatCurrency(total)}
              </span>
            </div>
            <button class="btn-continue ${isReady ? 'is-ready' : ''}" id="btnContinue-${tripId}">
              Continuar
            </button>
          </div>

          <p class="panel-hint" id="panelHint-${tripId}">
            ${isReady ? 'Tudo pronto! Clique em Continuar.' : 'Escolha seu assento para a viagem.'}
          </p>
        </div>
      </div>
    </div>`;
}

/* ============================================================
   RENDER TRIP CARD
============================================================ */
function renderCard(trip) {
  const isExpanded = state.expandedCard === trip.id;
  const tagStrip = trip.isBest ? `
    <div class="card-tag-strip">
      <div class="tag-left">
        <svg class="tag-star" width="16" height="16" viewBox="0 0 24 24" fill="#16A34A" stroke="#16A34A" stroke-width="1">
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
          <line x1="12" y1="0" x2="12" y2="2" stroke="#16A34A" stroke-width="1.5"/>
          <line x1="12" y1="22" x2="12" y2="24" stroke="#16A34A" stroke-width="1.5"/>
          <line x1="0" y1="12" x2="2" y2="12" stroke="#16A34A" stroke-width="1.5"/>
          <line x1="22" y1="12" x2="24" y2="12" stroke="#16A34A" stroke-width="1.5"/>
        </svg>
        <span class="tag-text">Melhor Preço</span>
      </div>
      <button class="tag-share" aria-label="Compartilhar">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49"/></svg>
      </button>
    </div>` : '';

  const amenitiesHtml = trip.amenities.map(a => `
    <span class="amenity-item">
      ${amenityIcon(a)}
      ${a}
    </span>`).join('');

  const priceOldHtml = trip.priceOld
    ? `<span class="price-old">${formatCurrency(trip.priceOld)}</span>` : '';

  const scarcityHtml = trip.scarcity
    ? `<span class="scarcity">
        <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M13 3L4 14h7l-1 7 9-11h-7l1-7z"/></svg>
        ${trip.scarcity}
       </span>` : '';

  const btnLabel = isExpanded ? 'Fechar' : 'Selecionar';
  const btnClass = isExpanded ? 'btn-select btn-select--outline' : 'btn-select';

  const mapHtml = isExpanded ? renderSeatMap(trip.id) : '';

  return `
    <article class="trip-card ${trip.isBest ? 'trip-card--best' : ''}" id="${trip.id}">
      ${tagStrip}
      <div class="card-body">
        <!-- Col 1: Operator -->
        <div class="col-operator">
          <p class="operator-seat-type">Poltrona: ${trip.seatType}</p>
          <p class="operator-logo">${trip.operator}</p>
          <p class="operator-by">Operada por: ${trip.operatorFull}</p>
        </div>

        <!-- Col 2: Departure -->
        <div class="col-departure">
          <p class="dep-label">Partida</p>
          <div class="dep-time-row">
            <span class="dep-time">${trip.departure} → ${trip.arrival}</span>
            <svg class="dep-time-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          </div>
          <p class="dep-arrival-hint">Previsão de Chegada ${trip.arrival.replace('h', ':')}</p>
        </div>

        <!-- Col 3: Route -->
        <div class="col-route">
          <div class="route-pin-visual">
            <div class="pin-line">
              <div class="pin-dot"></div>
              <div class="pin-dashed"></div>
              <svg class="pin-arrow" width="12" height="12" viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5S10.62 6.5 12 6.5s2.5 1.12 2.5 2.5S13.38 11.5 12 11.5z"/></svg>
            </div>
            <div class="route-stops">
              <div class="route-stop">
                <p class="stop-city">${trip.origin}</p>
                <p class="stop-terminal">${trip.originTerminal}</p>
              </div>
              <div class="route-stop">
                <p class="stop-city">${trip.destination}</p>
                <p class="stop-terminal">${trip.destinationTerminal}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Col 4: Price + CTA -->
        <div class="col-price">
          ${priceOldHtml}
          <span class="price-main">${formatCurrency(trip.price)}</span>
          <button class="${btnClass}" data-trip="${trip.id}" data-action="toggle">
            ${btnLabel}
          </button>
          ${scarcityHtml}
        </div>
      </div>

      <!-- Amenities -->
      <div class="card-amenities">
        <span class="amenities-label">Comodidades da viagem</span>
        ${amenitiesHtml}
      </div>

      <!-- Seat map -->
      ${mapHtml}
    </article>`;
}

/* ============================================================
   RENDER ALL CARDS
============================================================ */
function renderCards() {
  const container = document.getElementById('tripCards');
  if (!container) return;
  container.innerHTML = TRIPS.map(renderCard).join('');
  bindCardEvents();
}

/* ============================================================
   BIND EVENTS ON CARDS
============================================================ */
function bindCardEvents() {
  // Toggle expand/collapse
  document.querySelectorAll('[data-action="toggle"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tripId = btn.dataset.trip;
      if (state.expandedCard === tripId) {
        state.expandedCard = null;
      } else {
        state.expandedCard = tripId;
        // Reset seats for newly expanded card
        if (!state.selectedSeats[tripId]) {
          state.selectedSeats[tripId] = new Set();
        }
      }
      renderCards();
      if (state.expandedCard) {
        setTimeout(() => {
          const card = document.getElementById(state.expandedCard);
          if (card) card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 50);
      }
    });
  });

  // Seat click
  document.querySelectorAll('.seat:not(.seat--unavail)').forEach(seatEl => {
    seatEl.addEventListener('click', () => {
      const num = parseInt(seatEl.dataset.seat, 10);
      const tripId = seatEl.dataset.trip;
      if (!state.selectedSeats[tripId]) state.selectedSeats[tripId] = new Set();
      const sel = state.selectedSeats[tripId];
      if (sel.has(num)) sel.delete(num);
      else sel.add(num);
      // If manually choosing seat, cancel auto
      state.autoChosen[tripId] = false;
      updateSeatPanel(tripId);
      // Re-render just the seat grid + panel
      rerenderSeatGridAndPanel(tripId);
    });
  });

  // Auto button
  document.querySelectorAll('[id^="btnAuto-"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tripId = btn.id.replace('btnAuto-', '');
      state.autoChosen[tripId] = !state.autoChosen[tripId];
      if (state.autoChosen[tripId]) {
        // Clear manual selections
        state.selectedSeats[tripId] = new Set();
      }
      rerenderSeatGridAndPanel(tripId);
    });
  });

  // Continue button
  document.querySelectorAll('[id^="btnContinue-"]').forEach(btn => {
    btn.addEventListener('click', () => {
      const tripId = btn.id.replace('btnContinue-', '');
      const sel = state.selectedSeats[tripId];
      const auto = state.autoChosen[tripId];
      if ((sel && sel.size > 0) || auto) {
        const msg = auto
          ? 'Assento automático selecionado! Prosseguindo para passageiros...'
          : `Assento(s) ${[...sel].join(', ')} selecionado(s)! Prosseguindo para passageiros...`;
        alert(msg);
      }
    });
  });
}

/* ============================================================
   UPDATE PANEL WITHOUT FULL RE-RENDER
============================================================ */
function updateSeatPanel(tripId) {
  const trip = TRIPS.find(t => t.id === tripId);
  if (!trip) return;
  const sel = state.selectedSeats[tripId] || new Set();
  const seatCount = sel.size;
  const total = seatCount * trip.price;
  const isReady = seatCount > 0 || state.autoChosen[tripId];

  const countEl = document.getElementById(`seatCount-${tripId}`);
  const totalEl = document.getElementById(`seatTotal-${tripId}`);
  const contEl  = document.getElementById(`btnContinue-${tripId}`);
  const hintEl  = document.getElementById(`panelHint-${tripId}`);
  const autoEl  = document.getElementById(`btnAuto-${tripId}`);

  if (countEl) countEl.textContent = seatCount === 0 ? '0 Assento' : `${seatCount} Assento${seatCount > 1 ? 's' : ''}`;
  if (totalEl) totalEl.textContent = `Total: ${formatCurrency(total)}`;
  if (contEl)  { contEl.classList.toggle('is-ready', isReady); }
  if (hintEl)  hintEl.textContent = isReady ? 'Tudo pronto! Clique em Continuar.' : 'Escolha seu assento para a viagem.';
  if (autoEl)  autoEl.textContent = state.autoChosen[tripId] ? '✓ Automático Selecionado!' : 'Quero o Automático Gratuito 🎲';
}

function rerenderSeatGridAndPanel(tripId) {
  const gridEl = document.getElementById(`seatGrid-${tripId}`);
  if (!gridEl) return;

  const layout = buildSeatLayout();
  const selected = state.selectedSeats[tripId] || new Set();
  const unavail = new Set([1, 5, 9, 13, 2, 10, 17, 25, 33, 37, 41]);
  const premium = new Set([3, 7, 11, 15, 4, 8, 12, 16]);

  gridEl.innerHTML = layout.map(row => {
    const cells = row.map(cell => {
      if (cell.type === 'aisle') return `<div class="seat-aisle"></div>`;
      if (cell.type === 'unavail') return `
        <div class="seat seat--unavail" title="Indisponível">
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
        </div>`;
      const isSel = selected.has(cell.num);
      let cls = '';
      if (cell.type === 'premium') cls = isSel ? 'seat--selected-prem' : 'seat--premium';
      else cls = isSel ? 'seat--selected-std' : 'seat--standard';
      return `
        <div class="seat ${cls}" data-seat="${cell.num}" data-type="${cell.type}" data-trip="${tripId}" title="${cell.type === 'premium' ? 'Assento Premium' : 'Assento Padrão'} - Nº ${cell.num}">
          ${cell.num}
        </div>`;
    });
    return `<div class="seat-row">${cells.join('')}</div>`;
  }).join('');

  // Re-bind seat events for this grid
  gridEl.querySelectorAll('.seat:not(.seat--unavail)').forEach(seatEl => {
    seatEl.addEventListener('click', () => {
      const num = parseInt(seatEl.dataset.seat, 10);
      if (!state.selectedSeats[tripId]) state.selectedSeats[tripId] = new Set();
      const sel = state.selectedSeats[tripId];
      if (sel.has(num)) sel.delete(num);
      else sel.add(num);
      state.autoChosen[tripId] = false;
      updateSeatPanel(tripId);
      rerenderSeatGridAndPanel(tripId);
    });
  });

  updateSeatPanel(tripId);
}

/* ============================================================
   DATE TABS
============================================================ */
function initDateTabs() {
  const tabs = document.querySelectorAll('.date-tab');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('date-tab--active'));
      tab.classList.add('date-tab--active');
    });
  });
}

/* ============================================================
   TIME SLOT FILTERS
============================================================ */
function initTimeSlots() {
  document.querySelectorAll('.time-slot').forEach(slot => {
    slot.addEventListener('click', () => {
      slot.classList.toggle('time-slot--active');
    });
  });
}

/* ============================================================
   SIDEBAR MOBILE
============================================================ */
function initSidebar() {
  const toggleBtn   = document.getElementById('sidebarToggleBtn');
  const sidebar     = document.getElementById('sidebar');
  const closeBtn    = document.getElementById('sidebarClose');

  // Overlay element
  let overlay = document.querySelector('.sidebar-overlay');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.className = 'sidebar-overlay';
    document.body.appendChild(overlay);
  }

  function openSidebar() {
    sidebar.classList.add('is-open');
    overlay.classList.add('is-visible');
    toggleBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    sidebar.classList.remove('is-open');
    overlay.classList.remove('is-visible');
    toggleBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  if (toggleBtn) toggleBtn.addEventListener('click', openSidebar);
  if (closeBtn)  closeBtn.addEventListener('click', closeSidebar);
  overlay.addEventListener('click', closeSidebar);
}

/* ============================================================
   MOBILE HEADER MENU
============================================================ */
function initMobileMenu() {
  const btn = document.getElementById('mobileMenuBtn');
  const nav = document.getElementById('headerNav');
  if (!btn || !nav) return;
  btn.addEventListener('click', () => {
    const isOpen = nav.style.display === 'flex';
    if (isOpen) {
      nav.style.display = '';
    } else {
      nav.style.cssText = 'display:flex;flex-direction:column;position:absolute;top:58px;right:0;left:0;background:#fff;padding:16px 24px;border-bottom:1px solid #E5E7EB;gap:4px;z-index:99;';
    }
  });
}

/* ============================================================
   SWAP BUTTON
============================================================ */
function initSwap() {
  const btn = document.getElementById('swapBtn');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const fields = document.querySelectorAll('.field-input');
    let originInput, destInput;
    document.querySelectorAll('.search-field').forEach(f => {
      if (f.classList.contains('search-field--origin')) originInput = f.querySelector('.field-input');
      if (f.classList.contains('search-field--dest'))   destInput   = f.querySelector('.field-input');
    });
    if (originInput && destInput) {
      const tmp = originInput.value;
      originInput.value = destInput.value;
      destInput.value = tmp;
    }
    btn.style.transition = 'transform 0.35s ease';
    btn.style.transform = 'rotate(180deg)';
    setTimeout(() => { btn.style.transform = ''; }, 400);
  });
}

/* ============================================================
   INIT
============================================================ */
document.addEventListener('DOMContentLoaded', () => {
  // Init selected seats for expanded card
  state.selectedSeats['trip-1'] = new Set();

  renderCards();
  initDateTabs();
  initTimeSlots();
  initSidebar();
  initMobileMenu();
  initSwap();
});
