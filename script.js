/* ══════════════════════════════════════════════════════
   OCTOBER 15 — A STORY FOR MEX  ·  vanilla JS, no dependencies
   ══════════════════════════════════════════════════════
   EASY EDIT ZONE — change captions and photo lists here.
   ══════════════════════════════════════════════════════ */

// Video captions (the files live in assets/videos/ — see README)
const VIDEOS = [
  { base:'01-joyful',    num:'01', title:'The Joyful Mex',
    cap:'I love this version of you. The one that forgets everything else and simply enjoys the moment. Never lose that beautiful energy.' },
  { base:'02-ambitious', num:'02', title:'The Ambitious Mex',
    cap:'A man with things to do, dreams to chase and a future to build. Even in the middle of a meeting, we somehow find a little space for our conversations.' },
  { base:'03-smile',     num:'03', title:'That Smile',
    cap:'Your smile has a way of making everything feel lighter. And your voice… I don’t think you understand what it does to me.' },
  { base:'04-real',      num:'04', title:'The Real Mex', optional:true,
    cap:'You said you were shaggy, but all I could see was you. I wish you could see yourself through my eyes. You don’t have to be at your best to be appreciated.' },
  // Optional bonus video — appears only if assets/videos/05-dance.mp4 exists. Edit this caption!
  { base:'05-dance',     num:'+',  title:'Us, Trying to Dance', optional:true,
    cap:'We tried to dance. I’m not sure it counts as dancing, but I wouldn’t trade this one for anything.' }
];

// Optional "moment from that day" video shown inside Chapter I (assets/videos/00-day.mp4)
const DAY = { base:'00-day', num:'', title:'The Day',
  cap:'October 15. An ordinary day, until it wasn’t.' };

// Photographs: file names WITHOUT extension (jpg, jpeg, png or webp all work), in assets/photos/
// Slots with no file are simply skipped. Add or remove lines freely.
const PHOTOS = [
  { base:'mex-01', cap:'Plate I' },
  { base:'mex-02', cap:'Plate II' },
  { base:'mex-03', cap:'Plate III' },
  { base:'mex-04', cap:'Plate IV' },
  { base:'mex-05', cap:'Plate V' },
  { base:'mex-06', cap:'Plate VI' },
  { base:'mex-07', cap:'Plate VII' },
  { base:'mex-08', cap:'Plate VIII' },
  { base:'tiffany-01', cap:'Tiffany' },
  { base:'tiffany-02', cap:'Tiffany' }
];
const HERO_CANDIDATES = ['mex-hero','mex-01'];   // full-width photo in Chapter IV

/* ════════════════════ helpers ════════════════════ */
const $  = (s, r=document) => r.querySelector(s);
const $$ = (s, r=document) => [...r.querySelectorAll(s)];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, reduceMotion ? Math.min(ms, 50) : ms));
const buzz = p => { try { navigator.vibrate && navigator.vibrate(p); } catch(e){} };
const store = {
  get(k){ try { return localStorage.getItem(k); } catch(e){ return null; } },
  set(k,v){ try { localStorage.setItem(k,v); return true; } catch(e){ return false; } },
  del(k){ try { localStorage.removeItem(k); } catch(e){} }
};

/* ── media discovery: try several file extensions in order ── */
const IMG_EXT = ['jpg','jpeg','png','webp'];
const VID_EXT = ['mp4','webm','m4v','mov'];
function findImage(base){
  return new Promise(res => {
    let i = 0;
    (function next(){
      if (i >= IMG_EXT.length) return res(null);
      const src = `assets/photos/${base}.${IMG_EXT[i++]}`;
      const im = new Image();
      im.onload = () => res(src);
      im.onerror = next;
      im.decoding = 'async';
      im.src = src;
    })();
  });
}
function findVideo(base, el){
  return new Promise(res => {
    let i = 0, timer;
    const done = v => { clearTimeout(timer); el.onloadedmetadata = el.onerror = null; res(v); };
    (function next(){
      if (i >= VID_EXT.length) return done(null);
      const src = `assets/videos/${base}.${VID_EXT[i++]}`;
      el.onloadedmetadata = () => done(src);
      el.onerror = next;
      clearTimeout(timer);
      timer = setTimeout(next, 9000);
      el.src = src + '#t=0.6';
      el.load();
    })();
  });
}

