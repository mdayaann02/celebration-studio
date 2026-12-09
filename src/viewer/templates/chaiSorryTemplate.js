/**
 * @file src/viewer/templates/chaiSorryTemplate.js
 * @description 5-screen Hinglish interactive apology template:
 *   1) Wax-seal kraft envelope opener
 *   2) Gussa-level selector
 *   3) Manao Mission (Gussa-meter + 4 flip gifts: Dairy Milk, Golgappe, Sorry Song, Ice Cream)
 *   4) Lift/drag the steaming chai cup on the wood table to reveal & type the secret paper note
 *   5) Maaf Kiya dodging Yes/No question -> Maafi Certificate + stamp + confetti + optional hanging polaroids
 */

import './chaiSorry.css';

const POSES = {
  g: ['angry', 'bday', 'gift', 'icecream', 'laugh', 'miss', 'sad', 'shy', 'sorry'],
  b: ['angry', 'bday', 'gift', 'laugh', 'miss', 'sad', 'sorry']
};
const POSE_FALLBACK = { icecream: 'laugh', shy: 'laugh' };

export const CHAI_SORRY_DEFAULTS = Object.freeze({
  recipientName: 'Jaan',
  senderName: 'Babu',
  senderRole: 'b', // 'b' = Boy sender -> Girl receiver, 'g' = Girl sender -> Boy receiver
  forLine: '{{RECIPIENT}} ke liye',
  heroTitle: 'Kuch *aaya* hai',
  heroSubtitle: '{{SENDER}} ne bheja hai. Seal todo aur dekho.',
  envelopeSealText: 'sorry 🥺',
  tapHintText: '👆 Seal pe tap karo',

  screen2Title: 'Sach batao, kitna *gussa* ho?',
  angerChoices: [
    { emoji: '😤', label: 'Bahut zyada', gussa: 100, reply: 'Uff 😬 Mission mushkil hai, par chalo.' },
    { emoji: '😒', label: 'Thoda sa', gussa: 70, reply: 'Thoda sa? Ye to ho jayega 😌' },
    { emoji: '🙈', label: 'Bas acting kar rahe hain', gussa: 40, reply: 'Pata tha 🙈 Phir bhi manana banta hai.' }
  ],

  screen3Title: 'Manao *mission*',
  screen3Lead: '{{SENDER}} ne manane ke liye ye bheja hai. Ek ek kholo.',
  meterLabel: 'Gussa-meter',
  gifts: [
    { label: 'Dairy Milk', reply: 'Chocolate! Thoda pighle 😌', image: '/images/chai-sorry/choco.webp' },
    { label: 'Golgappe', reply: 'Golgappe 🤤 Ab to haso', image: '/images/chai-sorry/golgappe.webp' },
    { label: 'Sorry wala gaana', reply: 'Besura hai, par dil se 🎶', image: '/images/chai-sorry/song.webp' },
    { label: 'Ice cream', reply: 'Ice cream… game over 🍦', image: '/images/chai-sorry/icecream.webp' }
  ],

  screen4Title: 'Ek cheez *aur*…',
  cupLead: 'Chai ka cup utha ke dekho ☕',
  cupRevealedLead: 'Kuch likha hai… 👀',
  cupNoteTeaser: 'psst… 💌',
  apologyMessage: 'Sorry. Tumhe hurt karna kabhi intention nahi tha, bas sab pehle jaisa ho jaye.',
  nextButtonText: 'Aage chalo →',

  screen5Title: 'To… *maaf* kiya?',
  askLead: '{{SENDER}} ko jawab ka intezaar hai 🥺',
  yesBtnLabel: 'Haan 🤍',
  noTexts: ['Nahi 😤', 'Pakka? 🥺', 'Dil toot gaya 💔', 'Achha theek hai, haan 🙈'],
  sadLeads: ['{{SENDER}} ka mood off 🥺', '{{SENDER}} aur udaas 😢', 'Ab aansu aane wale hain 😭'],

  certBadge: 'Maafi certificate',
  certTitle: '{{SENDER}} ko *maaf* kiya gaya',
  certSubtitle: '…is baar 😌 Agli baar double chocolate lagegi.',
  certStamp: 'MAAF ✓',
  replyBtnLabel: 'Reply bhejo',
  ownBtnLabel: 'Apna banao',
  footerText: 'Made with love · {{SENDER}} & {{RECIPIENT}}',
  whatsappNumber: '',
  replyLink: '',
  polaroids: [],
  audioSrc: ''
});

