/**
 * @file src/models/siteStorage.js
 * @description Backwards-compatible facade re-exporting storage, upload, and share services.
 */

export {
  saveMediaToIndexedDB,
  getMediaFromIndexedDB,
  uploadFile
} from '../services/mediaUploadService.js';

export {
  getPublishedTemplateId,
  getActiveCelebrationData,
  saveActiveCelebration,
  saveLocalDraft,
  getLocalDraft,
  getLocalDrafts,
  mergeWithTemplateDefaults
} from '../services/sitePersistenceService.js';

export {
  publishSiteToServer,
  fetchSiteBySlug,
  encodeSiteToUrl,
  decodeSiteFromUrl,
  toWhatsAppSafeUrl,
  getOccasionWhatsAppMessage
} from '../services/shareService.js';
