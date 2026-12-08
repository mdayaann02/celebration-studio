/**
 * @file server/services/userAuthService.js
 * @description User authentication service supporting Email/Password (scrypt + salt) and Google Sign-In ID tokens.
 */

import fs from 'fs';
import fsp from 'fs/promises';
import crypto from 'crypto';
import { SERVER_ENV } from '../../config/serverEnv.js';

function timingSafeStrEqual(a, b) {
  const bufA = Buffer.from(String(a || ''), 'utf8');
  const bufB = Buffer.from(String(b || ''), 'utf8');
  if (bufA.length === 0 || bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function scryptAsync(password, salt, keylen = 64) {
  return new Promise((resolve, reject) => {
    crypto.scrypt(String(password), salt, keylen, (err, derivedKey) => {
      if (err) reject(err);
      else resolve(derivedKey);
    });
  });
}

async function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const derived = (await scryptAsync(password, salt, 64)).toString('hex');
  return `${salt}:${derived}`;
}

async function verifyPassword(password, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, hex] = storedHash.split(':');
  const derived = (await scryptAsync(password, salt, 64)).toString('hex');
  return timingSafeStrEqual(derived, hex);
}

function sanitizeUser(u) {
  if (!u) return null;
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    avatarUrl: u.avatarUrl || '',
    provider: u.provider || 'email',
    createdAt: u.createdAt,
    lastLoginAt: u.lastLoginAt
  };
}

class UserAuthService {
  constructor() {
    this.initialized = false;
    this.state = {
      tokenSecret: '',
      googleClientId: '',
      users: []
    };
    this.writeQueue = Promise.resolve();
  }

  init() {
    if (this.initialized) return;
    const { dataDir, usersDbFile } = SERVER_ENV.paths;
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    if (!fs.existsSync(usersDbFile)) {
      this.state = {
        tokenSecret: SERVER_ENV.auth.sessionSecret || crypto.randomBytes(32).toString('hex'),
        googleClientId: '',
        users: []
      };
      fs.writeFileSync(usersDbFile, JSON.stringify(this.state, null, 2), 'utf-8');
    } else {
      try {
        const parsed = JSON.parse(fs.readFileSync(usersDbFile, 'utf-8') || '{}');
        this.state = {
          tokenSecret: parsed.tokenSecret || SERVER_ENV.auth.sessionSecret || crypto.randomBytes(32).toString('hex'),
          googleClientId: String(parsed.googleClientId || ''),
          users: Array.isArray(parsed.users) ? parsed.users : []
        };
      } catch (err) {
        console.warn('[UserAuthService] Failed parsing users.json, initializing fresh:', err.message);
        this.state = {
          tokenSecret: SERVER_ENV.auth.sessionSecret || crypto.randomBytes(32).toString('hex'),
          googleClientId: '',
          users: []
        };
      }
    }
    this.initialized = true;
  }

  async persist() {
    const tmpPath = `${SERVER_ENV.paths.usersDbFile}.${process.pid}.${crypto.randomBytes(4).toString('hex')}.tmp`;
    const payload = JSON.stringify(this.state, null, 2);
    const op = this.writeQueue.then(async () => {
      try {
        await fsp.writeFile(tmpPath, payload, 'utf-8');
        await fsp.rename(tmpPath, SERVER_ENV.paths.usersDbFile);
      } catch (err) {
        await fsp.rm(tmpPath, { force: true }).catch(() => {});
        console.error('[UserAuthService] Persist failed:', err);
        throw err;
      }
    });
    this.writeQueue = op.catch(() => {});
    return op;
  }

  async flush() {
    await this.writeQueue;
  }

  getSigningSecret() {
    this.init();
    return SERVER_ENV.auth.sessionSecret || this.state.tokenSecret;
  }

  getGoogleClientId() {
    this.init();
    return String(this.state.googleClientId || SERVER_ENV.auth.googleClientId || '').trim();
  }

