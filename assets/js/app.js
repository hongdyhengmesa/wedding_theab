/* ===== DEFAULTS (PHP version overrides these from config.php) ===== */
const CFG = window.WEDDING_CONFIG || {};
const WEDDING = new Date(CFG.date || '2027-05-18T17:00:00+07:00'); // date & time
const PHOTOS = CFG.photos || ['assets/images/1.jpg','assets/images/2.jpg','assets/images/3.jpg','assets/images/4.jpg','assets/images/5.jpg','assets/images/6.jpg','assets/images/9.jpg'];
/* ===================== */
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const kh = n => String(n).replace(/\d/g, d => '០១២៣៤៥៦៧៨៩'[d]);
const pad = n => String(n).padStart(2,'0');

/* language */
function setLang(l){
  document.body.classList.remove('kh','en');
  document.body.classList.add(l);
  document.documentElement.lang = l === 'kh' ? 'km' : 'en';
  try { localStorage.setItem('lang', l); } catch (e) {}
  $$('.lang button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.l === l)));
  buildCal();
  tick();
}
$$('.lang button').forEach(b => b.onclick = () => setLang(b.dataset.l));

/* cover */
const openBtn = document.querySelector('#openBtn');
const cover = document.querySelector('#cover');
const videoModal = document.querySelector('#videoModal');
const myVideo = document.querySelector('#myVideo');
const viewLetterBtn = document.querySelector('#viewLetterBtn');
const soundBtn = document.querySelector('#soundBtn');

const guestName = new URLSearchParams(location.search).get('guest')?.trim();
if (guestName) $('#guestName').textContent = guestName;

const petals = $('.gold-petals');
for (let i = 0; i < 18; i++) {
  const petal = document.createElement('i');
  petal.style.left = (i * 37 % 100) + '%';
  petal.style.animationDuration = (10 + i % 7) + 's';
  petal.style.animationDelay = -(i * 2.73) + 's';
  petal.style.scale = 0.55 + (i % 6) * 0.1;
  petals.append(petal);
}

// Disable scrolling at the start
document.body.style.overflow = 'hidden';
const invitation = $$('.app, #quicknav, #top');
invitation.forEach(el => el.inert = true);

// A single audio player keeps its position across the cover, video and letter.
const soundtrack = $('#soundtrack');
soundtrack.volume = 0.55;
let soundChoiceMade = false;

function updateSoundUI(){
  soundBtn.classList.toggle('is-muted', soundtrack.paused);
  soundBtn.setAttribute('aria-pressed', String(!soundtrack.paused));
}

function startSound(){
  soundtrack.play().catch(updateSoundUI);
}

soundtrack.addEventListener('play', updateSoundUI);
soundtrack.addEventListener('pause', updateSoundUI);
soundBtn.onclick = () => {
  soundChoiceMade = true;
  if (soundtrack.paused) startSound();
  else soundtrack.pause();
};

// If audible autoplay is blocked, retry during a gesture on the cover.
function startCoverMusic(){
  if (!soundChoiceMade && soundtrack.paused) startSound();
}
cover.addEventListener('pointerup', startCoverMusic);
cover.addEventListener('click', startCoverMusic, {capture:true});
cover.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') startCoverMusic();
});
startCoverMusic();

// Respect a visitor's reduced-motion preference for the cover reveal.
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Click "បើកសំបត្រ" on the cover
openBtn.onclick = () => {
  if (cover.classList.contains('opening')) return;

  cover.classList.add('opening');
  cover.inert = true;
  viewLetterBtn.classList.add('show');
  videoModal.style.display = 'block';
  myVideo.currentTime = 0;
  // Keep the letter accessible even if the browser cannot play the intro.
  myVideo.play().catch(() => viewLetterBtn.focus({preventScroll:true}));

  setTimeout(() => {
    cover.style.display = 'none';
    if (videoModal.style.display !== 'none') viewLetterBtn.focus({preventScroll:true});
  }, reduceMotion ? 0 : 550);
};

// Click "មើលសំបុត្រ"
viewLetterBtn.onclick = () => {
  videoModal.style.display = 'none';
  myVideo.pause();
  invitation.forEach(el => el.inert = false);
  document.body.style.overflow = '';
  // Start the hero entrance animation once the invitation is revealed
  document.body.append(petals);
  document.body.classList.add('ready');
  $('#home').focus({preventScroll:true});
};

