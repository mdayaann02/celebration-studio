/**
 * @file src/state/cartStore.js
 * @description Persistent celebration shopping cart store with pub/sub listeners.
 */

import { TEMPLATES } from '../models/templateRegistry.js';
import { resolveTemplateId } from '../../shared/templateAliases.js';

const CART_STORAGE_KEY = 'cs_cart_items_v1';

class CartStore {
  constructor() {
    this.items = this.load();
    this.listeners = new Set();
  }

  load() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = JSON.parse(raw || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  persist() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items));
    } catch {
      // ignore storage quota issues
    }
  }

  notify() {
    const snapshot = this.getItems();
    for (const fn of this.listeners) {
      try { fn(snapshot); } catch { /* ignore */ }
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  getItems() {
    return [...this.items];
  }

  getCount() {
    return this.items.length;
  }

  hasTemplate(templateId) {
    const canonical = resolveTemplateId(templateId, templateId);
    return this.items.some((item) => item.templateId === canonical);
  }

  /**
   * Adds or updates a celebration item in the cart.
   * If `data` is provided (from the Editor), updates the existing customized draft or adds a new entry.
   */
  addItem({ templateId, data = null, recipientName = '', fromEditor = false }) {
    const canonical = resolveTemplateId(templateId, templateId);
    const tmpl = TEMPLATES[canonical] || { name: canonical, icon: '✦' };
    const cleanRecipient = (recipientName || data?.recipientName || 'Someone Special').trim();

    // If same template & same recipient already exists, update its draft data cleanly
    const existingIdx = this.items.findIndex(
      (it) => it.templateId === canonical && (it.recipientName || '').toLowerCase() === cleanRecipient.toLowerCase()
    );

    const entry = {
      cartItemId: existingIdx >= 0 ? this.items[existingIdx].cartItemId : `ci_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      templateId: canonical,
      templateName: tmpl.name || canonical,
      icon: tmpl.icon || '✦',
      recipientName: cleanRecipient,
      customized: Boolean(fromEditor || data),
      data: data || tmpl.defaultData || {},
      addedAt: new Date().toISOString()
    };

    if (existingIdx >= 0) {
      this.items[existingIdx] = entry;
    } else {
      this.items.unshift(entry);
    }

    this.persist();
    this.notify();
    return entry;
  }

  removeItem(cartItemId) {
    this.items = this.items.filter((it) => it.cartItemId !== cartItemId);
    this.persist();
    this.notify();
  }

  clear() {
    this.items = [];
    this.persist();
    this.notify();
  }
}

export const cartStore = new CartStore();
