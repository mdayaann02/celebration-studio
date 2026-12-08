/**
 * @file server/services/waitlistService.js
 * @description Persistent pre-launch waitlist storage with deduplication and atomic JSON writes.
 */

import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { SERVER_ENV } from '../../config/serverEnv.js';

const EMAIL_RE = /^[^\s@]{1,64}@[^\s@]{1,255}\.[^\s@]{2,}$/;

let entries = [];
let writeChain = Promise.resolve();

function loadWaitlistFromDisk() {
  try {
    if (!fs.existsSync(SERVER_ENV.paths.waitlistFile)) {
      entries = [];
      return;
    }
    const raw = fs.readFileSync(SERVER_ENV.paths.waitlistFile, 'utf8');
    const parsed = JSON.parse(raw);
    entries = Array.isArray(parsed?.entries) ? parsed.entries : [];
  } catch {
    entries = [];
  }
}

async function persistWaitlist() {
  const payload = JSON.stringify({
    updatedAt: new Date().toISOString(),
    count: entries.length,
    entries
  }, null, 2);
  const op = writeChain.then(async () => {
    const dir = path.dirname(SERVER_ENV.paths.waitlistFile);
    await fs.promises.mkdir(dir, { recursive: true });
    const tmpPath = `${SERVER_ENV.paths.waitlistFile}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    try {
      await fs.promises.writeFile(tmpPath, payload, 'utf8');
      await fs.promises.rename(tmpPath, SERVER_ENV.paths.waitlistFile);
    } catch (err) {
      await fs.promises.rm(tmpPath, { force: true }).catch(() => {});
      console.error('[WaitlistService] Atomic write failed:', err);
      throw err;
    }
  });
  writeChain = op.catch(() => {});
  return op;
}

/**
 * Validates and normalizes an email address or WhatsApp/phone contact.
 * @param {unknown} rawContact
 * @returns {{ contact: string, normalizedKey: string, type: 'email' | 'phone' } | null}
 */
export function parseWaitlistContact(rawContact) {
  if (typeof rawContact !== 'string') return null;
  const trimmed = rawContact.trim();
  if (!trimmed || trimmed.length > 160) return null;

  if (EMAIL_RE.test(trimmed)) {
    const email = trimmed.toLowerCase();
    return { contact: email, normalizedKey: `e:${email}`, type: 'email' };
  }

  const digits = trimmed.replace(/\D/g, '');
  if (digits.length >= 8 && digits.length <= 15 && /^[+\d\s().-]+$/.test(trimmed)) {
    const formatted = trimmed.startsWith('+') ? `+${digits}` : digits;
    return { contact: formatted, normalizedKey: `p:${digits}`, type: 'phone' };
  }

  return null;
}

export const waitlistService = {
  init() {
    loadWaitlistFromDisk();
  },

  getCount() {
    return entries.length;
  },

  async add({ contact, note = '' } = {}) {
    const parsed = parseWaitlistContact(contact);
    if (!parsed) {
      const err = new Error('Please enter a valid email address or WhatsApp number.');
      err.status = 400;
      throw err;
    }

    const existing = entries.find((item) => item.normalizedKey === parsed.normalizedKey);
    if (existing) {
      return {
        alreadyJoined: true,
        count: entries.length,
        type: existing.type
      };
    }

    const record = {
      id: crypto.randomUUID(),
      contact: parsed.contact,
      normalizedKey: parsed.normalizedKey,
      type: parsed.type,
      note: typeof note === 'string' ? note.trim().slice(0, 120) : '',
      createdAt: new Date().toISOString()
    };

    entries.push(record);
    await persistWaitlist();

    return {
      alreadyJoined: false,
      count: entries.length,
      type: record.type
    };
  },

  listAll() {
    return entries.map(({ id, contact, type, note, createdAt }) => ({
      id,
      contact,
      type,
      note,
      createdAt
    }));
  },

  async flush() {
    await writeChain;
  }
};
