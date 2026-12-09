/**
 * @file src/studio/components/editor/templateFieldsRegistry.js
 * @description Canonical mapping from active template IDs to their modular editor render/bind/extract modules.
 */

import { resolveTemplateId } from '../../../../shared/templateAliases.js';
import {
  treeEditor,
  longRomanceEditor,
  blossomEditor,
  bloomRevealEditor
} from './templates/romanceEditors.js';
import { birthdayEditor, paigaamEditor, paigaamBloomEditor, handmadeBirthdayEditor } from './templates/birthdayEditors.js';
import { sorryEditor, kintsugiEditor, kittenEditor, chaiSorryEditor } from './templates/apologyEditors.js';
import { museumEditor, everTideEditor, weddingEditor, nikahEditor, nikahEnvelopeEditor } from './templates/worldAndWeddingEditors.js';

const TEMPLATE_EDITORS = {
  tree: treeEditor,
  long_romance: longRomanceEditor,
  blossom: blossomEditor,
  bloom_reveal: bloomRevealEditor,
  birthday: birthdayEditor,
  handmade_birthday: handmadeBirthdayEditor,
  birthday_paigaam: paigaamEditor,
  'paigaam-bloom-birthday': paigaamBloomEditor,
  sorry: sorryEditor,
  kintsugi_apology: kintsugiEditor,
  kitten_wish: kittenEditor,
  kitten_sorry: kittenEditor,
  chai_sorry: chaiSorryEditor,
  real_3d_museum: museumEditor,
  our_museum: museumEditor,
  ever_tide: everTideEditor,
  wedding_invite: weddingEditor,
  nikah_invite: nikahEditor,
  nikah_envelope: nikahEnvelopeEditor
};

/**
 * Resolves the modular editor definition for a template ID.
 * @param {string} templateId
 * @returns {{ render: Function, bind: Function, extract: Function } | null}
 */
export function getTemplateEditor(templateId) {
  const canonical = resolveTemplateId(templateId, templateId);
  return TEMPLATE_EDITORS[canonical] || null;
}