/* ── split text into words for cinematic reveals ── */
function splitWords(root){
  let n = 0;
  (function walk(node){
    [...node.childNodes].forEach(c => {
      if (c.nodeType === 3){
        const frag = document.createDocumentFragment();
        c.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.append(' ');
          else { const s = document.createElement('span'); s.className='w'; s.style.setProperty('--i', n++); s.textContent = part; frag.append(s); }
        });
        c.replaceWith(frag);
      } else if (c.nodeType === 1) walk(c);
    });
  })(root);
}

/* ── modal manager (focus + scroll lock + Escape) ── */
let lastFocus = null, openModal = null;
function showModal(el){
  lastFocus = document.activeElement;
  el.hidden = false;
  document.body.classList.add('modal-open');
  requestAnimationFrame(() => el.classList.add('show'));
  openModal = el;
  const f = $('[data-close], button', el); f && f.focus({preventScroll:true});
}
function hideModal(el){
  el.classList.remove('show');
  document.body.classList.remove('modal-open');
  setTimeout(() => { el.hidden = true; }, reduceMotion ? 0 : 450);
  if (openModal === el) openModal = null;
  lastFocus && lastFocus.focus && lastFocus.focus({preventScroll:true});
  el.dispatchEvent(new CustomEvent('closed'));
}
$$('.modal').forEach(m => m.addEventListener('click', e => { if (e.target.closest('[data-close]')) hideModal(m); }));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && openModal) hideModal(openModal);
  if (openModal && e.key === 'Tab'){ // simple focus trap
    const f = $$('button:not([disabled]), video[controls]', openModal).filter(x => x.offsetParent !== null);
    if (!f.length) return;
    const first = f[0], last = f[f.length-1];
    if (e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  }
});
function onSwipe(el, left, right){
  let x0 = null, y0 = null;
  el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, {passive:true});
  el.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)*1.5) (dx < 0 ? left : right)();
    x0 = null;
  }, {passive:true});
}

/* ════════════════════ OPENING: ENVELOPE ════════════════════ */
const gate = $('#gate'), envelope = $('#envelope'), envWrap = $('#envWrap'), gateCard = $('#gateCard');
envelope.addEventListener('click', async () => {
  if (envelope.classList.contains('open')) return;
  envelope.classList.add('open');
  $('#envHint').style.visibility = 'hidden';
  buzz(20);
  await wait(1900);
  envWrap.classList.add('away');
  await wait(700);
  envWrap.hidden = true;
  gateCard.hidden = false;
  gateCard.classList.add('show');
  $('#enterBtn').focus({preventScroll:true});
});

$('#enterBtn').addEventListener('click', async () => {
  const curtain = $('#curtain');
  curtain.classList.add('up');
  await wait(950);
  gate.classList.add('gone');
  $('#main').hidden = false;
  $('#progress').hidden = false;
  document.body.classList.remove('is-locked');
  window.scrollTo(0,0);
  initSite();
  curtain.classList.remove('up'); curtain.classList.add('down');
  $('#progress').classList.add('show');
  film.show(0);
  await wait(1100);
  curtain.classList.remove('down');
  gate.hidden = true;
});