/* countdown */
function tick(){
  let t = Math.max(0, WEDDING - Date.now());
  const v = [Math.floor(t/864e5), Math.floor(t/36e5)%24, Math.floor(t/6e4)%60, Math.floor(t/1e3)%60];
  ['d','h','m','s'].forEach((id,i) => {
    const el = $('#' + id);
    if (el) el.textContent = document.body.classList.contains('kh') ? kh(pad(v[i])) : pad(v[i]);
  });
  const joy = $('#joy');
  if (joy) joy.style.display = t ? 'none' : 'block';
}
setInterval(tick, 1000);

/* calendar: wedding month (Mon first) */
function buildCal(){
  const grid = $('#grid');
  if (!grid) return;
  const isKh = document.body.classList.contains('kh');
  const heads = isKh ? ['ច','អ','ព','ព្រ','សុ','ស','អា'] : ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const y = WEDDING.getFullYear(), m = WEDDING.getMonth();
  const first = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m+1, 0).getDate();
  let h = heads.map(x => `<div class="h">${x}</div>`).join('') + '<div></div>'.repeat(first);
  for (let i = 1; i <= days; i++) {
    const on = i === WEDDING.getDate();
    h += `<div class="d${on ? ' on' : ''}">${isKh ? kh(i) : i}${on ? '<svg class="icon heart" aria-hidden="true"><use href="#i-heart"/></svg>' : ''}</div>`;
  }
  grid.innerHTML = h;
}

/* add to calendar (Google Calendar) */
const addCal = $('#addCal');
if (addCal) {
  const gcalDate = d => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const end = new Date(WEDDING.getTime() + 4 * 60 * 60 * 1000);
  const url = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + '&text=' + encodeURIComponent('Wedding of Pum Siven & Kun Sreymao')
    + '&dates=' + gcalDate(WEDDING) + '/' + gcalDate(end)
    + '&location=' + encodeURIComponent('Prey Samraong Village, Prey Poun Commune, Kampong Trabek District, Prey Veng Province')
    + '&details=' + encodeURIComponent('Wedding celebration of Pum Siven and Kun Sreymao.');
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Wedding Invitation//EN',
    'BEGIN:VEVENT', 'UID:siven-sreymao-' + gcalDate(WEDDING) + '@wedding.local',
    'DTSTAMP:' + gcalDate(new Date()), 'DTSTART:' + gcalDate(WEDDING),
    'DTEND:' + gcalDate(end), 'SUMMARY:Wedding of Pum Siven & Kun Sreymao',
    'LOCATION:Prey Samraong Village – Kampong Trabek – Prey Veng',
    'URL:https://maps.app.goo.gl/tjS3XYM9EuLsvVmq8', 'END:VEVENT', 'END:VCALENDAR', ''
  ].join('\r\n');
  $('#saveCal').href = URL.createObjectURL(new Blob([ics], {type:'text/calendar;charset=utf-8'}));
  addCal.addEventListener('click', () => window.open(url, '_blank', 'noopener'));
}

/* gallery + lightbox */
// Use the smaller copies for the grid; the lightbox still opens the full photo.
const thumbOf = p => /^assets\/images\//.test(p)
  ? p.replace('assets/images/', 'assets/images/thumbs/')
  : p;

const gal = $('#gal');
const dots = $('#photoDots');
let currentPhoto = 0;
function selectPhoto(index){
  const count = PHOTOS.length;
  currentPhoto = (index + count) % count;
  Array.from(gal.children).forEach((tile, i) => {
    const offset = (i - currentPhoto + count) % count;
    tile.dataset.position = offset === 0 ? 'center' : offset === 1 ? 'next' : offset === count - 1 ? 'prev' : 'hidden';
    tile.tabIndex = offset === 0 ? 0 : -1;
    dots.children[i].setAttribute('aria-current', String(offset === 0));
  });
}

