/**
 * @file src/services/shareService.js
 * @description Publishing, short-link retrieval, URL compact delta encoding/decoding, and WhatsApp share formatting.
 */

import LZString from 'lz-string';
import { TEMPLATES } from '../models/templateRegistry.js';
import { FALLBACK_TEMPLATE_ID, resolveTemplateId } from '../../shared/templateAliases.js';
import { UPLOAD_CONFIG } from '../config/constants.js';
import { CLIENT_ENV, buildApiUrl } from '../config/env.js';
import { getAuthHeaders, stripTransientMediaTokens } from './authService.js';
import { reportError } from './errorService.js';

function sanitizeDecodedData(value, depth = 0) {
  if (depth > 16) return undefined;
  if (typeof value === 'string') {
    let prev;
    let clean = value;
    do {
      prev = clean;
      clean = clean
        .replace(/<\s*\/?\s*(script|iframe|object|embed|svg|style|meta|link|base)\b[^>]*>?/gi, '')
        .replace(/\b(on[a-z0-9_-]{1,32})\s*=/gi, 'data-$1=')
        .replace(/(?:javascript|vbscript)\s*:/gi, '')
        .replace(/data\s*:\s*(?:text\/html|image\/svg\+xml|application\/x?html)/gi, 'data:text/plain');
    } while (clean !== prev);
    return clean;
  }
  if (Array.isArray(value)) return value.map((v) => sanitizeDecodedData(v, depth + 1));
  if (value && typeof value === 'object') {
    const out = {};
    for (const [k, v] of Object.entries(value)) {
      if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
      out[k] = sanitizeDecodedData(v, depth + 1);
    }
    return out;
  }
  return value;
}

/**
 * Publishes a celebration configuration to the backend server to obtain a short slug URL.
 * @param {string} templateId
 * @param {object} data
 * @param {string} [customSlug]
 * @returns {Promise<{ success: boolean, slug: string, path: string, fullUrl: string } | null>}
 */
export async function publishSiteToServer(templateId, data, customSlug, unlockToken = null) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPLOAD_CONFIG.publishTimeoutMs);

  try {
    const res = await fetch(buildApiUrl('/api/sites'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...getAuthHeaders()
      },
      body: JSON.stringify({
        templateId: resolveTemplateId(templateId),
        data: stripTransientMediaTokens(data),
        customSlug,
        unlockToken
      }),
      signal: controller.signal
    });

    const json = await res.json().catch(() => ({}));
    if (res.status === 402 || json.paymentRequired) {
      return { success: false, paymentRequired: true, error: json.error || 'Payment required' };
    }
    if (!res.ok) {
      throw new Error(`Publish request failed with HTTP ${res.status}`);
    }

    return json.success ? json : null;
  } catch (err) {
    reportError(err, 'shareService.publishSiteToServer', { silent: true });
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

/**
 * Fetches a published celebration site from the backend server by slug.
 * @param {string} slug
 * @returns {Promise<{ slug: string, templateId: string, data: object } | null>}
 */
export async function fetchSiteBySlug(slug) {
  if (!slug || typeof slug !== 'string') return null;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), UPLOAD_CONFIG.fetchSiteTimeoutMs);

  try {
    const res = await fetch(buildApiUrl(`/api/sites/${encodeURIComponent(slug.trim().toLowerCase())}`), {
      signal: controller.signal
    });
    if (!res.ok) return null;

    const json = await res.json();
    return json.success && json.site ? json.site : null;
  } catch (err) {
    reportError(err, 'shareService.fetchSiteBySlug', { silent: true });
    return null;
  } finally {
    clearTimeout(timeoutId);
  }
}

function createCompactDelta(templateId, data) {
  const canonicalId = resolveTemplateId(templateId, FALLBACK_TEMPLATE_ID);
  const defaultData = TEMPLATES[canonicalId]?.defaultData || {};
  const diff = {};

  for (const [key, val] of Object.entries(data || {})) {
    if (JSON.stringify(val) !== JSON.stringify(defaultData[key])) {
      diff[key] = val;
    }
  }

  return { t: canonicalId, d: diff, v: 3 };
}

