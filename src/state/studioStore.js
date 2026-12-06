/**
 * @file src/state/studioStore.js
 * @description Centralized reactive state store for Celebration Studio.
 * Replaces scattered local variables and ad-hoc DOM synchronization with a predictable pub/sub store.
 */

import { TEMPLATES } from '../models/templateRegistry.js';
import { DEFAULT_TEMPLATE_ID, resolveTemplateId } from '../../shared/templateAliases.js';
import { STORAGE_KEYS } from '../config/constants.js';
import {
  getActiveCelebrationData,
  saveActiveCelebration
} from '../services/sitePersistenceService.js';

function readInitialTheme() {
  try {
    return localStorage.getItem(STORAGE_KEYS.editorTheme) || 'light';
  } catch {
    return 'light';
  }
}

/**
 * Sets global editor mode flag and body class consistently.
 * @param {boolean} isEditor
 */
export function setEditorModeFlag(isEditor) {
  if (typeof window !== 'undefined') {
    window.isCelebrationEditorMode = Boolean(isEditor);
  }
  if (typeof document !== 'undefined' && document.body) {
    document.body.classList.toggle('is-editor-mode', Boolean(isEditor));
  }
}

class StudioStore {
  constructor() {
    this.state = {
      activeTemplateId: DEFAULT_TEMPLATE_ID,
      activeData: getActiveCelebrationData(DEFAULT_TEMPLATE_ID),
      activeTheme: readInitialTheme(),
      currentMobileTab: 'editor', // 'editor' | 'preview'
      currentViewport: 'mobile', // 'mobile' | 'tablet' | 'desktop'
      previewMuted: false,
      isDirty: false,
      lastSavedAt: null,
      toast: null // { id, type: 'success'|'error'|'info', title, subtitle }
    };

    /** @type {Set<(state: typeof this.state, prev: typeof this.state, changedKeys: Set<string>) => void>} */
    this.listeners = new Set();
  }

  /**
   * Returns a shallow snapshot of the current state.
   */
  getState() {
    return this.state;
  }

  /**
   * Subscribes to store updates. Returns an unsubscribe callback.
   * @param {(state: object, prevState: object, changedKeys: Set<string>) => void} listener
   * @returns {() => void}
   */
  subscribe(listener) {
    if (typeof listener !== 'function') return () => {};
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  /**
   * Updates state and notifies subscribers with the exact set of changed keys.
   * @param {Partial<typeof this.state> | ((prev: typeof this.state) => Partial<typeof this.state>)} updater
   */
  setState(updater) {
    const prev = this.state;
    const patch = typeof updater === 'function' ? updater(prev) : updater;
    if (!patch || typeof patch !== 'object') return;

    const changedKeys = new Set();
    for (const [k, v] of Object.entries(patch)) {
      if (prev[k] !== v) changedKeys.add(k);
    }
    if (changedKeys.size === 0) return;

    this.state = { ...prev, ...patch };
    this.listeners.forEach((listener) => {
      try {
        listener(this.state, prev, changedKeys);
      } catch (err) {
        console.error('[StudioStore] subscriber error:', err);
      }
    });
  }

  /**
   * Selects a template and loads its persisted celebration data.
   * @param {string} templateId
   */
  selectTemplate(templateId) {
    const resolved = resolveTemplateId(templateId, DEFAULT_TEMPLATE_ID);
    const validId = TEMPLATES[resolved] ? resolved : DEFAULT_TEMPLATE_ID;
    const activeData = getActiveCelebrationData(validId);
    this.setState({
      activeTemplateId: validId,
      activeData,
      isDirty: false
    });
  }

  /**
   * Updates active celebration data and persists it to localStorage + backend sync.
   * @param {object} nextData
   * @param {{ persist?: boolean }} [options]
   */
  updateCelebrationData(nextData, { persist = true } = {}) {
    const { activeTemplateId } = this.state;
    if (persist) {
      saveActiveCelebration(activeTemplateId, nextData);
    }
    this.setState({
      activeData: nextData,
      isDirty: !persist,
      lastSavedAt: persist ? new Date().toISOString() : this.state.lastSavedAt
    });
  }

  /**
   * Saves the current active celebration explicitly and records timestamp.
   */
  saveNow() {
    const { activeTemplateId, activeData } = this.state;
    saveActiveCelebration(activeTemplateId, activeData);
    this.setState({
      isDirty: false,
      lastSavedAt: new Date().toISOString()
    });
  }

  /**
   * Updates editor light/dark theme and persists preference.
   * @param {'dark' | 'light'} theme
   */
  setTheme(theme) {
    const nextTheme = theme === 'light' ? 'light' : 'dark';
    try {
      localStorage.setItem(STORAGE_KEYS.editorTheme, nextTheme);
    } catch {
      // ignore storage errors
    }
    this.setState({ activeTheme: nextTheme });
  }

  /**
   * Toggles between dark and light studio theme.
   */
  toggleTheme() {
    this.setTheme(this.state.activeTheme === 'dark' ? 'light' : 'dark');
  }

  /**
   * Switches active mobile tab ('editor' | 'preview').
   * @param {'editor' | 'preview'} tab
   */
  setMobileTab(tab) {
    if (tab === 'editor' || tab === 'preview') {
      this.setState({ currentMobileTab: tab });
    }
  }

  /**
   * Sets preview viewport size ('mobile' | 'tablet' | 'desktop').
   * @param {'mobile' | 'tablet' | 'desktop'} viewport
   */
  setViewport(viewport) {
    if (viewport === 'mobile' || viewport === 'tablet' || viewport === 'desktop') {
      this.setState({ currentViewport: viewport });
    }
  }

  /**
   * Sets preview mute state.
   * @param {boolean} muted
   */
  setPreviewMuted(muted) {
    this.setState({ previewMuted: Boolean(muted) });
  }

  /**
   * Triggers a non-blocking studio toast notification.
   * @param {{ type?: 'success' | 'error' | 'info', title: string, subtitle?: string }} toast
   */
  notify(toast) {
    this.setState({
      toast: {
        id: Date.now() + Math.random(),
        type: toast.type || 'info',
        title: toast.title,
        subtitle: toast.subtitle || ''
      }
    });
  }
}

export const studioStore = new StudioStore();