function artUrl(who, pose, senderRole) {
  const s = senderRole === 'g' ? 'g' : 'b';
  const r = s === 'g' ? 'b' : 'g';
  const charCode = who === 'S' ? s : r;
  const resolvedPose = POSES[charCode].includes(pose) ? pose : (POSE_FALLBACK[pose] || 'laugh');
  return `/images/chai-sorry/chars/${charCode}_${resolvedPose}.webp`;
}

function interpolateNames(str, senderName, recipientName) {
  return String(str ?? '')
    .replace(/\{\{\s*SENDER\s*\}\}/gi, senderName)
    .replace(/\{\{\s*RECIPIENT\s*\}\}/gi, recipientName);
}

/**
 * Safely renders text with optional *word* emphasis into `el` as Text + <em> nodes.
 * If no asterisks are present and `fallbackEm` matches a word, highlights that word.
 */
function renderEmphasized(el, text, fallbackEm = '') {
  if (!el) return;
  el.textContent = '';
  let raw = String(text ?? '');
  if (!/\*[^*\n]+\*/.test(raw) && fallbackEm) {
    const idx = raw.toLowerCase().indexOf(fallbackEm.toLowerCase());
    if (idx !== -1) {
      const matched = raw.slice(idx, idx + fallbackEm.length);
      raw = `${raw.slice(0, idx)}*${matched}*${raw.slice(idx + fallbackEm.length)}`;
    }
  }
  const parts = raw.split(/(\*[^*\n]+\*)/g);
  parts.forEach((part) => {
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      const em = document.createElement('em');
      em.textContent = part.slice(1, -1);
      el.appendChild(em);
    } else if (part) {
      el.appendChild(document.createTextNode(part));
    }
  });
}

function buzz(ms) {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(ms);
    }
  } catch { /* ignore */ }
}

function resolveGifts(data) {
  const defaults = CHAI_SORRY_DEFAULTS.gifts;
  const incoming = Array.isArray(data?.gifts) ? data.gifts : [];
  return defaults.map((def, i) => {
    const item = incoming[i] || {};
    return {
      label: (item.label || def.label).trim() || def.label,
      reply: (item.reply || def.reply).trim() || def.reply,
      image: item.image || def.image
    };
  });
}

function resolveChoices(data) {
  const defaults = CHAI_SORRY_DEFAULTS.angerChoices;
  const incoming = Array.isArray(data?.angerChoices) ? data.angerChoices : [];
  return defaults.map((def, i) => {
    const item = incoming[i] || {};
    const parsedGussa = Number(item.gussa);
    return {
      emoji: item.emoji || def.emoji,
      label: (item.label || def.label).trim() || def.label,
      gussa: Number.isFinite(parsedGussa) ? Math.max(10, Math.min(100, parsedGussa)) : def.gussa,
      reply: (item.reply || def.reply).trim() || def.reply
    };
  });
}

function resolvePolaroids(data) {
  const list = Array.isArray(data?.polaroids) ? data.polaroids : [];
  return list
    .map((p) => {
      if (typeof p === 'string') return { image: p.trim(), caption: '' };
      if (p && typeof p === 'object') return { image: String(p.image || p.src || '').trim(), caption: String(p.caption || '').trim() };
      return null;
    })
    .filter((p) => p && p.image)
    .slice(0, 3);
}

/**
 * Mounts the Chai & Seal Sorry Apology experience into `root`.
 * @param {HTMLElement} root
 * @param {object} data
 * @param {boolean} isMakerReview
 */
