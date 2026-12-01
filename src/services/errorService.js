/**
 * @file src/services/errorService.js
 * @description Centralized client error types, async safety wrappers, and global uncaught error listeners.
 */

import { CLIENT_ENV } from '../config/env.js';

export class AppError extends Error {
  /**
   * @param {string} message - Human-readable error description
   * @param {object} [options]
   * @param {string} [options.code='UNKNOWN_ERROR']
   * @param {number} [options.status]
   * @param {unknown} [options.cause]
   */
  constructor(message, { code = 'UNKNOWN_ERROR', status = undefined, cause = undefined } = {}) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.status = status;
    if (cause !== undefined) {
      this.cause = cause;
    }
  }
}

const errorListeners = new Set();
let globalHandlersInstalled = false;

/**
 * Registers a listener for surfaced application errors (e.g., studio toast banner).
 * @param {(err: AppError, context?: string) => void} listener
 * @returns {() => void} unsubscribe
 */
export function onAppError(listener) {
  if (typeof listener !== 'function') return () => {};
  errorListeners.add(listener);
  return () => errorListeners.delete(listener);
}

/**
 * Normalizes any thrown value into an AppError instance.
 * @param {unknown} err
 * @param {string} [fallbackMessage='Something went wrong. Please try again.']
 * @returns {AppError}
 */
export function normalizeError(err, fallbackMessage = 'Something went wrong. Please try again.') {
  if (err instanceof AppError) return err;
  if (err instanceof Error) {
    const isAbort = err.name === 'AbortError';
    return new AppError(
      isAbort ? 'The request timed out. Please check your connection and try again.' : (err.message || fallbackMessage),
      { code: isAbort ? 'TIMEOUT_ERROR' : 'RUNTIME_ERROR', cause: err }
    );
  }
  if (typeof err === 'string' && err.trim()) {
    return new AppError(err.trim(), { code: 'RUNTIME_ERROR' });
  }
  return new AppError(fallbackMessage, { code: 'UNKNOWN_ERROR', cause: err });
}

/**
 * Logs and notifies subscribers about an error without crashing the UI.
 * @param {unknown} err
 * @param {string} [context='app']
 * @param {{ silent?: boolean }} [options]
 * @returns {AppError}
 */
export function reportError(err, context = 'app', options = {}) {
  const normalized = normalizeError(err);
  if (CLIENT_ENV.debug || !options.silent) {
    console.error(`[CelebrationStudio:${context}]`, normalized.message, normalized.cause || '');
  }
  if (!options.silent) {
    errorListeners.forEach((listener) => {
      try {
        listener(normalized, context);
      } catch {
        // Never allow an error listener to throw recursively
      }
    });
  }
  return normalized;
}

/**
 * Runs an async operation and returns a `[data, error]` tuple so callers never forget error handling.
 * @template T
 * @param {() => Promise<T>} fn
 * @param {string} [context='async']
 * @param {{ silent?: boolean }} [options]
 * @returns {Promise<[T | null, AppError | null]>}
 */
export async function safeAsync(fn, context = 'async', options = {}) {
  try {
    const data = await fn();
    return [data, null];
  } catch (err) {
    const appErr = reportError(err, context, options);
    return [null, appErr];
  }
}

/**
 * Safely parses JSON with a fallback value.
 * @template T
 * @param {string | null | undefined} raw
 * @param {T} fallback
 * @returns {T}
 */
export function safeJsonParse(raw, fallback) {
  if (!raw || typeof raw !== 'string') return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * Installs window-level error and unhandledrejection guards once.
 */
export function installGlobalErrorHandlers() {
  if (typeof window === 'undefined' || globalHandlersInstalled) return;
  globalHandlersInstalled = true;

  window.addEventListener('error', (event) => {
    reportError(event.error || event.message, 'window.error', { silent: true });
  });

  window.addEventListener('unhandledrejection', (event) => {
    reportError(event.reason, 'window.unhandledrejection', { silent: true });
  });
}
