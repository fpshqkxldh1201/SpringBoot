/**
 * ChessKnight — Board Theme Module
 * 역할: data/board-themes.json 로드 → 피커 UI 렌더 → 테마 적용 → localStorage 저장
 * 의존: play.html에서만 로드 (chess-game.js보다 먼저 선언)
 *
 * 공개 API:
 *   window.BoardThemes.apply(themeId)  — 특정 테마 적용
 *   window.BoardThemes.current()       — 현재 테마 객체 반환
 *   window.BoardThemes.list()          — 전체 테마 배열 반환
 */
(function () {
  'use strict';

  const CONFIG_PATH   = '/data/board-themes.json';
  const STORAGE_KEY   = 'ck-board-theme';   // localStorage key
  const PICKER_ID     = 'theme-picker';
  const ACTIVE_NAME_ID= 'theme-active-name';
  const DESC_ID       = 'theme-desc-text';

  let allThemes  = [];
  let activeId   = 'classic';

  /* ── CSS 변수 이름 매핑 ────────────────────────────────── */
  const CSS_VARS = {
    light:      '--theme-light',
    dark:       '--theme-dark',
    border:     '--theme-border',
    borderDim:  '--theme-border-dim',
    borderGlow: '--theme-border-glow',
    selected:   '--theme-selected',
    lastMove:   '--theme-last-move',
    check:      '--theme-check',
    labelLight: '--theme-label-light',
    labelDark:  '--theme-label-dark',
  };

  /* ── 테마 적용 (CSS 변수 설정) ─────────────────────────── */
  function applyTheme(theme) {
    if (!theme) return;
    const root = document.documentElement;
    Object.entries(CSS_VARS).forEach(([key, varName]) => {
      if (theme[key]) root.style.setProperty(varName, theme[key]);
    });
    activeId = theme.id;
  }

  /* ── localStorage에 저장 ───────────────────────────────── */
  function saveTheme(theme) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        id:      theme.id,
        /* 다음 접속 시 flash 없이 즉시 적용하기 위해 색상도 저장 */
        light:      theme.light,
        dark:       theme.dark,
        border:     theme.border,
        borderDim:  theme.borderDim,
        borderGlow: theme.borderGlow,
        selected:   theme.selected,
        lastMove:   theme.lastMove,
        check:      theme.check,
        labelLight: theme.labelLight,
        labelDark:  theme.labelDark,
      }));
    } catch (_) { /* 시크릿 모드 등 storage 불가 상황 무시 */ }
  }

  /* ── localStorage에서 로드 후 즉시 적용 (flash 방지) ───── */
  function restoreSaved() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (saved && saved.id) {
        applyTheme(saved);   // fetch 전에 동기적으로 색상 복원
        return saved.id;
      }
    } catch (_) { /* ignore */ }
    return null;
  }

  /* ── 피커 UI 렌더링 ─────────────────────────────────────── */
  function renderPicker(themes, currentId) {
    const picker = document.getElementById(PICKER_ID);
    if (!picker) return;

    picker.innerHTML = '';

    themes.forEach(theme => {
      const swatch = document.createElement('button');
      swatch.className = `theme-swatch${theme.id === currentId ? ' active' : ''}`;
      swatch.dataset.themeId   = theme.id;
      swatch.dataset.themeName = theme.nameKo;
      swatch.setAttribute('aria-label', `${theme.nameKo} 테마`);
      swatch.setAttribute('title', theme.desc);
      swatch.type = 'button';

      /* 2×2 체커보드 패턴 */
      swatch.innerHTML = `
        <div class="theme-swatch__board">
          <div class="theme-swatch__cell" style="background:${theme.light}"></div>
          <div class="theme-swatch__cell" style="background:${theme.dark}"></div>
          <div class="theme-swatch__cell" style="background:${theme.dark}"></div>
          <div class="theme-swatch__cell" style="background:${theme.light}"></div>
        </div>
        <div class="theme-swatch__check">✓</div>
      `;

      swatch.addEventListener('click', () => selectTheme(theme));
      picker.appendChild(swatch);
    });

    updateUI(currentId, themes);
  }

  /* ── 테마 선택 핸들러 ───────────────────────────────────── */
  function selectTheme(theme) {
    applyTheme(theme);
    saveTheme(theme);
    updateUI(theme.id, allThemes);

    /* toast가 있으면 알림 */
    if (window.toast) {
      window.toast(`🎨 ${theme.nameKo} 테마 적용됨`, 'info');
    }
  }

  /* ── 피커 UI 상태 갱신 ──────────────────────────────────── */
  function updateUI(currentId, themes) {
    /* 스워치 active 토글 */
    document.querySelectorAll('.theme-swatch').forEach(el => {
      el.classList.toggle('active', el.dataset.themeId === currentId);
    });

    const theme = themes.find(t => t.id === currentId);
    if (!theme) return;

    /* 활성 테마 이름 */
    const nameEl = document.getElementById(ACTIVE_NAME_ID);
    if (nameEl) nameEl.textContent = theme.nameKo;

    /* 설명 */
    const descEl = document.getElementById(DESC_ID);
    if (descEl) descEl.textContent = theme.desc;
  }

  /* ── 초기화 ─────────────────────────────────────────────── */
  async function init() {
    /* 1. localStorage에서 즉시 복원 (flash 방지) */
    const savedId = restoreSaved();

    /* 2. 피커가 있는 페이지가 아니면 중단 (CSS 변수만 적용된 상태로 OK) */
    const picker = document.getElementById(PICKER_ID);
    if (!picker) return;

    /* 3. JSON 로드 */
    try {
      const res = await fetch(CONFIG_PATH);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      allThemes = data.themes || [];
    } catch (e) {
      console.warn('[BoardThemes] Failed to load themes:', e.message);
      return;
    }

    /* 4. 저장된 테마 없으면 기본값 */
    activeId = savedId || allThemes[0]?.id || 'classic';

    /* 5. 풀 테마 데이터로 재적용 (저장된 값보다 최신 JSON 우선) */
    const theme = allThemes.find(t => t.id === activeId) || allThemes[0];
    if (theme) { applyTheme(theme); saveTheme(theme); }

    /* 6. 피커 렌더 */
    renderPicker(allThemes, activeId);

    /* 7. 준비 이벤트 발행 */
    document.dispatchEvent(new CustomEvent('themes:ready', {
      detail: { themes: allThemes, active: theme }
    }));
  }

  /* ── 공개 API ───────────────────────────────────────────── */
  window.BoardThemes = {
    apply:   (id) => {
      const t = allThemes.find(th => th.id === id);
      if (t) { selectTheme(t); }
    },
    current: () => allThemes.find(t => t.id === activeId) || null,
    list:    () => [...allThemes],
  };

  /* ── 실행 ───────────────────────────────────────────────── */
  /* flash 방지를 위해 DOMContentLoaded 이전에 저장값 복원 */
  restoreSaved();

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
