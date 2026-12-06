/**
 * @file src/services/sitePersistenceService.js
 * @description LocalStorage drafts, published site caching, template-default merging, and backend sync.
 */

import { TEMPLATES } from '../models/templateRegistry.js';
import { DEFAULT_TEMPLATE_ID, FALLBACK_TEMPLATE_ID, resolveTemplateId } from '../../shared/templateAliases.js';
import { STORAGE_KEYS } from '../config/constants.js';
import { buildApiUrl } from '../config/env.js';
import {
  decorateAuthorizedMediaUrls,
  getAuthHeaders,
  getAuthState,
  saveUserDraftToCloud,
  stripTransientMediaTokens
} from './authService.js';
import { reportError, safeJsonParse } from './errorService.js';

function getUserDraftsStorageKey() {
  const uid = getAuthState().user?.id;
  return uid ? `${STORAGE_KEYS.drafts}_${uid}` : STORAGE_KEYS.drafts;
}

function getUserPublishedStorageKey() {
  const uid = getAuthState().user?.id;
  return uid ? `${STORAGE_KEYS.published}_${uid}` : STORAGE_KEYS.published;
}

let cloudSyncTimer = null;

const NON_EMPTY_ARRAY_KEYS = ['polaroids', 'cards', 'functions', 'gallery', 'photos'];
const FALLBACK_STRING_KEYS = ['centerpieceImage', 'centerpieceVideo'];

const LEGACY_FIELD_REPLACEMENTS = {
  recipientName: {
    'Vihaan & Anaya': 'You & Your Beloved',
    Ananya: 'Your Beloved',
    Anaya: 'Your Beloved',
    Vihaan: 'You'
  },
  groomName: { Vihaan: 'You' },
  brideName: { Anaya: 'Your Beloved', Ananya: 'Your Beloved' },
  hashtag: { '#VihaanWedsAnaya': '#YouAndYourBeloved' }
};

function sanitizeLegacyDefaultNames(data) {
  if (!data || typeof data !== 'object') return data;
  let changed = false;
  const copy = { ...data };
  for (const [field, map] of Object.entries(LEGACY_FIELD_REPLACEMENTS)) {
    const val = typeof copy[field] === 'string' ? copy[field].trim() : '';
    if (val && Object.prototype.hasOwnProperty.call(map, val)) {
      copy[field] = map[val];
      changed = true;
    }
  }
  return changed ? copy : data;
}

function migrateLegacyStorageOnce() {
  if (typeof localStorage === 'undefined') return;
  try {
    const rawPub = localStorage.getItem(STORAGE_KEYS.published);
    if (rawPub) {
      const parsed = safeJsonParse(rawPub, null);
      if (parsed?.data) {
        const cleaned = sanitizeLegacyDefaultNames(parsed.data);
        if (cleaned !== parsed.data) {
          localStorage.setItem(STORAGE_KEYS.published, JSON.stringify({ ...parsed, data: cleaned }));
        }
      }
    }
    const rawDrafts = localStorage.getItem(STORAGE_KEYS.drafts);
    if (rawDrafts) {
      const drafts = safeJsonParse(rawDrafts, null);
      if (drafts && typeof drafts === 'object') {
        let anyChanged = false;
        for (const [key, entry] of Object.entries(drafts)) {
          if (entry?.data) {
            const cleaned = sanitizeLegacyDefaultNames(entry.data);
            if (cleaned !== entry.data) {
              drafts[key] = { ...entry, data: cleaned };
              anyChanged = true;
            }
          }
        }
        if (anyChanged) {
          localStorage.setItem(STORAGE_KEYS.drafts, JSON.stringify(drafts));
        }
      }
    }
  } catch {
    // ignore storage access errors
  }
}

migrateLegacyStorageOnce();

/**
 * Merges saved/draft data with template defaults while preserving non-empty default arrays and media.
 * @param {object} baseData
 * @param {object} incomingData
 * @returns {object}
 */
export function mergeWithTemplateDefaults(baseData, incomingData) {
  const sanitizedIncoming = sanitizeLegacyDefaultNames(incomingData || {});
  const merged = { ...baseData, ...sanitizedIncoming };

  for (const key of NON_EMPTY_ARRAY_KEYS) {
    if (baseData[key] && (!Array.isArray(merged[key]) || merged[key].length === 0)) {
      merged[key] = baseData[key];
    }
  }

  for (const key of FALLBACK_STRING_KEYS) {
    if (!merged[key] && baseData[key]) {
      merged[key] = baseData[key];
    }
  }

  return merged;
}

