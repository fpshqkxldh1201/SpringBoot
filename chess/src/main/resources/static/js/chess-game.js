/**
 * ChessKnight — Chess Game Module
 * Loaded only on play.html
 * Reads data/chess-config.json → renders board + pieces + timers + controls
 */
(function () {
  'use strict';

  /* ── State ─────────────────────────────────────────────── */
  let cfg           = null;   // chess-config.json
  let positionMap   = {};     // square → { type, color }
  let selectedSq    = null;   // currently clicked square
  let isFlipped     = false;  // board orientation
  let activeColor   = 'white';
  let timers        = { white: 0, black: 0 };
  let timerInterval = null;
  let moveHistory   = [];     // { san, color }[]

  const FILES = ['a','b','c','d','e','f','g','h'];

  /* ── Bootstrap ─────────────────────────────────────────── */
  async function init() {
    const boardEl = document.getElementById('chess-board');
    if (!boardEl) return; // 체스 페이지가 아니면 실행 안 함

    try {
      const res = await fetch('/data/chess-config.json');
      if (!res.ok) throw new Error(res.status);
      cfg = await res.json();
    } catch (e) {
      console.error('[Chess] config load failed:', e);
      boardEl.innerHTML = '<p style="color:var(--danger);padding:20px;">Failed to load chess config.</p>';
      return;
    }

    buildPositionMap();
    renderBoard();
    renderPlayerPanels();
    initTimers();
    initControls();
    initNavButtons();
  }

  /* ── Position Map ──────────────────────────────────────── */
  function buildPositionMap() {
    positionMap = {};
    const pos = cfg.initialPosition;
    ['white', 'black'].forEach(color => {
      Object.entries(pos[color]).forEach(([type, squares]) => {
        squares.forEach(sq => { positionMap[sq] = { type, color }; });
      });
    });
  }

  /* ── Board Render ──────────────────────────────────────── */
  function renderBoard() {
    const board = document.getElementById('chess-board');
    if (!board) return;
    board.innerHTML = '';

    const ranks = isFlipped
      ? [1,2,3,4,5,6,7,8]
      : [8,7,6,5,4,3,2,1];

    const files = isFlipped
      ? [...FILES].reverse()
      : FILES;

    ranks.forEach(rank => {
      files.forEach((file, fi) => {
        const sq      = `${file}${rank}`;
        const isLight = (rank + FILES.indexOf(file)) % 2 !== 0;

        const cell = document.createElement('div');
        cell.className = `board-sq ${isLight ? 'sq-light' : 'sq-dark'}`;
        cell.dataset.sq = sq;

        /* Rank label — leftmost file */
        const isLeftFile = isFlipped ? file === 'h' : file === 'a';
        if (isLeftFile) {
          const lbl = document.createElement('span');
          lbl.className = 'rank-label';
          lbl.textContent = rank;
          lbl.setAttribute('aria-hidden', 'true');
          cell.appendChild(lbl);
        }

        /* File label — bottom rank */
        const isBottomRank = isFlipped ? rank === 8 : rank === 1;
        if (isBottomRank) {
          const lbl = document.createElement('span');
          lbl.className = 'file-label';
          lbl.textContent = file;
          lbl.setAttribute('aria-hidden', 'true');
          cell.appendChild(lbl);
        }

        /* Piece */
        const piece = positionMap[sq];
        if (piece) {
          const pieceEl = document.createElement('span');
          pieceEl.className = `chess-piece piece-${piece.color}`;
          pieceEl.textContent = cfg.pieces[piece.type][piece.color];
          pieceEl.setAttribute('aria-label', `${piece.color} ${cfg.pieces[piece.type].label}`);
          cell.appendChild(pieceEl);
        }

        cell.addEventListener('click', () => handleSquareClick(sq, cell));
        board.appendChild(cell);
      });
    });
  }

  /* ── Square Click ──────────────────────────────────────── */
  function handleSquareClick(sq, cell) {
    const piece = positionMap[sq];

    if (selectedSq === sq) {
      clearHighlights();
      return;
    }

    /* If a square was selected before, try to "move" (visual demo only) */
    if (selectedSq && !piece) {
      simulateMove(selectedSq, sq);
      clearHighlights();
      return;
    }
    if (selectedSq && piece && piece.color !== positionMap[selectedSq].color) {
      simulateCapture(selectedSq, sq);
      clearHighlights();
      return;
    }

    clearHighlights();

    /* Select own piece */
    if (piece && piece.color === activeColor) {
      cell.classList.add('sq-selected');
      selectedSq = sq;
    }
  }

  function clearHighlights() {
    document.querySelectorAll('.board-sq.sq-selected').forEach(el => el.classList.remove('sq-selected'));
    selectedSq = null;
  }

  /* Visual-only move simulation */
  function simulateMove(from, to) {
    const piece = positionMap[from];
    if (!piece) return;

    /* Update position map */
    positionMap[to]   = piece;
    delete positionMap[from];

    /* Build SAN-like label */
    const symbol = cfg.pieces[piece.type][piece.color];
    const san    = `${symbol}${to}`;
    addMoveToHistory(san, piece.color);

    /* Update last-move highlight */
    document.querySelectorAll('.sq-last-move').forEach(el => el.classList.remove('sq-last-move'));
    const fromEl = document.querySelector(`[data-sq="${from}"]`);
    const toEl   = document.querySelector(`[data-sq="${to}"]`);
    if (fromEl) fromEl.classList.add('sq-last-move');
    if (toEl)   toEl.classList.add('sq-last-move');

    /* Re-render board */
    renderBoard();

    /* Restore last-move after re-render */
    const nFrom = document.querySelector(`[data-sq="${from}"]`);
    const nTo   = document.querySelector(`[data-sq="${to}"]`);
    if (nFrom) nFrom.classList.add('sq-last-move');
    if (nTo)   nTo.classList.add('sq-last-move');

    switchTurn();
  }

  function simulateCapture(from, to) {
    simulateMove(from, to); // same visual flow
  }

  /* ── Turn Management ────────────────────────────────────── */
  function switchTurn() {
    activeColor = activeColor === 'white' ? 'black' : 'white';
    updateActivePanels();
  }

  function updateActivePanels() {
    ['white', 'black'].forEach(color => {
      const panel = document.getElementById(`panel-${color}`);
      const timer = document.getElementById(`timer-${color}`);
      if (panel) panel.classList.toggle('active', color === activeColor);
      if (timer) timer.classList.toggle('active', color === activeColor);
    });
  }

  /* ── Player Panels ─────────────────────────────────────── */
  function renderPlayerPanels() {
    ['white', 'black'].forEach(color => {
      const p      = cfg.players[color];
      const nameEl = document.getElementById(`name-${color}`);
      const rateEl = document.getElementById(`rating-${color}`);
      const avatEl = document.getElementById(`avatar-${color}`);

      if (nameEl) {
        nameEl.textContent = p.name;
        if (p.title) {
          const badge = document.createElement('span');
          badge.className = 'badge badge-gold';
          badge.style.fontSize = '9px';
          badge.textContent = p.title;
          nameEl.appendChild(badge);
        }
      }
      if (rateEl) rateEl.textContent = `${p.rating} ELO`;
      if (avatEl) avatEl.textContent = p.avatar;
    });

    /* Fix 6: Game Info 시간제어 → config에서 실제 값 반영 */
    const infoTc = document.getElementById('info-tc');
    if (infoTc) {
      const tc = cfg.timeControl[cfg.defaultTimeControl];
      infoTc.textContent = tc ? tc.label : cfg.defaultTimeControl;
    }

    /* White starts active */
    const whitePanel = document.getElementById('panel-white');
    const whiteTimer = document.getElementById('timer-white');
    if (whitePanel) whitePanel.classList.add('active');
    if (whiteTimer) whiteTimer.classList.add('active');
  }

  /* ── Timers ────────────────────────────────────────────── */
  function initTimers() {
    const tc   = cfg.timeControl[cfg.defaultTimeControl];
    const secs = tc.minutes * 60;
    timers.white = secs;
    timers.black = secs;

    updateTimerDisplay();

    timerInterval = setInterval(() => {
      if (timers[activeColor] > 0) {
        timers[activeColor]--;
        updateTimerDisplay();
        if (timers[activeColor] === 0) {
          clearInterval(timerInterval);
          showResult(activeColor === 'white' ? '⏱' : '⏱', `Time's up! ${activeColor === 'white' ? 'Black' : 'White'} wins on time.`);
        }
      }
    }, 1000);
  }

  function updateTimerDisplay() {
    ['white', 'black'].forEach(color => {
      const el = document.getElementById(`timer-${color}`);
      if (!el) return;
      const t   = timers[color];
      const m   = String(Math.floor(t / 60)).padStart(2, '0');
      const s   = String(t % 60).padStart(2, '0');
      el.textContent = `${m}:${s}`;

      /* Low time warning */
      el.style.color = t < 30 ? 'var(--danger)' : '';
    });
  }

  /* ── Move History ───────────────────────────────────────── */
  function addMoveToHistory(san, color) {
    moveHistory.push({ san, color });
    renderMoveList();
    /* Fix 7: 무브 카운터 업데이트 */
    const counter = document.getElementById('move-count');
    if (counter) {
      const total = moveHistory.length;
      counter.textContent = `${total} move${total !== 1 ? 's' : ''}`;
    }
  }

  function renderMoveList() {
    const body = document.getElementById('move-list-body');
    if (!body) return;

    if (!moveHistory.length) {
      body.innerHTML = '<p class="move-empty">No moves yet</p>';
      return;
    }

    body.innerHTML = '';
    let rowEl = null;

    moveHistory.forEach((move, idx) => {
      if (move.color === 'white') {
        rowEl = document.createElement('div');
        rowEl.className = 'move-row';

        const num = document.createElement('span');
        num.className = 'move-num';
        num.textContent = Math.floor(idx / 2) + 1 + '.';
        rowEl.appendChild(num);

        const san = document.createElement('span');
        san.className = `move-san ${idx === moveHistory.length - 1 ? 'active' : ''}`;
        san.textContent = move.san;
        rowEl.appendChild(san);

        /* Placeholder for black's move */
        const placeholder = document.createElement('span');
        placeholder.className = 'move-san';
        rowEl.appendChild(placeholder);

        body.appendChild(rowEl);
      } else if (rowEl) {
        /* Fill in black's move in last row */
        const spans = rowEl.querySelectorAll('.move-san');
        if (spans[1]) {
          spans[1].textContent = move.san;
          if (idx === moveHistory.length - 1) {
            spans[0].classList.remove('active');
            spans[1].classList.add('active');
          }
        }
      }
    });

    /* Scroll to bottom */
    body.scrollTop = body.scrollHeight;
  }

  /* ── Game Result ────────────────────────────────────────── */
  function showResult(icon, message) {
    const overlay = document.getElementById('game-result');
    const iconEl  = document.getElementById('result-icon');
    const textEl  = document.getElementById('result-text');
    if (!overlay) return;
    if (iconEl) iconEl.textContent = icon;
    if (textEl) textEl.textContent = message;
    overlay.classList.add('show');
  }

  /* ── Controls ───────────────────────────────────────────── */
  function initControls() {
    /* Flip board */
    on('btn-flip', () => {
      isFlipped = !isFlipped;
      renderBoard();
      /* Restore last-move squares */
      window.toast && window.toast('Board flipped', 'info');
    });

    /* Resign */
    on('btn-resign', () => {
      if (!confirm('Are you sure you want to resign?')) return;
      clearInterval(timerInterval);
      const winner = activeColor === 'white' ? 'Black' : 'White';
      showResult('🏳️', `You resigned. ${winner} wins.`);
    });

    /* Offer draw */
    on('btn-draw', () => {
      window.toast && window.toast('Draw offer sent to opponent', 'info');
    });

    /* Play again */
    on('btn-play-again', () => {
      if (confirm('Start a new game?')) window.location.reload();
    });
  }

  /* ── Nav buttons (prev/next move visual) ─────────────── */
  function initNavButtons() {
    on('btn-prev', () => window.toast && window.toast('Move navigation coming soon', 'info'));
    on('btn-next', () => window.toast && window.toast('Move navigation coming soon', 'info'));
    on('btn-start',() => window.toast && window.toast('Move navigation coming soon', 'info'));
    on('btn-end',  () => window.toast && window.toast('Move navigation coming soon', 'info'));
  }

  /* ── Helpers ─────────────────────────────────────────── */
  function on(id, fn) {
    const el = document.getElementById(id);
    if (el) el.addEventListener('click', fn);
  }

  /* ── Entry ──────────────────────────────────────────────── */
  
  
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
