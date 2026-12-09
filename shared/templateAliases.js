/**
 * @file shared/templateAliases.js
 * @description Canonical template ID resolution shared across client router, storage, and studio UI.
 */

export const TEMPLATE_ALIASES = Object.freeze({
  wedding: 'wedding_invite',
  shubh_weds: 'wedding_invite',
  nikah: 'nikah_invite',
  royal_nikah: 'nikah_invite',
  'nikah-envelope': 'nikah_envelope',
  navy_nikah: 'nikah_envelope',
  paigaam: 'birthday_paigaam',
  'handmade-birthday': 'handmade_birthday',
  'real-3d-museum': 'real_3d_museum',
  'chai-sorry': 'chai_sorry',
  maafi_chai: 'chai_sorry',
  sorry_chai: 'chai_sorry'
});

export const DEFAULT_TEMPLATE_ID = 'wedding_invite';
export const FALLBACK_TEMPLATE_ID = 'blossom';

/**
 * Resolves legacy or alias template IDs to their canonical registry key.
 * @param {string | null | undefined} templateId
 * @param {string} [fallback=DEFAULT_TEMPLATE_ID]
 * @returns {string}
 */
export function resolveTemplateId(templateId, fallback = DEFAULT_TEMPLATE_ID) {
  if (!templateId || typeof templateId !== 'string') {
    return fallback;
  }
  const normalized = templateId.trim();
  return TEMPLATE_ALIASES[normalized] || normalized;
}