/* ════════════════════ CHAPTER I: TAP-THROUGH FILM ════════════════════ */
const film = (() => {
  const root = $('#film'), scenes = $$('.scene', root), next = $('#filmNext'), back = $('#filmBack'),
        count = $('#filmCount'), tap = $('#filmTap');
  let i = 0, split = false, started = false;
  function ensureSplit(){ if (split) return; $$('.line', root).forEach(splitWords); split = true; }
  const live = () => scenes.filter(s => !s.dataset.skip);
  function step(from, dir){ let k = from + dir; while (scenes[k] && scenes[k].dataset.skip) k += dir; return scenes[k] ? k : from; }
  function show(n){
    ensureSplit();
    i = Math.max(0, Math.min(scenes.length-1, n));
    scenes.forEach((s, k) => { s.classList.toggle('is-active', k === i); s.setAttribute('aria-hidden', k !== i); });
    root.dataset.tone = scenes[i].dataset.tone || 'low';
    next.textContent = scenes[i].dataset.cta || 'Continue';
    back.disabled = i === 0;
    count.textContent = `${live().indexOf(scenes[i])+1} / ${live().length}`;
    tap.style.opacity = i === 0 || i === scenes.length-1 ? 0 : .55;
    if (i > 0) started = true;
  }
  function advance(){
    if (i === scenes.length-1) return $('#ch2').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth'});
    show(step(i, 1));
  }
  root.addEventListener('click', e => { if (e.target.closest('button')) return; advance(); });
  next.addEventListener('click', advance);
  back.addEventListener('click', () => show(step(i, -1)));
  root.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'Enter'){ if (e.target === root){ e.preventDefault(); advance(); } }
    if (e.key === 'ArrowLeft') show(step(i, -1));
  });
  onSwipe(root, advance, () => show(step(i, -1)));
  return { show, refresh: () => show(i) };
})();

/* ════════════════════ SITE INIT (after entering) ════════════════════ */
let siteReady = false;
function initSite(){
  if (siteReady) return; siteReady = true;
  initReveal(); initProgress(); initVideos(); initDay(); initPhone(); initAdore(); initStar();
  initHero(); initGallery(); initLetter(); initAudio(); initFinal();
}

/* reveal on scroll */
function initReveal(){
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.15, rootMargin:'0px 0px -6% 0px'});
  $$('.reveal').forEach((el, k) => { el.style.transitionDelay = (el.classList.contains('vcard') || el.classList.contains('adore')) ? `${(k%4)*.12}s` : ''; io.observe(el); });
}

/* progress indicator */
function initProgress(){
  const links = $$('.progress__dots a'), label = $('#progressLabel'), fill = $('#progressFill');
  const secs = links.map(a => $(a.getAttribute('href')));
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    const k = secs.indexOf(e.target);
    links.forEach((a, n) => { a.classList.toggle('on', n === k); a.classList.toggle('done', n < k); a.removeAttribute('aria-current'); });
    links[k].setAttribute('aria-current','step');
    label.textContent = links[k].dataset.label;
  }), {rootMargin:'-45% 0px -50% 0px'});
  secs.forEach(s => io.observe(s));
  let tick = false;
  addEventListener('scroll', () => {
    if (tick) return; tick = true;
    requestAnimationFrame(() => {
      const h = document.documentElement.scrollHeight - innerHeight;
      fill.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%'; tick = false;
    });
  }, {passive:true});
  links.forEach(a => a.addEventListener('click', e => {
    e.preventDefault(); $(a.getAttribute('href')).scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth'});
  }));
}