if (gal && PHOTOS.length) {
  PHOTOS.forEach((src, i) => {
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'g-tile';
    const img = new Image();
    img.alt = 'Wedding photo ' + (i + 1);
    img.loading = 'lazy';
    img.src = thumbOf(src);
    img.onerror = function(){ this.onerror = null; this.src = src; };
    const reflection = img.cloneNode();
    reflection.alt = '';
    reflection.className = 'reflection';
    reflection.onerror = img.onerror;
    tile.append(img, reflection);
    tile.onclick = () => i === currentPhoto ? openLightbox(i) : selectPhoto(i);
    gal.append(tile);

    const dot = document.createElement('button');
    dot.type = 'button';
    dot.setAttribute('aria-label', 'Show photo ' + (i + 1));
    dot.onclick = () => selectPhoto(i);
    dots.append(dot);
  });
  selectPhoto(0);
  gal.onkeydown = event => {
    if (!['ArrowLeft','ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    selectPhoto(currentPhoto + (event.key === 'ArrowLeft' ? -1 : 1));
    gal.children[currentPhoto].focus({preventScroll:true});
  };
  let startX = null;
  let swiped = false;
  gal.onpointerdown = event => {
    if (!event.isPrimary) return;
    startX = event.clientX;
    swiped = false;
    event.target.setPointerCapture(event.pointerId);
  };
  gal.onpointercancel = () => { startX = null; };
  gal.onpointerup = event => {
    if (!event.isPrimary || startX === null) return;
    const delta = event.clientX - startX;
    startX = null;
    if (Math.abs(delta) < 35) return;
    swiped = true;
    selectPhoto(currentPhoto + (delta < 0 ? 1 : -1));
  };
  gal.addEventListener('click', event => {
    if (swiped && event.detail) event.stopPropagation();
  }, true);
}

const lb = $('#lb');
const lbImg = lb ? lb.querySelector('img') : null;
const lbCount = $('#lbCount');
let lbIndex = 0;
let lbScroll = '';

function renderLightbox(){
  if (!lbImg) return;
  const src = PHOTOS[lbIndex];
  lbImg.src = src;
  lbImg.alt = 'Wedding photo ' + (lbIndex + 1);
  if (lbCount) lbCount.textContent = (lbIndex + 1) + ' / ' + PHOTOS.length;
}
function openLightbox(index){
  if (!lb || !lbImg) return;
  lbIndex = (index + PHOTOS.length) % PHOTOS.length;
  lbScroll = document.body.style.overflow;
  renderLightbox();
  lb.classList.add('show');
  document.body.style.overflow = 'hidden';
  invitation.forEach(el => el.inert = true);
  lb.inert = false;
  const closeBtn = lb.querySelector('.lb-close');
  if (closeBtn) closeBtn.focus();
}
function closeLightbox(){
  if (!lb) return;
  if (!lb.classList.contains('show')) return;
  selectPhoto(lbIndex);
  lb.classList.remove('show');
  lb.inert = true;
  invitation.forEach(el => el.inert = false);
  document.body.style.overflow = lbScroll || '';
  gal.children[currentPhoto].focus({preventScroll:true});
}
function stepLightbox(dir){
  if (!lb || !lb.classList.contains('show')) return;
  lbIndex = (lbIndex + dir + PHOTOS.length) % PHOTOS.length;
  renderLightbox();
}

if (lb) {
  lb.addEventListener('click', e => {
    if (e.target === lb) closeLightbox();
  });
  const closeBtn = lb.querySelector('.lb-close');
  const prevBtn = lb.querySelector('.lb-prev');
  const nextBtn = lb.querySelector('.lb-next');
  if (closeBtn) closeBtn.onclick = closeLightbox;
  if (prevBtn) prevBtn.onclick = () => stepLightbox(-1);
  if (nextBtn) nextBtn.onclick = () => stepLightbox(1);
}
addEventListener('keydown', e => {
  if (!lb || !lb.classList.contains('show')) return;
  if (e.key === 'Escape') closeLightbox();
  else if (e.key === 'ArrowLeft') stepLightbox(-1);
  else if (e.key === 'ArrowRight') stepLightbox(1);
});

/* quick-jump dropdown navigation (reference style) */
const qn = $('#qnDropdown');
const qnTrigger = $('#qnTrigger');
const qnItems = $$('#qnMenu .qn-item');
const qnTriggerKh = $('#qnTriggerKh');
const qnTriggerEn = $('#qnTriggerEn');
const qnTriggerIcon = $('#qnTriggerIcon');
const qnTriggerIconUse = qnTriggerIcon ? qnTriggerIcon.querySelector('use') : null;

function setQnActive(item){
  if (!item) return;
  qnItems.forEach(b => b.classList.toggle('active', b === item));
  const khLabel = item.querySelector('.kh');
  const enLabel = item.querySelector('.en');
  if (qnTriggerKh && khLabel) qnTriggerKh.textContent = khLabel.textContent;
  if (qnTriggerEn && enLabel) qnTriggerEn.textContent = enLabel.textContent;
  const use = item.querySelector('.qn-icon use');
  if (qnTriggerIconUse && use) qnTriggerIconUse.setAttribute('href', use.getAttribute('href'));
}
function setQnOpen(open){
  if (!qn || !qnTrigger) return;
  if (open) {
    const {top, bottom} = qnTrigger.getBoundingClientRect();
    const below = innerHeight - bottom;
    qn.classList.toggle('below', below > top);
    qn.style.setProperty('--menu-room', Math.max(top, below) - 20 + 'px');
  }
  qn.classList.toggle('open', open);
  qnTrigger.setAttribute('aria-expanded', String(open));
}
if (qnTrigger) {
  qnTrigger.onclick = e => {
    e.stopPropagation();
    setQnOpen(!qn.classList.contains('open'));
  };
}
qnItems.forEach(item => {
  item.onclick = () => {
    const target = document.getElementById(item.dataset.target);
    setQnOpen(false);
    if (target) target.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth'});
  };
});
document.addEventListener('click', e => {
  if (qn && !qn.contains(e.target)) setQnOpen(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') setQnOpen(false);
});

const qnTargets = qnItems
  .map(item => ({item, sec: document.getElementById(item.dataset.target)}))
  .filter(x => x.sec);

/* scroll: reveal, quick-nav highlight, back-to-top */
const revealEls = $$('.rv');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      io.unobserve(e.target);
    });
  }, {threshold:.12, rootMargin:'0px 0px -6% 0px'});
  revealEls.forEach(el => io.observe(el));
} else {
  revealEls.forEach(el => el.classList.add('in'));
}