export function renderChaiSorryTemplate(root, data = {}, isMakerReview = false) {
  if (!root) return () => {};

  const D = { ...CHAI_SORRY_DEFAULTS, ...(data || {}) };
  const recipientName = String(D.recipientName || CHAI_SORRY_DEFAULTS.recipientName).trim() || 'Jaan';
  const senderName = String(D.senderName || CHAI_SORRY_DEFAULTS.senderName).trim() || 'Babu';
  const senderRole = D.senderRole === 'g' ? 'g' : 'b';
  const receiverRole = senderRole === 'g' ? 'b' : 'g';

  const t = (str) => interpolateNames(str, senderName, recipientName);
  const gifts = resolveGifts(D);
  const choices = resolveChoices(D);
  const polaroids = resolvePolaroids(D);
  const noTexts = Array.isArray(D.noTexts) && D.noTexts.length >= 4
    ? D.noTexts.map((x) => t(x))
    : CHAI_SORRY_DEFAULTS.noTexts.map((x) => t(x));
  const sadLeads = Array.isArray(D.sadLeads) && D.sadLeads.length >= 3
    ? D.sadLeads.map((x) => t(x))
    : CHAI_SORRY_DEFAULTS.sadLeads.map((x) => t(x));

  const timers = new Set();
  const safeTimeout = (fn, ms) => {
    const id = setTimeout(() => {
      timers.delete(id);
      fn();
    }, ms);
    timers.add(id);
    return id;
  };

  let bgAudio = null;
  let audioPlaying = false;
  if (D.audioSrc && String(D.audioSrc).trim()) {
    bgAudio = new Audio(String(D.audioSrc).trim());
    bgAudio.loop = true;
    bgAudio.volume = 0.45;
  }

  // Inject hidden SVG kraft paper pattern once per document
  if (!document.getElementById('csKraftPatternHost')) {
    const svgHost = document.createElement('div');
    svgHost.id = 'csKraftPatternHost';
    svgHost.setAttribute('aria-hidden', 'true');
    svgHost.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none;';
    svgHost.innerHTML = `
      <svg width="0" height="0" aria-hidden="true">
        <defs>
          <pattern id="csKraftP" patternUnits="userSpaceOnUse" width="290" height="200">
            <image href="/images/chai-sorry/kraft.webp" width="290" height="200" preserveAspectRatio="xMidYMid slice" />
          </pattern>
        </defs>
      </svg>
    `;
    document.body.appendChild(svgHost);
  }

  root.innerHTML = `
    <div class="chai-sorry-root">
      ${bgAudio ? `<button type="button" class="cs-audio-btn" id="csAudioBtn" aria-label="Toggle music">🎵 Play</button>` : ''}
      <div class="stage">
        <!-- Screen 1: Envelope -->
        <section class="screen on" id="csS1">
          <div class="small" id="csForLine"></div>
          <h1 id="csS1Title"></h1>
          <p class="lead" id="csFromLine"></p>
          <div class="env-host" id="csEnv">
            <div class="env-wrap wiggle" role="button" aria-label="Lifafa kholo" tabindex="0">
              <svg viewBox="0 0 290 200" class="env-body" aria-hidden="true">
                <rect x="2" y="2" width="286" height="196" rx="12" />
              </svg>
              <div class="letter" id="csEnvLetter"></div>
              <svg viewBox="0 0 290 200" class="env-front" aria-hidden="true">
                <path d="M2 196 L145 104 L288 196" />
                <path d="M2 14 L2 196 L120 112" />
                <path d="M288 14 L288 196 L170 112" />
              </svg>
              <svg viewBox="0 0 290 200" class="flapsvg" aria-hidden="true">
                <g class="flap">
                  <path d="M2 12 Q2 2 14 2 L276 2 Q288 2 288 12 L145 118 Z" />
                </g>
              </svg>
              <div class="seal" aria-hidden="true">
                <img src="/images/chai-sorry/seal.webp" alt="" class="half l" />
                <img src="/images/chai-sorry/seal.webp" alt="" class="half r" />
              </div>
            </div>
            <div class="tapme" id="csTapHint"></div>
          </div>
        </section>

        <!-- Screen 2: How angry -->
        <section class="screen" id="csS2">
          <div class="steps"><i class="done"></i><i></i><i></i><i></i></div>
          <h2 id="csS2Title"></h2>
          <img class="char" id="csAngryImg" alt="" />
          <div class="choices" id="csAngryChoices"></div>
          <div class="say" id="csAngrySay"></div>
        </section>

        <!-- Screen 3: Manao mission -->
        <section class="screen" id="csS3">
          <div class="steps"><i class="done"></i><i class="done"></i><i></i><i></i></div>
          <h2 id="csS3Title"></h2>
          <p class="lead" id="csMLead"></p>
          <div class="meter">
            <div class="lbl"><span id="csMeterLbl"></span><span id="csPct">100%</span></div>
            <div class="bar"><i id="csBar"></i></div>
          </div>
          <div class="mood"><img id="csMoodImg" alt="" /></div>
          <div class="say" id="csGiftSay" style="margin-top:6px;font-size:18px"></div>
          <div class="gifts" id="csGifts"></div>
        </section>

        <!-- Screen 4: Chai Cup & Hidden Note -->
        <section class="screen" id="csS4">
          <div class="steps"><i class="done"></i><i class="done"></i><i class="done"></i><i></i></div>
          <h2 id="csS4Title"></h2>
          <p class="lead" id="csCupLead"></p>
          <div class="table" id="csTable">
            <div class="note" id="csCupTeaser"></div>
            <div class="cup" id="csCup" role="button" aria-label="Cup uthao" tabindex="0">
              <svg class="steamsvg" viewBox="0 0 190 40" aria-hidden="true">
                <g class="steam">
                  <path d="M78 30 C70 18 86 12 78 0" />
                  <path d="M110 30 C102 18 118 12 110 0" />
                </g>
              </svg>
              <img src="/images/chai-sorry/cup.webp" alt="Chai ka cup" />
            </div>
            <div class="card">
              <div class="msg" id="csMsg"></div>
              <div class="sig" id="csSig"></div>
            </div>
          </div>
          <div class="bottom">
            <button type="button" class="btn next" id="csToAsk"></button>
          </div>
        </section>

        <!-- Screen 5: Maaf Kiya + Certificate -->
        <section class="screen" id="csS5">
          <div class="steps"><i class="done"></i><i class="done"></i><i class="done"></i><i class="done"></i></div>
          <div class="ask" id="csAsk">
            <h2 id="csS5Title"></h2>
            <p class="lead" id="csAskLead"></p>
            <img class="char pop" id="csAskImg" alt="" />
            <div class="yesno" id="csYesNo">
              <button type="button" class="btn rose yes" id="csYes"></button>
              <button type="button" class="btn out no" id="csNo"></button>
            </div>
          </div>
          <div class="done" id="csDone">
            <img class="char pop" id="csDoneImg" alt="" style="max-height:26dvh;margin:0 auto" />
            <div class="cert">
              <small id="csCertBadge"></small>
              <h2 id="csCertName"></h2>
              <p id="csCertSub"></p>
              <p class="by" id="csCertBy"></p>
              <div class="stamp" id="csCertStamp"></div>
            </div>
            <div class="bottom" style="margin-top:22px">
              <button type="button" class="btn" id="csReply"></button>
              <button type="button" class="btn out" id="csOwn"></button>
              <div class="foot" id="csFoot"></div>
            </div>
          </div>
        </section>
      </div>
      <div class="fx" id="csFx"></div>
    </div>
  `;

  const containerEl = root.querySelector('.chai-sorry-root');
  if (D.primaryColor && /^#[0-9a-f]{3,8}$/i.test(String(D.primaryColor).trim())) {
    containerEl.style.setProperty('--rose', String(D.primaryColor).trim());
    containerEl.style.setProperty('--rose-text', String(D.primaryColor).trim());
  }

  const q = (id) => root.querySelector(`#${id}`);
  const showScreen = (id) => {
    containerEl.querySelectorAll('.screen').forEach((s) => s.classList.toggle('on', s.id === id));
  };
  const sayPop = (el, text) => {
    el.textContent = text;
    el.classList.remove('pop');
    void el.offsetWidth;
    el.classList.add('pop');
  };
  const swapChar = (img, src) => {
    img.src = src;
    img.classList.remove('pop');
    void img.offsetWidth;
    img.classList.add('pop');
  };

  // Populate text & art safely
  q('csForLine').textContent = t(D.forLine);
  renderEmphasized(q('csS1Title'), t(D.heroTitle), 'aaya');
  q('csFromLine').textContent = t(D.heroSubtitle);
  q('csEnvLetter').textContent = t(D.envelopeSealText);
  q('csTapHint').textContent = t(D.tapHintText);

  renderEmphasized(q('csS2Title'), t(D.screen2Title), 'gussa');
  q('csAngryImg').src = artUrl('R', 'angry', senderRole);
  q('csAngryImg').style.maxHeight = '22dvh';
  q('csAngryImg').style.margin = '10px auto 0';

  renderEmphasized(q('csS3Title'), t(D.screen3Title), 'mission');
  q('csMLead').textContent = t(D.screen3Lead);
  q('csMeterLbl').textContent = t(D.meterLabel);
  q('csMoodImg').src = artUrl('R', 'angry', senderRole);

  renderEmphasized(q('csS4Title'), t(D.screen4Title), 'aur');
  q('csCupLead').textContent = t(D.cupLead);
  q('csCupTeaser').textContent = t(D.cupNoteTeaser);
  q('csSig').textContent = `— ${senderName}`;
  q('csToAsk').textContent = t(D.nextButtonText);

  renderEmphasized(q('csS5Title'), t(D.screen5Title), 'maaf');
  q('csAskLead').textContent = t(D.askLead);
  q('csAskImg').src = artUrl('S', 'sorry', senderRole);
  q('csYes').textContent = t(D.yesBtnLabel);
  q('csNo').textContent = noTexts[0];

  q('csDoneImg').src = artUrl('R', 'laugh', senderRole);
  q('csCertBadge').textContent = t(D.certBadge);
  renderEmphasized(q('csCertName'), t(D.certTitle), 'maaf');
  q('csCertSub').textContent = t(D.certSubtitle);
  q('csCertBy').textContent = `— ${recipientName}`;
  q('csCertStamp').textContent = t(D.certStamp);
  q('csReply').textContent = t(D.replyBtnLabel);
  q('csOwn').textContent = t(D.ownBtnLabel);

  // Clean footer (no external @buggu.booboo handle)
  const footEl = q('csFoot');
  const footHeart = document.createElement('span');
  footHeart.className = 'foot-heart';
  footHeart.textContent = '🤍';
  const footSpan = document.createElement('span');
  footSpan.textContent = t(D.footerText);
  footEl.append(footHeart, footSpan);

  // Swap final sticker for hanging polaroids on a string if user uploaded photos
  if (polaroids.length > 0) {
    const line = document.createElement('div');
    line.className = 'pline';
    const defaultCaps = [`${recipientName} 🤍`, '🤍', '✨'];
    polaroids.forEach((p, idx) => {
      const pol = document.createElement('div');
      pol.className = `pol${polaroids.length === 1 ? ' one' : ''}`;
      pol.style.animationDelay = `${idx * 0.25}s, ${idx * 0.25}s`;
      const im = new Image();
      im.alt = '';
      im.src = p.image;
      const cap = document.createElement('div');
      cap.className = 'cap';
      cap.textContent = p.caption || (polaroids.length === 1 ? `${recipientName} 🤍` : defaultCaps[idx] || '🤍');
      pol.append(im, cap);
      line.appendChild(pol);
    });
    q('csDoneImg').replaceWith(line);
  }

  // Optional audio button
  const audioBtn = q('csAudioBtn');
  const startAudio = () => {
    if (!bgAudio || audioPlaying) return;
    bgAudio.play().then(() => {
      audioPlaying = true;
      if (audioBtn) audioBtn.textContent = '🔊 Mute';
    }).catch(() => {});
  };
  if (audioBtn && bgAudio) {
    audioBtn.addEventListener('click', () => {
      if (audioPlaying) {
        bgAudio.pause();
        audioPlaying = false;
        audioBtn.textContent = '🎵 Play';
      } else {
        startAudio();
      }
    });
  }

  // 1. Envelope
  const envWrap = containerEl.querySelector('.env-wrap');
  let envOpened = false;
  const openEnvelope = () => {
    if (envOpened) return;
    envOpened = true;
    buzz(25);
    startAudio();
    envWrap.classList.remove('wiggle');
    envWrap.classList.add('open');
    q('csTapHint').textContent = '💌';
    safeTimeout(() => showScreen('csS2'), 1900);
  };
  envWrap.addEventListener('click', openEnvelope);
  envWrap.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openEnvelope();
    }
  });

  // 2. Anger level choices
  let gussa = 100;
  let choicePicked = false;
  const choicesHost = q('csAngryChoices');
  const angrySay = q('csAngrySay');
  choices.forEach((opt) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'choice';
    const bEl = document.createElement('b');
    bEl.textContent = opt.emoji;
    const spanEl = document.createElement('span');
    spanEl.textContent = t(opt.label);
    btn.append(bEl, spanEl);
    btn.addEventListener('click', () => {
      if (choicePicked) return;
      choicePicked = true;
      btn.classList.add('picked');
      buzz(15);
      sayPop(angrySay, t(opt.reply));
      safeTimeout(() => {
        gussa = opt.gussa;
        q('csBar').style.width = `${gussa}%`;
        q('csPct').textContent = `${gussa}%`;
        showScreen('csS3');
      }, 1500);
    });
    choicesHost.appendChild(btn);
  });

  // 3. Manao mission gifts
  const giftsHost = q('csGifts');
  let opens = 0;
  gifts.forEach((gift, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'gift';
    btn.dataset.i = String(idx);
    btn.innerHTML = `
      <span class="face front"><img src="/images/chai-sorry/gift.webp" alt="" /><small>tap</small></span>
      <span class="face back"><img src="" alt="" /><small></small></span>
    `;
    const backImg = btn.querySelector('.back img');
    const backLabel = btn.querySelector('.back small');
    backImg.src = gift.image;
    backLabel.textContent = t(gift.label);

    btn.addEventListener('click', () => {
      if (btn.classList.contains('flip')) return;
      btn.classList.add('flip');
      buzz(18);
      opens += 1;
      const left = Math.max(0, Math.round(gussa * (1 - opens / 4)));
      q('csBar').style.width = `${left}%`;
      q('csPct').textContent = `${left}%`;
      sayPop(q('csGiftSay'), t(gift.reply));
      if (opens === 4) {
        swapChar(q('csMoodImg'), artUrl('R', 'icecream', senderRole));
        safeTimeout(() => showScreen('csS4'), 1800);
      }
    });
    giftsHost.appendChild(btn);
  });

  // 4. Lift the chai cup & type hidden note
  const typeNote = (el, text, onDone) => {
    el.textContent = '';
    const caret = document.createElement('span');
    caret.className = 'caret';
    el.appendChild(caret);
    const chars = [...text];
    let i = 0;
    const step = () => {
      if (i < chars.length) {
        const ch = chars[i++];
        caret.before(ch);
        safeTimeout(step, ch === ' ' ? 20 : 34);
      } else {
        caret.remove();
        if (onDone) onDone();
      }
    };
    safeTimeout(step, 500);
  };

  let cupLifted = false;
  let dragStartY = null;
  const cupEl = q('csCup');
  const tableEl = q('csTable');
  const liftCup = () => {
    if (cupLifted) return;
    cupLifted = true;
    buzz(20);
    tableEl.classList.add('lifted');
    q('csCupLead').textContent = t(D.cupRevealedLead);
    safeTimeout(() => {
      tableEl.classList.add('read');
      typeNote(q('csMsg'), t(D.apologyMessage), () => {
        q('csSig').classList.add('show');
        q('csToAsk').style.visibility = 'visible';
      });
    }, 900);
  };
  cupEl.addEventListener('click', liftCup);
  cupEl.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      liftCup();
    }
  });
  cupEl.addEventListener('pointerdown', (e) => {
    dragStartY = e.clientY;
  });
  cupEl.addEventListener('pointermove', (e) => {
    if (dragStartY !== null && dragStartY - e.clientY > 30) {
      dragStartY = null;
      liftCup();
    }
  });
  q('csToAsk').addEventListener('click', () => showScreen('csS5'));

  // 5. Yes / No dodging & Certificate celebration
  const spawnConfetti = (bits) => {
    const fx = q('csFx');
    for (let k = 0; k < 46; k++) {
      const i = document.createElement('i');
      i.textContent = bits[k % bits.length];
      i.style.left = `${Math.random() * 100}%`;
      i.style.fontSize = `${16 + Math.random() * 18}px`;
      i.style.setProperty('--r', `${Math.random() * 540 - 270}deg`);
      i.style.animationDuration = `${2.2 + Math.random() * 2}s`;
      i.style.animationDelay = `${Math.random() * 0.6}s`;
      fx.appendChild(i);
      safeTimeout(() => i.remove(), 5200);
    }
  };

  let dodges = 0;
  let askedDone = false;
  const box = q('csYesNo');
  const yesBtn = q('csYes');
  const noBtn = q('csNo');
  const askImg = q('csAskImg');
  const askLead = q('csAskLead');

  const finishQuestion = () => {
    if (askedDone) return;
    askedDone = true;
    buzz([20, 40, 20]);
    q('csAsk').style.display = 'none';
    q('csDone').style.display = 'flex';
    spawnConfetti(['💖', '🤍', '✨', '💕', '🎉', '🍫']);
  };

  noBtn.addEventListener('pointerdown', (e) => {
    if (dodges >= 3) {
      finishQuestion();
      return;
    }
    e.preventDefault();
    dodges += 1;
    buzz(12);
    noBtn.textContent = noTexts[Math.min(dodges, noTexts.length - 1)];

    const W = box.clientWidth;
    const nw = noBtn.offsetWidth;
    const nh = noBtn.offsetHeight;
    const free = Math.max(0, W - nw);
    const yx = yesBtn.offsetLeft;
    const yy = yesBtn.offsetTop;
    const clear = ([x, y]) =>
      x + nw + 8 <= yx ||
      x >= yx + yesBtn.offsetWidth + 8 ||
      y + nh + 8 <= yy ||
      y >= yy + yesBtn.offsetHeight + 8;
    const here = [noBtn.offsetLeft, noBtn.offsetTop];
    const spots = [
      [free, 0],
      [free, 96],
      [0, 96],
      [free / 2, 104],
      [0, 104]
    ].filter((p) => clear(p) && Math.abs(p[0] - here[0]) + Math.abs(p[1] - here[1]) > 20);
    const [x, y] = spots.length ? spots[Math.floor(Math.random() * spots.length)] : [free, 104];
    noBtn.style.left = `${x}px`;
    noBtn.style.top = `${y}px`;
    swapChar(askImg, artUrl('S', 'sad', senderRole));
    askLead.textContent = sadLeads[Math.min(dodges - 1, sadLeads.length - 1)];
    if (dodges === 3) {
      noBtn.className = 'btn rose no';
    }
  });
  noBtn.addEventListener('click', () => {
    if (dodges >= 3) finishQuestion();
  });
  yesBtn.addEventListener('click', finishQuestion);

  // Reply & Apna banao actions
  q('csReply').addEventListener('click', () => {
    if (isMakerReview) return;
    const customReply = String(D.replyLink || '').trim();
    if (customReply && /^https?:\/\//i.test(customReply)) {
      window.open(customReply, '_blank', 'noopener,noreferrer');
      return;
    }
    const waDigits = String(D.whatsappNumber || '').replace(/[^\d]/g, '');
    if (waDigits.length >= 8) {
      const waText = `Maaf kiya ${senderName}! 🤍 (${t(D.certSubtitle)}) — ${recipientName}`;
      window.open(`https://wa.me/${waDigits}?text=${encodeURIComponent(waText)}`, '_blank', 'noopener,noreferrer');
      return;
    }
    window.location.href = `/?template=chai_sorry&edit=true&to=${encodeURIComponent(senderName)}&from=${encodeURIComponent(recipientName)}&s=${encodeURIComponent(receiverRole)}`;
  });

  q('csOwn').addEventListener('click', () => {
    if (isMakerReview) return;
    window.location.href = '/?template=chai_sorry&edit=true';
  });

  const cleanup = () => {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
    if (bgAudio) {
      try {
        bgAudio.pause();
        bgAudio.src = '';
      } catch { /* ignore */ }
    }
  };
  root._cleanup = cleanup;
  return cleanup;
}