/* ════════════════════ CHAPTER II: VIDEOS ════════════════════ */
let openItemFn = null;
const vstate = {};    // base -> resolved src | null
function initVideos(){
  const cards = $$('.vcard');
  cards.forEach(card => {
    const base = card.dataset.base, vid = $('.vcard__vid', card);
    const poster = card.dataset.poster;
    if (poster){ const t = new Image(); t.onload = () => { vid.poster = poster; card.style.setProperty('--poster', `url(${poster})`); card.classList.add('has-poster'); }; t.src = poster; }
    findVideo(base, vid).then(src => {
      vstate[base] = src;
      if (src){ card.classList.remove('is-missing'); card.hidden = false; }
      else if (card.hasAttribute('data-optional')) card.hidden = true;
      else card.classList.add('is-missing');
    });
    $('.vcard__btn', card).addEventListener('click', () => openViewer(+card.dataset.i, card));
  });

  const viewer = $('#viewer'), v = $('#vVideo'), frame = $('#vFrame'), play = $('#vPlay');
  let cur = 0, custom = null;
  const list = () => custom || VIDEOS.filter(x => !x.optional || vstate[x.base]);
  function load(n){
    const L = list(); cur = (n + L.length) % L.length;
    const item = L[cur], src = vstate[item.base];
    $('#vNum').textContent = item.num === '+' ? 'Bonus' : item.num === '' ? 'October 15' : 'No. ' + item.num;
    $('#vTitle').textContent = item.title;
    $('#vCap').textContent = item.cap;
    $('#vCount').textContent = `${cur+1} / ${L.length}`;
    v.pause(); frame.classList.remove('playing');
    const miss = !src;
    frame.classList.toggle('is-missing', miss);
    $('#vMissing').hidden = !miss;
    $('#vMissingPath').textContent = `assets/videos/${item.base}.mp4`;
    v.hidden = miss;
    if (!miss){
      v.removeAttribute('poster');
      const p = item.base === DAY.base ? 'assets/posters/00-day.jpg' : $(`.vcard[data-base="${item.base}"]`)?.dataset.poster;
      if (p){ const t = new Image(); t.onload = () => v.poster = p; t.src = p; }
      v.src = src; v.load();
    } else { v.removeAttribute('src'); v.load(); }
    $('.viewer__nav', viewer).hidden = L.length < 2;
  }
  function openViewer(i, card){
    custom = null;
    const item = VIDEOS[i]; const L = list();
    load(L.indexOf(item));
    showModal(viewer);
  }
  openItemFn = item => { custom = [item]; load(0); showModal(viewer); };
  play.addEventListener('click', () => v.play().catch(()=>{}));
  v.addEventListener('play',  () => { frame.classList.add('playing'); const la = $('#letterAudio'); if (la && !la.paused) la.pause(); });
  v.addEventListener('pause', () => { if (!v.ended) frame.classList.remove('playing'); });
  v.addEventListener('ended', () => frame.classList.remove('playing'));
  $('#vPrev').addEventListener('click', () => load(cur-1));
  $('#vNext').addEventListener('click', () => load(cur+1));
  onSwipe(viewer, () => load(cur+1), () => load(cur-1));
  viewer.addEventListener('closed', () => { custom = null; v.pause(); v.removeAttribute('src'); v.load(); });
  document.addEventListener('keydown', e => {
    if (openModal !== viewer) return;
    if (e.key === 'ArrowRight') load(cur+1);
    if (e.key === 'ArrowLeft') load(cur-1);
  });
}

/* optional scene in Chapter I: a moment from the day */
function initDay(){
  const scene = $('#dayScene'), vid = $('#dayVid');
  findVideo(DAY.base, vid).then(src => {
    if (!src) return;                       // no file → scene is skipped
    vstate[DAY.base] = src;
    const t = new Image(); t.onload = () => { $('#dayCard').style.setProperty('--poster', 'url(assets/posters/00-day.jpg)'); $('#dayCard').classList.add('has-poster'); }; t.src = 'assets/posters/00-day.jpg';
    scene.removeAttribute('data-skip'); film.refresh();
  });
  $('#dayCard').addEventListener('click', () => openItemFn && openItemFn(DAY));
}

/* ════════════════════ CHAPTER III: THE FRIDAY NOTIFICATION ════════════════════ */
function initPhone(){
  const phone = $('#phone'), screen = $('#phoneScreen'), notif = $('#notif'), hint = $('#phoneHint'), text = $('#fridayText');
  let stage = 0;
  screen.addEventListener('click', async () => {
    if (stage) return; stage = 1;
    phone.dataset.state = 'lock';
    screen.setAttribute('aria-label', 'Phone screen');
    hint.textContent = 'Friday evening…';
    await wait(2200);
    notif.hidden = false;
    phone.dataset.state = 'ping';
    buzz([120, 80, 120]);
    hint.textContent = 'Something just arrived. Tap it.';
    notif.focus({preventScroll:true});
    stage = 2;
  });
  notif.addEventListener('click', async () => {
    if (stage !== 2) return; stage = 3;
    phone.dataset.state = 'open';
    hint.textContent = '';
    await wait(1600);
    text.classList.add('go');
    text.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'center'});
  });
}

/* ════════════════════ HIDDEN GOLD STAR ════════════════════ */
function initStar(){
  const star = $('#star'), modal = $('#starModal');
  star.addEventListener('click', () => { star.classList.add('found'); buzz(30); showModal(modal); });
}