/**
 * Encodes site data into a compact URL hash token as an offline fallback when server publish is unavailable.
 * @param {string} templateId
 * @param {object} data
 * @param {boolean} [isReview=false]
 * @returns {string}
 */
export function encodeSiteToUrl(templateId, data, isReview = false) {
  const origin = typeof window !== 'undefined' ? window.location.origin : CLIENT_ENV.publicSiteUrl;
  const viewQuery = isReview ? '?mode=view&review=true' : '?mode=view';

  try {
    const compactPayload = createCompactDelta(templateId, data);
    const jsonStr = JSON.stringify(compactPayload);
    const compressed = LZString.compressToEncodedURIComponent(jsonStr);
    return `${origin}/${viewQuery}#site=${compressed}`;
  } catch (err) {
    reportError(err, 'shareService.encodeSiteToUrl', { silent: true });
    try {
      const compactPayload = createCompactDelta(templateId, data);
      const bytes = new TextEncoder().encode(JSON.stringify(compactPayload));
      let binString = '';
      for (let i = 0; i < bytes.length; i += 1) {
        binString += String.fromCharCode(bytes[i]);
      }
      const base64 = btoa(binString).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return `${origin}/${viewQuery}#site=${base64}`;
    } catch {
      return `${origin}/?mode=view`;
    }
  }
}

function tryDecodeToken(rawToken) {
  try {
    const lzJson = LZString.decompressFromEncodedURIComponent(rawToken);
    if (lzJson) return JSON.parse(lzJson);
  } catch {
    // fallback to base64
  }

  try {
    let base64 = rawToken.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4) {
      base64 += '=';
    }

    let jsonStr;
    try {
      const binString = atob(base64);
      const bytes = new Uint8Array(binString.length);
      for (let i = 0; i < binString.length; i += 1) {
        bytes[i] = binString.charCodeAt(i);
      }
      jsonStr = new TextDecoder().decode(bytes);
    } catch {
      jsonStr = decodeURIComponent(escape(atob(base64)));
    }

    if (jsonStr) return JSON.parse(jsonStr);
  } catch {
    return null;
  }

  return null;
}

/**
 * Decodes a shared celebration site payload from the current URL query string or hash.
 * @returns {{ isShared: boolean, isMakerReview: boolean, templateId: string, template: object, data: object } | null}
 */