  async setGoogleClientId(clientId) {
    this.init();
    this.state.googleClientId = String(clientId || '').trim();
    await this.persist();
    return this.getGoogleClientId();
  }

  signSessionToken(user) {
    const payloadObj = {
      sub: user.id,
      email: user.email,
      name: user.name,
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000
    };
    const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  }

  signUserMediaToken(userId) {
    const cleanId = String(userId || '').trim();
    if (!cleanId) return '';
    const payloadObj = {
      scope: 'user_media',
      sub: cleanId,
      exp: Date.now() + 30 * 24 * 60 * 60 * 1000
    };
    const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  }

  verifyUserMediaToken(token, expectedUserId) {
    this.init();
    if (!token || typeof token !== 'string' || !token.includes('.')) return false;
    const [payload, sig] = token.split('.');
    const expected = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(payload)
      .digest('base64url');
    if (!timingSafeStrEqual(sig, expected)) return false;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      if (parsed.scope !== 'user_media' || Number(parsed.exp) <= Date.now()) return false;
      if (expectedUserId && parsed.sub !== expectedUserId) return false;
      return Boolean(this.state.users.find((u) => u.id === parsed.sub));
    } catch {
      return false;
    }
  }

  signAdminMediaToken() {
    this.init();
    const payloadObj = {
      scope: 'admin_media',
      exp: Date.now() + 24 * 60 * 60 * 1000
    };
    const payload = Buffer.from(JSON.stringify(payloadObj), 'utf8').toString('base64url');
    const sig = crypto
      .createHmac('sha256', `${this.getSigningSecret()}:${SERVER_ENV.devAdminKey}`)
      .update(payload)
      .digest('base64url');
    return `${payload}.${sig}`;
  }

  verifyAdminMediaToken(token) {
    this.init();
    if (!token || typeof token !== 'string' || !token.includes('.')) return false;
    const [payload, sig] = token.split('.');
    const expected = crypto
      .createHmac('sha256', `${this.getSigningSecret()}:${SERVER_ENV.devAdminKey}`)
      .update(payload)
      .digest('base64url');
    if (!timingSafeStrEqual(sig, expected)) return false;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      return parsed.scope === 'admin_media' && Number(parsed.exp) > Date.now();
    } catch {
      return false;
    }
  }

  signSiteMediaToken(ownerUserId, filename, slug) {
    this.init();
    const raw = `site:${String(slug || '').toLowerCase()}:${String(ownerUserId || '')}:${String(filename || '')}`;
    return crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(raw)
      .digest('base64url')
      .slice(0, 28);
  }

  verifySiteMediaToken(ownerUserId, filename, slug, sig) {
    if (!slug || !sig || !ownerUserId || !filename) return false;
    const expected = this.signSiteMediaToken(ownerUserId, filename, slug);
    return timingSafeStrEqual(sig, expected);
  }

  verifySessionToken(token) {
    this.init();
    if (!token || typeof token !== 'string' || !token.includes('.')) return null;
    const [payload, sig] = token.split('.');
    const expected = crypto
      .createHmac('sha256', this.getSigningSecret())
      .update(payload)
      .digest('base64url');
    if (!timingSafeStrEqual(sig, expected)) return null;
    try {
      const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
      if (!parsed.sub || Number(parsed.exp) <= Date.now()) return null;
      const user = this.state.users.find((u) => u.id === parsed.sub);
      return user ? sanitizeUser(user) : null;
    } catch {
      return null;
    }
  }

  extractUserFromRequest(req) {
    const authHeader = req.get('authorization') || '';
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    return this.verifySessionToken(token);
  }

  async registerEmail({ name, email, password }) {
    this.init();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim().slice(0, 60);
    const rawPass = String(password || '');

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw Object.assign(new Error('Please enter a valid email address.'), { statusCode: 400 });
    }
    if (cleanName.length < 2) {
      throw Object.assign(new Error('Name must be at least 2 characters.'), { statusCode: 400 });
    }
    if (rawPass.length < 6) {
      throw Object.assign(new Error('Password must be at least 6 characters.'), { statusCode: 400 });
    }

    const existing = this.state.users.find((u) => u.email === cleanEmail);
    if (existing) {
      throw Object.assign(new Error('An account with this email already exists. Please sign in.'), { statusCode: 409 });
    }

    const now = new Date().toISOString();
    const user = {
      id: `usr_${crypto.randomBytes(6).toString('hex')}`,
      email: cleanEmail,
      name: cleanName,
      avatarUrl: '',
      provider: 'email',
      passwordHash: await hashPassword(rawPass),
      googleSub: null,
      createdAt: now,
      lastLoginAt: now
    };
    this.state.users.unshift(user);
    await this.persist();
    return {
      user: sanitizeUser(user),
      token: this.signSessionToken(user),
      mediaToken: this.signUserMediaToken(user.id)
    };
  }

  async loginEmail({ email, password }) {
    this.init();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const rawPass = String(password || '');
    const user = this.state.users.find((u) => u.email === cleanEmail);
    if (!user) {
      throw Object.assign(new Error('Invalid email or password.'), { statusCode: 401 });
    }
    if (!user.passwordHash) {
      throw Object.assign(new Error('This account uses Google Sign-In. Please click Continue with Google.'), { statusCode: 400 });
    }
    if (!(await verifyPassword(rawPass, user.passwordHash))) {
      throw Object.assign(new Error('Invalid email or password.'), { statusCode: 401 });
    }
    user.lastLoginAt = new Date().toISOString();
    await this.persist();
    return {
      user: sanitizeUser(user),
      token: this.signSessionToken(user),
      mediaToken: this.signUserMediaToken(user.id)
    };
  }

  async loginWithGoogle(credential) {
    this.init();
    const clientId = this.getGoogleClientId();
    if (!clientId) {
      throw Object.assign(new Error('Google Sign-In is not configured on the server yet.'), { statusCode: 503 });
    }
    const rawJwt = String(credential || '').trim();
    if (!rawJwt) {
      throw Object.assign(new Error('Google credential token is required.'), { statusCode: 400 });
    }

    const res = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(rawJwt)}`, {
      signal: AbortSignal.timeout(6000)
    });
    const info = await res.json().catch(() => null);
    if (!res.ok || !info || info.error_description || info.error) {
      throw Object.assign(new Error('Unable to verify Google Sign-In token.'), { statusCode: 401 });
    }
    if (info.aud !== clientId) {
      throw Object.assign(new Error('Google token audience mismatch.'), { statusCode: 401 });
    }
    if (info.email_verified !== 'true' && info.email_verified !== true) {
      throw Object.assign(new Error('Google account email is not verified.'), { statusCode: 401 });
    }

    const email = String(info.email || '').trim().toLowerCase();
    const name = String(info.name || email.split('@')[0] || 'Creator').slice(0, 60);
    const avatarUrl = String(info.picture || '');
    const googleSub = String(info.sub || '');
    const now = new Date().toISOString();

    let user = this.state.users.find((u) => (googleSub && u.googleSub === googleSub) || u.email === email);
    if (!user) {
      user = {
        id: `usr_${crypto.randomBytes(6).toString('hex')}`,
        email,
        name,
        avatarUrl,
        provider: 'google',
        passwordHash: null,
        googleSub,
        createdAt: now,
        lastLoginAt: now
      };
      this.state.users.unshift(user);
    } else {
      user.googleSub = user.googleSub || googleSub;
      user.avatarUrl = avatarUrl || user.avatarUrl;
      user.name = user.name || name;
      user.lastLoginAt = now;
    }

    await this.persist();
    return {
      user: sanitizeUser(user),
      token: this.signSessionToken(user),
      mediaToken: this.signUserMediaToken(user.id)
    };
  }
}

export const userAuthService = new UserAuthService();