/* ════════════════════ CHAPTER IV: HERO + ADORE CARDS ════════════════════ */
async function initHero(){
  const img = $('#heroImg');
  for (const b of HERO_CANDIDATES){
    const src = await findImage(b);
    if (src){ img.src = src; img.onload = () => img.classList.add('ok'); if (img.complete) img.classList.add('ok'); return; }
  }
}
function initAdore(){
  const cards = $$('.adore'), counter = $('#adoreCount'), done = $('#adoreDone');
  cards.forEach(c => c.addEventListener('click', () => {
    const on = c.getAttribute('aria-pressed') === 'true';
    c.setAttribute('aria-pressed', !on);
    if (!on) buzz(15);
    c.dataset.seen = '1';
    const seen = cards.filter(x => x.dataset.seen).length;
    counter.textContent = `${seen} of 4 opened`;
    if (seen === 4){ done.textContent = 'That’s all four. And only the short list.'; done.classList.add('show'); }
  }));
}

/* ════════════════════ INTERLUDE: SCRAPBOOK + LIGHTBOX ════════════════════ */
async function initGallery(){
  const wrap = $('#scrap'), found = [];
  const results = await Promise.all(PHOTOS.map(async p => ({...p, src: await findImage(p.base)})));
  results.filter(r => r.src).forEach((r, k) => {
    found.push(r);
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pol reveal';
    b.style.setProperty('--r', ((k%3)-1)*1.8 + (k%2 ? .6 : -.4) + 'deg');
    b.style.setProperty('--t', (k%2 ? 4 : -4) + 'deg');
    b.setAttribute('aria-label', `Open photograph: ${r.cap}`);
    b.innerHTML = `<img loading="lazy" decoding="async" alt="${r.cap}"><span></span>`;
    $('img', b).src = r.src; $('span', b).textContent = r.cap;
    b.addEventListener('click', () => open(k));
    wrap.append(b);
  });
  if (!found.length) $('#scrapEmpty').hidden = false;
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } }), {threshold:.1});
  $$('.pol', wrap).forEach(p => io.observe(p));

  const lb = $('#lightbox'), img = $('#lbImg'), cap = $('#lbCap'), cnt = $('#lbCount');
  let cur = 0;
  function set(n){
    cur = (n + found.length) % found.length;
    img.src = found[cur].src; img.alt = found[cur].cap;
    cap.textContent = found[cur].cap; cnt.textContent = `${cur+1} / ${found.length}`;
  }
  function open(n){ set(n); showModal(lb); }
  $('#lbPrev').addEventListener('click', () => set(cur-1));
  $('#lbNext').addEventListener('click', () => set(cur+1));
  onSwipe(lb, () => set(cur+1), () => set(cur-1));
  document.addEventListener('keydown', e => {
    if (openModal !== lb) return;
    if (e.key === 'ArrowRight') set(cur+1);
    if (e.key === 'ArrowLeft') set(cur-1);
  });
}