let scrollQueued = false;
function onScroll(){
  if (scrollQueued) return;
  scrollQueued = true;
  requestAnimationFrame(() => {
    // Probe just below the top of the viewport so short sections can still be active.
    const y = scrollY + Math.min(innerHeight * 0.28, 180);
    let current = null;
    qnTargets.forEach(({item, sec}) => {
      if (sec.offsetTop <= y && sec.offsetTop + sec.offsetHeight > y) current = item;
    });
    if (current && !current.classList.contains('active')) setQnActive(current);

    const top = $('#top');
    if (top) top.classList.toggle('show', scrollY > 600);
    scrollQueued = false;
  });
}
addEventListener('scroll', onScroll, {passive:true});
onScroll();

const topBtn = $('#top');
if (topBtn) topBtn.onclick = () => scrollTo({top:0, behavior: reduceMotion ? 'auto' : 'smooth'});

let savedLang = 'kh';
try { savedLang = localStorage.getItem('lang') || 'kh'; } catch (e) {}
setLang(savedLang);

/* RSVP (works only with PHP version) */
const form = $('#rsvpForm');
if (form) form.addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('#rsvpMsg'), isKh = document.body.classList.contains('kh');
  msg.textContent = isKh ? 'កំពុងផ្ញើ...' : 'Sending...';
  try {
    const r = await fetch('rsvp.php', {method:'POST', body:new FormData(form)});
    const j = await r.json();
    msg.textContent = j.ok ? (isKh ? 'សូមអរគុណ! យើងបានទទួលចម្លើយរបស់អ្នក។' : 'Thank you! Your reply has been received.')
                           : (isKh ? 'សូមពិនិត្យព័ត៌មានម្តងទៀត។' : (j.error || 'Please check your details.'));
    if (j.ok) form.reset();
  } catch (err) { msg.textContent = isKh ? 'មានបញ្ហា សូមព្យាយាមម្តងទៀត។' : 'Something went wrong. Please try again.'; }
});