export function decodeSiteFromUrl() {
  if (typeof window === 'undefined') return null;

  try {
    const searchParams = new URLSearchParams(window.location.search);
    let isMakerReview = searchParams.get('review') === 'true';
    let rawToken = searchParams.get('site') || searchParams.get('data');

    if (!rawToken && window.location.hash) {
      const hash = window.location.hash.replace(/^#/, '');
      if (hash.includes('review=true')) {
        isMakerReview = true;
      }

      const hashParams = new URLSearchParams(hash);
      rawToken = hashParams.get('site') || hashParams.get('data');

      if (!rawToken) {
        if (hash.startsWith('site=')) {
          rawToken = hash.substring(5).split('&')[0];
        } else if (hash.startsWith('data=')) {
          rawToken = hash.substring(5).split('&')[0];
        }
      }
    }

    if (!rawToken) return null;

    const parsed = tryDecodeToken(rawToken.trim());
    if (!parsed) return null;

    let templateId = resolveTemplateId(parsed.t || parsed.templateId, FALLBACK_TEMPLATE_ID);
    if (!TEMPLATES[templateId]) {
      templateId = FALLBACK_TEMPLATE_ID;
    }

    const template = TEMPLATES[templateId] || TEMPLATES[FALLBACK_TEMPLATE_ID];
    const incomingData = sanitizeDecodedData(parsed.d || parsed.data || parsed);
    const mergedData = { ...template.defaultData, ...incomingData };

    return {
      isShared: true,
      isMakerReview,
      templateId,
      template,
      data: mergedData
    };
  } catch (err) {
    reportError(err, 'shareService.decodeSiteFromUrl', { silent: true });
    return null;
  }
}

/**
 * Normalizes a URL so WhatsApp consistently renders it as a clickable hyperlink.
 * @param {string} rawUrl
 * @returns {string}
 */
export function toWhatsAppSafeUrl(rawUrl) {
  if (!rawUrl) return rawUrl;
  let safe = rawUrl.trim();
  const cloudHost = CLIENT_ENV.cloudDirectUrl.replace(/^https?:\/\//, '');
  if (cloudHost) {
    const escapedHost = cloudHost.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    safe = safe.replace(new RegExp(`${escapedHost}\\.sslip\\.io(:3000)?`, 'g'), cloudHost);
    safe = safe.replace(new RegExp(`${escapedHost}:3000`, 'g'), cloudHost);
  }
  if (!safe.startsWith('http://') && !safe.startsWith('https://')) {
    safe = `https://${safe}`;
  }
  return safe;
}

const BIRTHDAY_PERSONA_MESSAGES = {
  brother: (name, url) =>
    `Happy Birthday to the best brother in the universe, ${name}! 🎂👑\n\nBro, I made a special celebration website just for you with our craziest memories, music & surprises. Open your surprise here:\n${url}\n\nParty hard today! 🥳🎉`,
  sister: (name, url) =>
    `Happy Birthday to the sweetest sister ever, ${name}! 🎂💖\n\nBehna, I built a custom celebration website just for you with your favorite songs, photos, and endless love! Tap to open:\n${url}\n\nHave the most magical birthday! 🌸✨`,
  bestfriend_female: (name, url) =>
    `Happy Birthday to my absolute favourite human, ${name}! 🎂✨\n\nBestie, you deserve the whole universe! I made you this exclusive VIP celebration website with our best moments & music. Check it out:\n${url}\n\nLove you loads! 🥳💖`,
  bestfriend: (name, url) =>
    `Happy Birthday to the realest one, ${name}! 🎂🔥\n\nBhai, I coded a special celebration website just for you loaded with our legendary memories and music. Tap the link:\n${url}\n\nTreat kab de raha hai? 🍕🍻`,
  mother: (name, url) =>
    `Happy Birthday to the most wonderful mother, ${name}! 🎂💐\n\nMom, words can never express how much you mean to us. I created a special celebration website filled with memories and love just for you:\n${url}\n\nMay God bless you with infinite health & happiness! 🌸❤️`,
  father: (name, url) =>
    `Happy Birthday to our greatest superhero and guide, ${name}! 🎂👑\n\nDad, thank you for being our pillar of strength. I made this special celebration website in your honour:\n${url}\n\nWishing you boundless health, peace, and joy! 🌟🙌`,
  teacher: (name, url) =>
    `Happy Birthday to an inspiring teacher & mentor, ${name}! 🎂🎓\n\nThank you for guiding us with wisdom and patience. I created this special celebration tribute in your honour:\n${url}\n\nWishing you joy, peace, and prosperity! 📚🌟`
};

/**
 * Generates a dedicated WhatsApp share message tailored to the active template and persona.
 * @param {string} templateId
 * @param {object} data
 * @param {string} safeUrl
 * @returns {string}
 */
export function getOccasionWhatsAppMessage(templateId, data, safeUrl) {
  const recipientName = data?.recipientName || 'Someone Special';
  const persona = (data?.recipientPersona || '').toLowerCase();
  const tid = resolveTemplateId((templateId || '').toLowerCase(), '');

  if (tid === 'birthday') {
    const personaFn = BIRTHDAY_PERSONA_MESSAGES[persona];
    if (personaFn) return personaFn(recipientName, safeUrl);
    return `Happy Birthday, ${recipientName}! 🎂🎉✨\n\nI made something very special and unforgettable just for you! Open your personalized celebration website with music, memories & surprises:\n${safeUrl}\n\nHope this brings the biggest smile to your face today! 🥰🎁`;
  }

  if (tid === 'long_romance') {
    return `To my one and only love, ${recipientName}... 🌸🏹❤️\n\nI built a continuous romantic story website of us — with Cupid's bow, our blooming memory tree, Polaroid scrapbook, and twilight sky lanterns with our song playing in the background.\n\nOpen our love story here:\n${safeUrl}\n\nI love you endlessly, today and forever! 🫶✨`;
  }

  if (tid === 'tree' || tid === 'blossom') {
    return `To the most special person in my heart, ${recipientName}... 🏹🌸💖\n\nI created an interactive cinematic love story for you. Shoot Cupid's bow, tap the blooming blossom tree for secret love notes, and open our memories with our special soundtrack.\n\nUnwrap your surprise here:\n${safeUrl}\n\nForever yours! 🥰✨`;
  }

  if (tid === 'sorry') {
    return `Dearest ${recipientName}, I am so truly sorry... 🥺💔\n\nMy universe feels heavy and incomplete without you. I made this sincere multi-stage apology website for you — you can vent your anger at me, assign me any punishments you want, and sign our official peace treaty.\n\nPlease hear my confession here:\n${safeUrl}\n\nI love you more than anything, please forgive me 🫶🥺`;
  }

  if (tid === 'kintsugi_apology') {
    return `Hey ${recipientName},\n\nI messed up, and you deserve more than a quick text. I put together something quiet and honest for you — no pressure, take all the time you need:\n${safeUrl}`;
  }

  if (tid === 'chai_sorry') {
    return `${recipientName} ke liye kuch aaya hai 🥺💌\n\nSeal todo, gussa-meter pighlao, aur chai ka cup utha ke dekho:\n${safeUrl}`;
  }

  if (tid === 'our_museum') {
    return `To my beloved ${recipientName}... 🏛️✨\n\nI built a 3D virtual art museum dedicated to our love. Stroll down the quiet marble and oak halls hung with our framed memories under golden spotlights, take a seat on the gallery bench, and experience the grand centerpiece cinema waiting at the end for you.\n\nStep into our museum here:\n${safeUrl}\n\nDedicated to you, forever & always! 💍💖`;
  }

  if (tid === 'bloom_reveal') {
    return `Hey ${recipientName}, I made a little surprise for you... 🌸💜\n\nEnter the secret password to unlock your flowers and memories:\n${safeUrl}\n\nMade with all my love! ✨`;
  }

  if (tid === 'birthday_paigaam') {
    const pin = data?.passcode || '1234';
    return `Hey ${recipientName}, I made you a special birthday surprise! 🎂💌✨\n\nYou'll need the secret passcode to unlock it: *${pin}*\n\nTap here to unwrap your surprise:\n${safeUrl}\n\nMade with all my love! ♡`;
  }

  if (tid === 'wedding_invite') {
    return `You are warmly invited to the wedding celebration of ${recipientName}! 💍✨\n\nTap below to view the ceremony schedule, venue directions, and RSVP:\n${safeUrl}`;
  }

  if (tid === 'nikah_invite') {
    return `Bismillah-ir-Rahman-ir-Rahim 🌙✨\n\nYou are warmly invited with heartfelt duas to the Royal Nikah of ${recipientName}.\n\nTap below to open the carved doors, view ceremony timings, and RSVP:\n${safeUrl}`;
  }

  if (tid === 'nikah_envelope') {
    return `Bismillah-ir-Rahman-ir-Rahim ✉️🌙\n\nYou are warmly invited with heartfelt duas to the Nikah of ${recipientName}.\n\nTap the wax seal below to open your invitation, view venue directions, and save the date:\n${safeUrl}`;
  }

  if (tid === 'handmade_birthday') {
    return `Happy Birthday, ${recipientName}! 🎀🎂✨\n\nSomeone put together a handmade birthday scrapbook just for you — unwrap the gift box, blow out the candles, make a wish, and break the wax seal at the end:\n${safeUrl}`;
  }

  return `I made something very special just for you, ${recipientName}! ❤️✨\n\nOpen your surprise celebration website here:\n${safeUrl}`;
}