/* ════════════════════ CHAPTER V: SEALED LETTER (editable) ════════════════════ */
function initLetter(){
  const btn = $('#sealedBtn'), sealed = $('#sealed'), sheet = $('#letterSheet'), body = $('#letterBody'),
        letter = $('#letter'), KEY = 'mex-letter-v2', original = body.innerHTML;

  // restore any personalised version saved with the edit tools
  const saved = store.get(KEY); if (saved) body.innerHTML = saved;
  const number = () => $$('#letterBody > *').forEach((p, i) => p.style.setProperty('--n', i));
  number();

  btn.addEventListener('click', async () => {
    if (btn.classList.contains('open')) return;
    btn.classList.add('open'); $('#sealedHint').style.visibility = 'hidden'; buzz(25);
    await wait(1700);
    sealed.classList.add('gone');
    sheet.setAttribute('aria-hidden', 'false');
    sheet.classList.add('open');
    document.dispatchEvent(new Event('letter-open'));
    await wait(900);
    const ap = $('#audioPlayer');   // bring the audio player (if there is one) and the letter into view together
    (ap && !ap.hidden ? ap : letter).scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block:'start'});
  });
  $('#toFinal').addEventListener('click', () => $('#final').scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth'}));

  // edit tools: only shown when the address ends with ?edit (or #edit)
  if (/[?&]edit\b|#edit/.test(location.href)){
    const bar = $('#editBar'), tog = $('#editToggle'), save = $('#editSave'), msg = $('#editMsg');
    bar.hidden = false;
    const say = t => { msg.textContent = t; setTimeout(() => msg.textContent = '', 3500); };
    tog.addEventListener('click', () => {
      const on = !letter.classList.contains('editing');
      letter.classList.toggle('editing', on);
      body.contentEditable = on; save.disabled = !on;
      tog.textContent = on ? 'Stop editing' : 'Edit letter';
      if (on) body.focus();
    });
    save.addEventListener('click', () => {
      number();
      say(store.set(KEY, body.innerHTML) ? 'Saved on this device. To make it permanent, use “Copy text” and paste it into index.html.' : 'Could not save in this browser.');
    });
    $('#editReset').addEventListener('click', () => { body.innerHTML = original; store.del(KEY); number(); say('Original letter restored.'); });
    $('#editCopy').addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(body.innerText); say('Letter text copied.'); } catch(e){ say('Copy not available here.'); }
    });
  }
}

/* ════════════════════ LETTER AUDIO (user-started only, never autoplays) ════════════════════ */
// Put the audio file at assets/audio/letter.mp3 (m4a, ogg, opus, wav, aac also work).
const AUDIO_BASE = 'letter';
const AUD_EXT = ['mp3','m4a','ogg','opus','wav','aac','webm'];
async function findAudio(base){
  const http = /^https?:$/.test(location.protocol);
  for (const ext of AUD_EXT){
    const src = `assets/audio/${base}.${ext}`;
    if (http){
      try {
        const r = await fetch(src, {method:'HEAD', cache:'no-store'});
        if (r.ok && !/text\/html/.test(r.headers.get('content-type') || '')) return src;
      } catch(e){}
    } else {            // opened straight from disk: probe with an audio element
      const ok = await new Promise(res => {
        const a = new Audio(); const t = setTimeout(() => res(false), 4000);
        a.onloadedmetadata = () => { clearTimeout(t); res(true); };
        a.onerror = () => { clearTimeout(t); res(false); };
        a.preload = 'metadata'; a.src = src;
      });
      if (ok) return src;
    }
  }
  return null;
}
function initAudio(){
  const audio = $('#letterAudio'), box = $('#audioPlayer'), mini = $('#miniPlayer');
  if (!audio || !box) return;
  findAudio(AUDIO_BASE).then(src => { if (src) wire(src); });   // no file → player stays hidden, nothing else changes

  function wire(src){
    const btn = $('#apPlay'), seek = $('#apSeek'), cur = $('#apCur'), dur = $('#apDur'),
          mBtn = $('#miniPlay'), mFill = $('#miniFill'), mTime = $('#miniTime');
    let dragging = false, started = false, letterOpen = false, mainVisible = false, zone = false;
    const fmt = s => { if (!isFinite(s) || s < 0) s = 0; const m = Math.floor(s/60), r = Math.floor(s%60); return m + ':' + String(r).padStart(2,'0'); };
    audio.src = src; audio.load();
    box.hidden = false;

    function paint(){
      const d = audio.duration, t = audio.currentTime, ok = isFinite(d) && d > 0, frac = ok ? t/d : 0;
      cur.textContent = fmt(t); dur.textContent = ok ? fmt(d) : '0:00'; mTime.textContent = fmt(t);
      if (!dragging){ seek.value = Math.round(frac*1000); }
      seek.style.setProperty('--p', (seek.value/10) + '%');
      seek.setAttribute('aria-valuetext', `${fmt(t)} of ${ok ? fmt(d) : 'unknown'}`);
      mFill.style.width = (frac*100) + '%';
    }
    function state(){
      const playing = !audio.paused && !audio.ended;
      [box, mini].forEach(el => el.classList.toggle('is-playing', playing));
      const label = playing ? 'Pause the audio' : 'Play the audio';
      btn.setAttribute('aria-label', label); mBtn.setAttribute('aria-label', label);
      refreshMini();
    }
    function refreshMini(){
      const playing = !audio.paused && !audio.ended;
      mini.classList.toggle('show', started && letterOpen && !mainVisible && !audio.ended && (zone || playing));
    }
    function toggle(){
      if (audio.paused || audio.ended) audio.play().catch(() => {});
      else audio.pause();
    }
    btn.addEventListener('click', toggle);
    mBtn.addEventListener('click', toggle);
    audio.addEventListener('play', () => { started = true; state(); });
    audio.addEventListener('pause', state);
    audio.addEventListener('ended', () => { state(); paint(); });
    ['timeupdate','loadedmetadata','durationchange','seeked'].forEach(ev => audio.addEventListener(ev, paint));
    audio.addEventListener('error', () => { box.hidden = true; mini.classList.remove('show'); });

    seek.addEventListener('input', () => {
      dragging = true;
      const d = audio.duration;
      if (isFinite(d) && d > 0) audio.currentTime = seek.value/1000 * d;
      paint();
    });
    ['change','pointerup','touchend','keyup'].forEach(ev => seek.addEventListener(ev, () => { dragging = false; }));

    document.addEventListener('letter-open', () => { letterOpen = true; refreshMini(); });
    new IntersectionObserver(es => { mainVisible = es[0].isIntersecting; refreshMini(); }).observe(box);
    const zones = new Set();
    const zio = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? zones.add(e.target) : zones.delete(e.target)); zone = zones.size > 0; refreshMini(); });
    zio.observe($('#ch6')); zio.observe($('#final'));

    if ('mediaSession' in navigator){
      try { navigator.mediaSession.metadata = new MediaMetadata({ title:'A letter for Mex', artist:'Tiffany' }); } catch(e){}
    }
    paint(); state();
  }
}

