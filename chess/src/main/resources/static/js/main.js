/**
 * ChessKnight — Main Script
 * nav, burger, reveal, counters, timers, tabs, tilt, CTA,
 * login modal, post detail modal, compose modal
 */
(function () {
  'use strict';

  function $  (sel, ctx) { return (ctx||document).querySelector(sel); }
  function $$ (sel, ctx) { return Array.from((ctx||document).querySelectorAll(sel)); }

  /* ── NAV SCROLL ── */
  function initNav() {
    const hdr = $('#header');
    if (!hdr) return;
    const tick = () => hdr.classList.toggle('scrolled', window.scrollY > 16);
    window.addEventListener('scroll', tick, { passive:true });
    tick();
  }

  /* ── BURGER ── */
  function initBurger() {
    const btn = $('#nav-burger'), drawer = $('#nav-drawer');
    if (!btn||!drawer) return;
    let open = false;
    const toggle = () => {
      open = !open;
      drawer.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open);
      drawer.setAttribute('aria-hidden', !open);
      document.body.style.overflow = open ? 'hidden' : '';
      const [a,b,c] = $$('span',btn);
      if (open) { a.style.cssText='transform:translateY(7px) rotate(45deg)'; b.style.cssText='opacity:0'; c.style.cssText='transform:translateY(-7px) rotate(-45deg)'; }
      else { [a,b,c].forEach(s=>s.style.cssText=''); }
    };
    btn.addEventListener('click', toggle);
    $$('.nav__link', drawer).forEach(l=>l.addEventListener('click',()=>open&&toggle()));
    document.addEventListener('click', e=>{
      const hdr=$('#header');
      if (open&&hdr&&!hdr.contains(e.target)) toggle();
    });
  }

  /* ── SCROLL REVEAL ── */
  function initReveal() {
    const els = $$('.anim');
    if (!els.length) return;
    const io = new IntersectionObserver((entries)=>{
      entries.forEach((entry,i)=>{
        if (!entry.isIntersecting) return;
        const delay = entry.target.dataset.delay||(i*70);
        entry.target.style.animationDelay = delay+'ms';
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      });
    },{ threshold:0.1, rootMargin:'0px 0px -32px 0px' });
    els.forEach(el=>io.observe(el));
  }

  /* ── COUNTERS ── */
  function animCount(el) {
    const target=parseFloat(el.dataset.count), suffix=el.dataset.suffix||'', prefix=el.dataset.prefix||'';
    const isFloat=String(target).includes('.');
    const dur=1600, t0=performance.now();
    const step=now=>{
      const p=Math.min((now-t0)/dur,1), e=1-Math.pow(1-p,3);
      el.textContent=prefix+(isFloat?(target*e).toFixed(1):Math.round(target*e).toLocaleString())+suffix;
      if (p<1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  function initCounters() {
    const els=$$('[data-count]');
    if (!els.length) return;
    const io=new IntersectionObserver(entries=>{
      entries.forEach(e=>{ if(e.isIntersecting){ animCount(e.target); io.unobserve(e.target); } });
    },{ threshold:0.5 });
    els.forEach(el=>io.observe(el));
  }

  /* ── LIVE TIMERS ── */
  function initTimers() {
    $$('[data-timer]').forEach(el=>{
      let s=parseInt(el.dataset.timer,10)||0;
      setInterval(()=>{ s++; el.textContent=`${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`; },1000);
    });
  }

  /* ── TABS ── */
  function initTabs() {
    $$('[data-tab-group]').forEach(group=>{
      const id=group.dataset.tabGroup, btns=$$('.tab',group), panels=$$(`[data-tab-panel="${id}"]`);
      btns.forEach(btn=>{ btn.addEventListener('click',()=>{ const val=btn.dataset.tabVal; btns.forEach(b=>b.classList.toggle('on',b===btn)); panels.forEach(p=>{ p.style.display=p.dataset.panelVal===val?'':'none'; }); }); });
      if (btns.length) btns[0].classList.add('on');
      panels.forEach((p,i)=>{ p.style.display=i===0?'':'none'; });
    });
  }

  /* ── TILT ── */
  function initTilt() {
    $$('[data-tilt]').forEach(card=>{
      card.addEventListener('mousemove',e=>{ const r=card.getBoundingClientRect(); card.style.transform=`perspective(700px) rotateY(${((e.clientX-r.left)/r.width-.5)*7}deg) rotateX(${-((e.clientY-r.top)/r.height-.5)*7}deg) translateY(-4px)`; });
      card.addEventListener('mouseleave',()=>card.style.transform='');
    });
  }

  /* ── TOAST ── */
  window.toast = function(msg, type='info') {
    const colors={success:'var(--success)',error:'var(--danger)',info:'var(--primary)'};
    const t=document.createElement('div');
    t.style.cssText=`position:fixed;bottom:28px;right:24px;z-index:9998;background:var(--surface-3);color:var(--ink);border:1px solid ${colors[type]||'var(--line-strong)'};border-radius:var(--r-lg);padding:12px 20px;font-family:var(--font-display);font-size:13px;font-weight:600;letter-spacing:.03em;max-width:320px;line-height:1.4;box-shadow:var(--shadow-lift);animation:fadeUp .3s var(--ease) both;`;
    t.textContent=msg;
    document.body.appendChild(t);
    setTimeout(()=>{ t.style.opacity='0'; t.style.transition='opacity .3s'; setTimeout(()=>t.remove(),300); },3000);
  };

  /* ── CTA ── */
  function initCTA() {
    $$('[data-cta]').forEach(btn => {
      btn.addEventListener('click', () => {
        const cta = btn.dataset.cta;

        /* 로그인이 필요한 액션 */
        if (cta === 'play') {
          openModal('login', 'play.html');
          return;
        }
        if (cta === 'join') {
          openModal('login', null);
          return;
        }

        /* 토스트 알림 */
        const map = {
          watch:  ['📺 Loading live game...', 'info'],
          puzzle: ['🎯 Opening puzzle board...', 'info'],
          signup: ['📬 구독해주셔서 감사합니다!', 'success'],
        };
        const [msg, type] = map[cta] || ['Done!', 'info'];
        toast(msg, type);
      });
    });
  }

  /* ══════════════════════════════════════════════
     MODAL ENGINE
     ══════════════════════════════════════════════ */
  window.openModal = function(id, redirect) {
    const m = $(`#modal-${id}`);
    if (!m) return;
    /* 리다이렉트 목적지 저장 */
    window._modalRedirect = redirect || null;
    /* 로그인 모달에 컨텍스트 메시지 표시 */
    if (id === 'login') {
      const ctx = $('#modal-login-ctx');
      if (ctx) {
        ctx.textContent  = redirect === 'play.html'
          ? '온라인 대국을 시작하려면 로그인이 필요합니다.'
          : '';
        ctx.style.display = redirect ? 'block' : 'none';
      }
    }
    m.setAttribute('aria-hidden','false');
    m.classList.add('open');
    document.body.classList.add('modal-lock');
    setTimeout(()=>{ const first=m.querySelector('input,textarea,select'); if(first) first.focus(); },80);
  };
  window.closeModal = function(id) {
    const m = $(`#modal-${id}`);
    if (!m) return;
    m.setAttribute('aria-hidden','true');
    m.classList.remove('open');
    if (!$$('.modal-overlay.open').length) document.body.classList.remove('modal-lock');
  };

  function initModalClose() {
    document.addEventListener('click', e=>{
      const trigger = e.target.closest('[data-modal-close]');
      if (trigger) closeModal(trigger.dataset.modalClose);
    });
    document.addEventListener('keydown', e=>{
      if (e.key!=='Escape') return;
      $$('.modal-overlay.open').forEach(m=>closeModal(m.id.replace('modal-','')));
    });
  }

  /* ══════════════════════════════════════════════
     LOGIN MODAL
     ══════════════════════════════════════════════ */
  function initLoginModal() {
    /* Open on any element with data-modal-open="login" */
    document.addEventListener('click', e=>{
      const trigger = e.target.closest('[data-modal-open]');
      if (trigger) {
        e.preventDefault();
        openModal(trigger.dataset.modalOpen, trigger.dataset.redirect || null);
      }
    });

    /* Switch login ↔ signup */
    document.addEventListener('click', e=>{
      if (e.target.id==='switch-to-signup') {
        e.preventDefault();
        const lc=$('.modal-card--login'), sc=$('#modal-signup-card');
        if(lc&&sc){ lc.style.display='none'; sc.style.display=''; }
      }
      if (e.target.id==='switch-to-login') {
        e.preventDefault();
        const lc=$('.modal-card--login'), sc=$('#modal-signup-card');
        if(lc&&sc){ sc.style.display='none'; lc.style.display=''; }
      }
    });

    /* Password toggle */
    document.addEventListener('click', e=>{
      if (e.target.id==='pw-toggle') {
        const pw=$('#login-pw'); if(!pw) return;
        pw.type = pw.type==='password'?'text':'password';
        e.target.textContent = pw.type==='password'?'👁':'🙈';
      }
    });

    /* Login submit */
    document.addEventListener('submit', e=>{
      if (e.target.id==='login-form') {
        e.preventDefault();
        const email=$('#login-email'), pw=$('#login-pw');
        const eErr=$('#login-email-err'), pErr=$('#login-pw-err');
        eErr.textContent=''; pErr.textContent='';
        let valid=true;
        if(!email.value||!email.value.includes('@')){ eErr.textContent='Please enter a valid email.'; email.focus(); valid=false; }
        if(valid&&pw.value.length<6){ pErr.textContent='Password must be at least 6 characters.'; pw.focus(); valid=false; }
        if(!valid) return;
        const btn=$('#login-submit'); btn.textContent='Signing in...'; btn.disabled=true;
        setTimeout(()=>{
          closeModal('login');
          const redirect = window._modalRedirect;
          window._modalRedirect = null;
          if (redirect) {
            toast('✅ 로그인 성공! 게임 페이지로 이동합니다...','success');
            setTimeout(()=>{ window.location.href = redirect; }, 800);
          } else {
            toast('✅ Signed in successfully!','success');
          }
          btn.textContent='Sign In to ChessKnight'; btn.disabled=false; email.value=''; pw.value='';
        },1200);
      }
      if (e.target.id==='signup-form') {
        e.preventDefault();
        const btn=e.target.querySelector('[type="submit"]'); btn.textContent='Creating account...'; btn.disabled=true;
        setTimeout(()=>{ closeModal('login'); toast('🎉 Welcome to ChessKnight!','success'); btn.textContent='Create Free Account'; btn.disabled=false; },1400);
      }
    });
  }

  /* ══════════════════════════════════════════════
     POST DATA
     ══════════════════════════════════════════════ */
  const POSTS = [
    { id:'p1', authorInit:'K', authorStyle:'background:linear-gradient(135deg,var(--primary),var(--primary-hover));color:#fff;', author:'KingFisher_88', badge:'GM', badgeClass:'badge-gold', category:'Strategy', catClass:'badge-blue', time:'2h ago',
      title:"The Sicilian Najdorf: Why it's still Black's best weapon in 2026",
      body:["After analyzing 50,000+ grandmaster games from the past year, the Najdorf remains statistically the most successful defense against 1.e4. The win rate for Black stands at 41.2% compared to 37.8% for other Sicilian variations.","The key insight is in the middlegame pawn structures. White players consistently underestimate Black's counterplay on the queenside after ...a5. The Fischer-Sozin attack (6.Bc4) has seen a revival, but 6...e6 7.Bb3 b5 continues to hold.","My recommendation: study the Adams Attack (6.Be2 e5 7.Nb3) as White. As Black, prioritize the English Attack (6.Be3 e5 7.Nb3 Be6 8.f3) — it will appear in 60%+ of your Najdorf games at club level.","The Poisoned Pawn variation (6.Bg5 e6 7.f4 Qb6) remains objectively risky but is a powerful psychological weapon at blitz."],
      replies:84, views:'2.1K', likes:347,
      comments:[{init:'R',name:'RookMaster',time:'1h ago',text:"Great analysis! I'd add the 6.Rg1 Spassky variation is also underrated — forces Black to be very precise."},{init:'P',name:'PawnStorm99',time:'45m ago',text:"Exactly why I switched from the Dragon. The counterplay is so much richer."},{init:'B',name:'BishopRunner',time:'30m ago',text:"Any thoughts on the 6.h3 variation? Been struggling against it."}]},
    { id:'p2', authorInit:'R', authorStyle:'background:linear-gradient(135deg,var(--gold),var(--gold-light));color:#000;font-weight:900;', author:'RookMaster', category:'Analysis', catClass:'badge-blue', time:'5h ago',
      title:"Breaking down Magnus's immortal game vs Kasparov — move by move with engine notes",
      body:["This game was a masterclass in pawn structure manipulation. Starting from move 14, every decision was calculated several moves deep. Stockfish evaluates the key sacrifice at +0.8 — modest but the long-term compensation is enormous.","Move 22. Rxd4!! was the first shocking moment. Black's piece coordination is permanently disrupted. The critical moment came on move 31 where 31...Rb8 was the only move to maintain equality.","What makes this game immortal is not the tactics — it's the strategic patience. Magnus spent 12 moves improving his pieces incrementally before launching the decisive combination."],
      replies:156, views:'8.4K', likes:921,
      comments:[{init:'K',name:'KingFisher_88',time:'4h ago',text:"The Rxd4 moment is insane. I never would have found that OTB."},{init:'Q',name:'QueenGambit',time:'3h ago',text:"Could you do the same for game 6 of the 1972 World Championship? Similar themes."}]},
    { id:'p3', authorInit:'P', authorStyle:'background:var(--surface-4);', author:'PawnStorm99', category:'Journey', catClass:'badge-dim', time:'1d ago',
      title:'I went from 900 to 1500 ELO in 6 months — complete study plan inside',
      body:["Six months ago I was stuck at 900 ELO. I committed to a structured study plan and the results were dramatic. Here's the complete playbook.","Month 1-2: Tactics only. 10 puzzles every morning. No openings, no endgames. Rating went 900 → 1050.","Month 3: Basic endgames — king & pawn, basic rook endings. Silman's Complete Endgame Course chapters 1-4. Another +100 ELO.","Month 4-5: One opening per color. London System as White, Caro-Kann as Black. +200 ELO.","Month 6: Game analysis. 20 minutes with the engine after every loss to find the pattern. Final +150 ELO push to 1500.","Key insight: Most club players don't lose because of openings — they lose because of tactical blunders. Fix tactics first."],
      replies:203, views:'42K', likes:3200,
      comments:[{init:'K',name:'KingFisher_88',time:'22h ago',text:"This is exactly what I wish someone told me 3 years ago."},{init:'N',name:'NightOwl_Chess',time:'20h ago',text:"The tactics-first advice is gold. So many beginners obsess over openings."},{init:'B',name:'BishopRunner',time:'18h ago',text:"What puzzle site did you use for the daily tactics?"}]},
    { id:'p4', authorInit:'Q', authorStyle:'background:var(--surface-4);', author:'QueenGambit', category:'Tournament', catClass:'badge-gold', time:'2d ago',
      title:'Royal Crown Championship Round 4 Recap — three top-10 seeds eliminated',
      body:["Round 4 delivered shocking results. Three top-10 seeds eliminated and two wildcards are now in the semi-finals.","Biggest upset: #3 seed Hikaru N. lost to wildcard 'ChessPhantom' in 42 moves via a prepared novelty on move 17 in the Petroff.","Current standings: Magnus C. (4/4) leads. ChessPhantom (3.5/4) and NightOwl (3/4) are the surprise stories.","Semi-finals start Saturday. I'll be live-blogging the Magnus vs ChessPhantom match."],
      replies:67, views:'5.7K', likes:512,
      comments:[{init:'R',name:'RookMaster',time:'1d ago',text:"ChessPhantom has been preparing that Petroff novelty for months apparently."},{init:'K',name:'KingFisher_88',time:'23h ago',text:"This tournament has been absolutely wild. Watching every game."}]},
    { id:'p5', authorInit:'B', authorStyle:'background:var(--surface-4);', author:'BishopRunner', category:'Help', catClass:'badge-dim', time:'3d ago',
      title:'How do I handle the Caro-Kann as White? Struggling against defensive players',
      body:["I've been facing the Caro-Kann a lot and always end up in a passive position. The classical variation gives me nothing.","After 1.e4 c6 2.d4 d5 3.Nc3 dxe4 4.Nxe4 Bf5, I feel like I'm always fighting for equality. Tried 5.Ng3 Bg6 6.h4 h6 7.Nf3 — feels dry. Advance variation 3.e5 — Black plays 3...Bf5 and same story.","Looking for real imbalances early. Any ideas?"],
      replies:44, views:'1.3K', likes:89,
      comments:[{init:'K',name:'KingFisher_88',time:'2d ago',text:"Try the Fantasy Variation: 1.e4 c6 2.d4 d5 3.f3!? — very imbalanced."},{init:'R',name:'RookMaster',time:'2d ago',text:"The Tal Variation (4.Ng5) is very aggressive and underused at club level."},{init:'N',name:'NightOwl_Chess',time:'1d ago',text:"Two Knights vs Caro-Kann (2.Nc3 3.Nf3) gives very rich positions."}]},
    { id:'p6', authorInit:'N', authorStyle:'background:var(--surface-4);', author:'NightOwl_Chess', category:'Opening', catClass:'badge-blue', time:'4d ago',
      title:"King's Indian Deep Dive: The Mar del Plata variation explained",
      body:["The Mar del Plata is one of the most exciting and double-edged lines in the King's Indian. Black attacks kingside, White counters queenside — a pure race.","After 1.d4 Nf6 2.c4 g6 3.Nc3 Bg7 4.e4 d6 5.Nf3 0-0 6.Be2 e5 7.0-0 Nc6 8.d5 Ne7 9.Ne1 Nd7 10.f3 f5, the position defines the variation.","Black's plan: ...f4, ...g5, ...g4, knight maneuver to g3. White's plan: b4-b5, c5 queenside storm. Whoever executes faster wins.","Key games to study: Fischer vs Spassky 1992 game 11, Bronstein vs Geller 1961."],
      replies:91, views:'3.8K', likes:654,
      comments:[{init:'K',name:'KingFisher_88',time:'3d ago',text:"Fischer vs Spassky 1992 game 11 is the perfect introduction. Absolute fireworks."},{init:'P',name:'PawnStorm99',time:'3d ago',text:"This writeup makes me want to try the KID! I've been avoiding it because of the complexity."}]}
  ];

  /* ── Build post detail HTML ── */
  function buildDetail(post) {
    const badge = post.badge ? `<span class="badge ${post.badgeClass}" style="font-size:9px;">${post.badge}</span>` : '';
    const bodyHTML = post.body.map(p=>`<p>${p}</p>`).join('');
    const commHTML = post.comments.map(c=>`
      <div class="comment">
        <div class="avatar avatar-sm" style="${c.init==='K'?'background:linear-gradient(135deg,var(--primary),var(--primary-hover));color:#fff;font-weight:900;':'background:var(--surface-3);'}">${c.init}</div>
        <div class="comment__body">
          <span class="comment__author">${c.name}<span class="comment__time">${c.time}</span></span>
          <p class="comment__text">${c.text}</p>
        </div>
      </div>`).join('');
    return `
      <div class="post-detail__head">
        <div class="post-detail__meta">
          <div class="avatar avatar-sm" style="${post.authorStyle}">${post.authorInit}</div>
          <span style="font-family:var(--font-display);font-size:var(--t-sm);font-weight:600;color:var(--ink-muted);">${post.author}</span>
          ${badge}<span class="badge ${post.catClass}" style="font-size:9px;">${post.category}</span>
          <span style="font-family:var(--font-mono);font-size:11px;color:var(--ink-faint);margin-left:auto;">${post.time}</span>
        </div>
        <h2 class="post-detail__title">${post.title}</h2>
      </div>
      <div class="post-detail__body">${bodyHTML}</div>
      <div class="post-detail__comments">
        <p class="comments-title">💬 ${post.comments.length} Comments</p>
        ${commHTML}
        <div class="comment-reply">
          <div class="avatar avatar-sm" style="background:var(--primary-dim);color:var(--primary-hover);">♟</div>
          <input class="input" placeholder="Add a comment..." id="reply-input"/>
          <button class="btn btn-primary btn-sm" id="reply-btn">Post</button>
        </div>
      </div>`;
  }

  /* ── Post click → detail modal ── */
  function initPostInteractions() {
    document.addEventListener('click', e=>{
      const card = e.target.closest('.post-card[data-post-id]');
      if (!card || e.target.closest('button, a')) return;
      const post = POSTS.find(p=>p.id===card.dataset.postId);
      if (!post) return;
      const cont = $('#modal-post-content');
      if (!cont) return;
      cont.innerHTML = buildDetail(post);
      openModal('post');
      /* Attach reply handler */
      const replyBtn = $('#reply-btn');
      const replyInput = $('#reply-input');
      if (replyBtn && replyInput) {
        replyBtn.addEventListener('click', ()=>{
          if (replyInput.value.trim()) { toast('Comment posted!','success'); replyInput.value=''; }
        });
        replyInput.addEventListener('keydown', e=>{ if(e.key==='Enter'&&replyInput.value.trim()){ toast('Comment posted!','success'); replyInput.value=''; } });
      }
    });
  }

  /* ── Compose modal ── */
  function initCompose() {
    document.addEventListener('click', e=>{
      if (e.target.closest('[data-compose]')) openModal('compose');
    });
    document.addEventListener('input', e=>{
      if (e.target.id==='post-body') { const c=$('#compose-chars'); if(c) c.textContent=e.target.value.length; }
    });
    document.addEventListener('submit', e=>{
      if (e.target.id==='compose-form') {
        e.preventDefault();
        const title=$('#post-title'), cat=$('#post-category'), body=$('#post-body');
        if (!title.value.trim()) { toast('Please add a title.','error'); title.focus(); return; }
        if (!cat.value) { toast('Please select a category.','error'); cat.focus(); return; }
        if (!body.value.trim()) { toast('Please write something.','error'); body.focus(); return; }
        const btn=$('#compose-submit'); btn.textContent='Publishing...'; btn.disabled=true;
        setTimeout(()=>{ closeModal('compose'); toast('🎉 Post published!','success'); btn.textContent='Publish Post'; btn.disabled=false; title.value=''; cat.value=''; body.value=''; const c=$('#compose-chars'); if(c) c.textContent='0'; },1000);
      }
    });
  }

  window.insertMarkdown = function(before,after) {
    const ta=$('#post-body'); if(!ta) return;
    const s=ta.selectionStart, e=ta.selectionEnd, sel=ta.value.substring(s,e);
    ta.value=ta.value.substring(0,s)+before+sel+after+ta.value.substring(e);
    ta.selectionStart=s+before.length; ta.selectionEnd=s+before.length+sel.length;
    ta.focus(); ta.dispatchEvent(new Event('input'));
  };

  /* ── Category tabs ── */
  function initCatTabs() {
    $$('.cat-tab').forEach(tab=>{ tab.addEventListener('click',()=>{ $$('.cat-tab').forEach(t=>t.classList.remove('active')); tab.classList.add('active'); }); });
  }

  /* ══ INIT ══ */
  function init() {
    initNav(); initBurger(); initReveal(); initCounters();
    initTimers(); initTabs(); initTilt(); initCTA();
    initModalClose(); initLoginModal();
    initPostInteractions(); initCompose(); initCatTabs();
  }

  
  
  /* DOMContentLoaded 기반 초기화 (loader.js 불필요) */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