/**
 * Reads all saved drafts from localStorage.
 * @returns {Record<string, { updatedAt: string, data: object }>}
 */
export function getLocalDrafts() {
  try {
    return safeJsonParse(localStorage.getItem(getUserDraftsStorageKey()), {});
  } catch {
    return {};
  }
}

/**
 * Reads a single template draft from localStorage.
 * @param {string} templateId
 * @returns {object | null}
 */
export function getLocalDraft(templateId) {
  const canonicalId = resolveTemplateId(templateId);
  const drafts = getLocalDrafts();
  return drafts[canonicalId]?.data || drafts[templateId]?.data || null;
}

/**
 * Persists a template draft to localStorage with quota-safe fallback.
 * @param {string} templateId
 * @param {object} data
 * @returns {boolean}
 */
export function saveLocalDraft(templateId, data) {
  const canonicalId = resolveTemplateId(templateId);
  const cleanData = stripTransientMediaTokens(data);
  const entry = { updatedAt: new Date().toISOString(), data: cleanData };
  const key = getUserDraftsStorageKey();

  try {
    const drafts = getLocalDrafts();
    drafts[canonicalId] = entry;
    localStorage.setItem(key, JSON.stringify(drafts));
    return true;
  } catch (err) {
    reportError(err, 'sitePersistenceService.saveLocalDraft', { silent: true });
    try {
      localStorage.setItem(key, JSON.stringify({ [canonicalId]: entry }));
      return true;
    } catch {
      return false;
    }
  }
}

/**
 * Returns the currently published template ID from localStorage (or default).
 * @returns {string}
 */
export function getPublishedTemplateId() {
  try {
    const parsed = safeJsonParse(localStorage.getItem(getUserPublishedStorageKey()), null);
    const tid = resolveTemplateId(parsed?.templateId);
    if (tid && TEMPLATES[tid]) {
      return tid;
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_TEMPLATE_ID;
}

/**
 * Returns active celebration data for a given template (published -> draft -> defaults).
 * @param {string} [templateId='wedding_invite']
 * @returns {object}
 */
export function getActiveCelebrationData(templateId = DEFAULT_TEMPLATE_ID) {
  const resolvedId = resolveTemplateId(templateId, DEFAULT_TEMPLATE_ID);
  const template = TEMPLATES[resolvedId] || TEMPLATES[DEFAULT_TEMPLATE_ID] || TEMPLATES[FALLBACK_TEMPLATE_ID];
  const baseData = JSON.parse(JSON.stringify(template.defaultData));

  try {
    const parsed = safeJsonParse(localStorage.getItem(getUserPublishedStorageKey()), null);
    if (parsed?.data) {
      const pubId = resolveTemplateId(parsed.templateId);
      if (pubId === resolvedId) {
        return decorateAuthorizedMediaUrls(mergeWithTemplateDefaults(baseData, parsed.data));
      }
    }
  } catch {
    // ignore malformed published storage
  }

  const draft = getLocalDraft(resolvedId);
  if (draft) {
    return decorateAuthorizedMediaUrls(mergeWithTemplateDefaults(baseData, draft));
  }

  return baseData;
}

/**
 * Saves active celebration locally and syncs to the user's cloud draft account when signed in.
 * @param {string} templateId
 * @param {object} data
 * @returns {boolean}
 */
export function saveActiveCelebration(templateId, data) {
  const canonicalId = resolveTemplateId(templateId);
  const cleanData = stripTransientMediaTokens(data);

  try {
    const payload = {
      templateId: canonicalId,
      data: cleanData,
      savedAt: new Date().toISOString()
    };
    localStorage.setItem(getUserPublishedStorageKey(), JSON.stringify(payload));
  } catch (err) {
    reportError(err, 'sitePersistenceService.saveActiveCelebration', { silent: true });
  }

  saveLocalDraft(canonicalId, cleanData);

  if (getAuthState().token) {
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      saveUserDraftToCloud(canonicalId, cleanData).catch(() => {});
    }, 650);

    try {
      fetch(buildApiUrl('/api/default-site'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...getAuthHeaders()
        },
        body: JSON.stringify({ templateId: canonicalId, data: cleanData })
      }).catch(() => {});
    } catch {
      // offline-safe fire-and-forget sync
    }
  }

  return true;
}