/* ════════════════════ FINAL CHAPTER ════════════════════ */
function initFinal(){
  const final = $('#final'), inner = $('#finalInner'), end = $('#finalEnd'), actions = $('#finalActions'),
        lines = $$('.fl', final), stars = $('.final__stars');
  for (let i = 0; i < 26; i++){
    const s = document.createElement('i');
    s.style.left = Math.random()*100 + '%'; s.style.top = Math.random()*100 + '%';
    s.style.animationDelay = (Math.random()*5) + 's'; s.style.animationDuration = (4 + Math.random()*4) + 's';
    stars.append(s);
  }
  let running = false, token = 0;
  async function play(){
    if (running) return; running = true; const my = ++token;
    inner.classList.remove('fadeout'); end.classList.remove('show'); actions.classList.remove('show');
    lines.forEach(l => l.classList.remove('on'));
    await wait(600);
    for (const [k, l] of lines.entries()){
      if (my !== token) return;
      l.classList.add('on');
      await wait(k === 2 ? 3600 : k === 3 ? 900 : 2600);
    }
    await wait(3500);
    inner.classList.add('fadeout');      // subtle fade-out
    end.classList.add('show');
    await wait(3600);
    actions.classList.add('show');
    running = false;
  }
  new IntersectionObserver((es, o) => {
    if (es[0].isIntersecting){ play(); o.disconnect(); }
  }, {threshold:.6}).observe(final);

  $('#replayFinal').addEventListener('click', () => { running = false; play(); });
  $('#restartAll').addEventListener('click', async () => {
    const c = $('#curtain'); c.classList.add('up'); await wait(900);
    scrollTo(0,0); film.show(0); running = false; token++;
    lines.forEach(l => l.classList.remove('on')); inner.classList.remove('fadeout');
    end.classList.remove('show'); actions.classList.remove('show');
    new IntersectionObserver((es, o) => { if (es[0].isIntersecting){ play(); o.disconnect(); } }, {threshold:.6}).observe(final);
    c.classList.remove('up'); c.classList.add('down'); await wait(1000); c.classList.remove('down');
  });
}
